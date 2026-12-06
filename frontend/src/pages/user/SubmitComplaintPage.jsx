import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, ImagePlus, Send, Droplets } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import DisclaimerBanner from '../../components/DisclaimerBanner';
import {
  COMPLAINT_CATEGORIES,
  SOURCE_TYPES,
  evaluateIndicativeQuality,
  getQualityBadgeClass,
} from '../../utils/waterHelpers';

export default function SubmitComplaintPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const preselectedSourceId = searchParams.get('sourceId') || '';

  const [sources, setSources] = useState([]);
  const [form, setForm] = useState({
    sourceId: preselectedSourceId || 'SRC-PED-01',
    sourceType: 'Borewell',
    village: user?.village || 'Peddavaram',
    ward: user?.ward || 'Ward 1',
    category: COMPLAINT_CATEGORIES[0],
    priority: 'Medium',
    description: '',
    collectionDate: new Date().toISOString().slice(0, 16),
    ph: '',
    tds: '',
    turbidity: '',
    appearance: 'Not reported',
    odour: 'Not reported',
    measurementMethod: 'Visual Observation Only',
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState(null);

  useEffect(() => {
    apiRequest('/sources')
      .then((res) => {
        const list = res.sources || [];
        setSources(list);
        const match = list.find(
          (s) => s.sourceId === (preselectedSourceId || 'SRC-PED-01').toUpperCase()
        );
        if (match) {
          setForm((prev) => ({
            ...prev,
            sourceId: match.sourceId,
            sourceType: match.type,
            village: match.village,
            ward: match.ward,
          }));
        }
      })
      .catch(() => {});
  }, [preselectedSourceId]);

  function handleSourceSelect(selectedId) {
    const match = sources.find((s) => s.sourceId === selectedId);
    if (match) {
      setForm((prev) => ({
        ...prev,
        sourceId: match.sourceId,
        sourceType: match.type,
        village: match.village,
        ward: match.ward,
      }));
    } else {
      setForm((prev) => ({ ...prev, sourceId: selectedId }));
    }
  }

  function handleImageChange(e) {
    const file = e.target.files?.[0];
    if (!file) {
      setImageFile(null);
      setImagePreview('');
      return;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  const liveIndicativeStatus = evaluateIndicativeQuality({
    ph: form.ph,
    tds: form.tds,
    turbidity: form.turbidity,
  });

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        fd.append(k, v);
      });
      if (imageFile) {
        fd.append('image', imageFile);
      }

      const res = await apiRequest('/complaints', {
        method: 'POST',
        body: fd,
      });
      setSubmittedRecord(res.complaint);
    } catch (err) {
      setError(err.message || 'Failed to submit complaint.');
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedRecord) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="bg-white rounded-2xl border border-emerald-200 shadow-md p-8 text-center space-y-5">
          <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl font-extrabold text-slate-900">
              Complaint & Sample Submitted!
            </h1>
            <p className="text-sm text-slate-600">
              Your report has been stored in MongoDB and sent to the Water Supply Administration. A
              confirmation receipt has been logged for{' '}
              <span className="font-semibold">{submittedRecord.reporterEmail}</span>.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 inline-block">
            <div className="text-xs text-slate-500 uppercase font-semibold">Unique Sample ID</div>
            <div className="text-2xl font-extrabold font-mono-code text-sky-700 mt-0.5">
              {submittedRecord.sampleId}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Source: <span className="font-mono-code font-semibold">{submittedRecord.sourceId}</span> •
              Status: <span className="font-semibold">{submittedRecord.status}</span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/user/complaints"
              className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm"
            >
              Track My Complaints
            </Link>
            <button
              type="button"
              onClick={() => {
                setSubmittedRecord(null);
                setForm((prev) => ({ ...prev, description: '', ph: '', tds: '', turbidity: '' }));
                setImageFile(null);
                setImagePreview('');
              }}
              className="px-5 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-sm cursor-pointer"
            >
              Submit Another Report
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
          <Droplets className="w-6 h-6 text-sky-600" />
          Submit Water Quality Complaint / Sample Entry
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Report a broken water source, contamination concern, or water quality readings. A unique
          Sample ID will be generated automatically.
        </p>
      </div>

      <DisclaimerBanner />

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-6"
      >
        {/* Source & Location */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            1. Water Source & Location
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Select Community Water Source *
              </label>
              <select
                value={sources.some((s) => s.sourceId === form.sourceId) ? form.sourceId : 'CUSTOM'}
                onChange={(e) => {
                  if (e.target.value === 'CUSTOM') {
                    setForm((prev) => ({ ...prev, sourceId: '' }));
                  } else {
                    handleSourceSelect(e.target.value);
                  }
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                {sources.map((src) => (
                  <option key={src._id} value={src.sourceId}>
                    {src.sourceId} — {src.name} ({src.ward})
                  </option>
                ))}
                <option value="CUSTOM">Other / Unlisted Water Source ID</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Water Source ID *
              </label>
              <input
                type="text"
                required
                value={form.sourceId}
                onChange={(e) => setForm((p) => ({ ...p, sourceId: e.target.value.toUpperCase() }))}
                placeholder="e.g. SRC-PED-01"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-mono-code text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Source Type *
              </label>
              <select
                value={form.sourceType}
                onChange={(e) => setForm((p) => ({ ...p, sourceType: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                {SOURCE_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Collection Date & Time
              </label>
              <input
                type="datetime-local"
                value={form.collectionDate}
                onChange={(e) => setForm((p) => ({ ...p, collectionDate: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Village</label>
              <input
                type="text"
                value={form.village}
                onChange={(e) => setForm((p) => ({ ...p, village: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Ward / Street
              </label>
              <input
                type="text"
                value={form.ward}
                onChange={(e) => setForm((p) => ({ ...p, ward: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
          </div>
        </div>

        {/* Complaint Category & Details */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            2. Problem Category & Description
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Concern / Fault Category *
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                {COMPLAINT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Urgency / Priority
              </label>
              <select
                value={form.priority}
                onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                <option value="Low">Low — Minor maintenance</option>
                <option value="Medium">Medium — Needs attention</option>
                <option value="High">High — Affects multiple households</option>
                <option value="Critical">Critical — Suspected contamination / no water</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Detailed Observation / Complaint *
              </label>
              <textarea
                rows={3}
                required
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="Describe what you observed (e.g. muddy water, foul odour, broken tap handle, low pressure, stagnant drain near borewell)..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
          </div>
        </div>

        {/* Optional Readings */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                3. Water Quality Readings (Optional — Leave blank if not measured)
              </h2>
              <p className="text-xs text-slate-500">
                Missing values are recorded as Unavailable rather than treated as safe.
              </p>
            </div>
            <span
              className={`text-xs font-semibold px-3 py-1 rounded-full border ${getQualityBadgeClass(
                liveIndicativeStatus
              )}`}
            >
              Preview: {liveIndicativeStatus}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                pH (Ref: 6.5 – 8.5)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="14"
                value={form.ph}
                onChange={(e) => setForm((p) => ({ ...p, ph: e.target.value }))}
                placeholder="e.g. 7.2"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-mono-code text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                TDS in ppm (Ref: ≤ 500)
              </label>
              <input
                type="number"
                step="1"
                min="0"
                value={form.tds}
                onChange={(e) => setForm((p) => ({ ...p, tds: e.target.value }))}
                placeholder="e.g. 320"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-mono-code text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Turbidity in NTU (Ref: ≤ 1)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                value={form.turbidity}
                onChange={(e) => setForm((p) => ({ ...p, turbidity: e.target.value }))}
                placeholder="e.g. 1.2"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-mono-code text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Visual Appearance
              </label>
              <select
                value={form.appearance}
                onChange={(e) => setForm((p) => ({ ...p, appearance: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option>Not reported</option>
                <option>Clear</option>
                <option>Slightly Hazy</option>
                <option>Cloudy / Muddy</option>
                <option>Discolored / Yellowish</option>
                <option>No water flow</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Odour</label>
              <select
                value={form.odour}
                onChange={(e) => setForm((p) => ({ ...p, odour: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option>Not reported</option>
                <option>None</option>
                <option>Foul / Sewage</option>
                <option>Chlorine</option>
                <option>Earthy / Metallic</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Measurement Method
              </label>
              <select
                value={form.measurementMethod}
                onChange={(e) => setForm((p) => ({ ...p, measurementMethod: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option>Visual Observation Only</option>
                <option>Field Test Kit</option>
                <option>Digital Meter</option>
                <option>Approved Lab Test</option>
              </select>
            </div>
          </div>
        </div>

        {/* Optional Photo Upload */}
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            4. Supporting Photo Evidence (Optional)
          </h2>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-slate-300 hover:border-sky-400 bg-slate-50 text-sm font-medium text-slate-700 cursor-pointer">
              <ImagePlus className="w-4 h-4 text-sky-600" />
              <span>{imageFile ? imageFile.name : 'Upload photo (JPG, PNG, WEBP)'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </label>
            {imagePreview && (
              <img
                src={imagePreview}
                alt="Preview"
                className="w-24 h-24 object-cover rounded-xl border border-slate-200"
              />
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white font-semibold text-sm shadow-sm cursor-pointer"
          >
            <Send className="w-4 h-4" />
            {submitting ? 'Submitting Report...' : 'Submit Complaint & Generate Sample ID'}
          </button>
        </div>
      </form>
    </div>
  );
}
