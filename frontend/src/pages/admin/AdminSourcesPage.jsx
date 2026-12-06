import React, { useEffect, useState } from 'react';
import { BellPlus, Droplets, Edit3, Plus, Trash2, X } from 'lucide-react';
import { apiRequest } from '../../services/api';
import {
  SOURCE_TYPES,
  SUPPLY_STATUSES,
  formatDate,
  formatReading,
  getQualityBadgeClass,
  getSupplyBadgeClass,
} from '../../utils/waterHelpers';

export default function AdminSourcesPage() {
  const [sources, setSources] = useState([]);
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const [sourceModalOpen, setSourceModalOpen] = useState(false);
  const [editingSource, setEditingSource] = useState(null);
  const [sourceForm, setSourceForm] = useState({
    sourceId: '',
    name: '',
    type: 'Borewell',
    village: 'Peddavaram',
    ward: '',
    supplyStatus: 'Active',
    supplySchedule: '06:00 AM - 09:00 AM & 05:00 PM - 07:30 PM',
    dailyCapacityLiters: 15000,
    ph: '',
    tds: '',
    turbidity: '',
    advisoryNote: '',
  });

  const [noticeForm, setNoticeForm] = useState({
    title: '',
    message: '',
    type: 'Schedule',
    affectedArea: 'All Wards - Peddavaram',
    sourceId: '',
  });

  async function loadAll() {
    setLoading(true);
    try {
      const [sRes, nRes] = await Promise.all([apiRequest('/sources'), apiRequest('/notices')]);
      setSources(sRes.sources || []);
      setNotices(nRes.notices || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  function openNewSource() {
    setEditingSource(null);
    setSourceForm({
      sourceId: `SRC-PED-0${sources.length + 1}`,
      name: '',
      type: 'Borewell',
      village: 'Peddavaram',
      ward: 'Ward 1',
      supplyStatus: 'Active',
      supplySchedule: '06:00 AM - 09:00 AM & 05:00 PM - 07:30 PM',
      dailyCapacityLiters: 15000,
      ph: '',
      tds: '',
      turbidity: '',
      advisoryNote: '',
    });
    setSourceModalOpen(true);
  }

  function openEditSource(src) {
    setEditingSource(src);
    setSourceForm({
      sourceId: src.sourceId,
      name: src.name,
      type: src.type,
      village: src.village,
      ward: src.ward,
      supplyStatus: src.supplyStatus,
      supplySchedule: src.supplySchedule,
      dailyCapacityLiters: src.dailyCapacityLiters || 15000,
      ph: src.latestReadings?.ph ?? '',
      tds: src.latestReadings?.tds ?? '',
      turbidity: src.latestReadings?.turbidity ?? '',
      advisoryNote: src.advisoryNote || '',
    });
    setSourceModalOpen(true);
  }

  async function handleSaveSource(e) {
    e.preventDefault();
    try {
      if (editingSource) {
        const res = await apiRequest(`/sources/${editingSource._id}`, {
          method: 'PUT',
          body: JSON.stringify(sourceForm),
        });
        setSources((prev) => prev.map((s) => (s._id === editingSource._id ? res.source : s)));
        setMessage(`Updated water source ${res.source.sourceId}.`);
      } else {
        const res = await apiRequest('/sources', {
          method: 'POST',
          body: JSON.stringify(sourceForm),
        });
        setSources((prev) => [...prev, res.source]);
        setMessage(`Created water source ${res.source.sourceId}.`);
      }
      setSourceModalOpen(false);
    } catch (err) {
      alert(err.message || 'Failed to save water source.');
    }
  }

  async function handleDeleteSource(src) {
    if (!window.confirm(`Delete water source ${src.sourceId}?`)) return;
    try {
      await apiRequest(`/sources/${src._id}`, { method: 'DELETE' });
      setSources((prev) => prev.filter((s) => s._id !== src._id));
      setMessage(`Deleted ${src.sourceId}.`);
    } catch (err) {
      alert(err.message || 'Delete failed.');
    }
  }

  async function handleCreateNotice(e) {
    e.preventDefault();
    try {
      const res = await apiRequest('/notices', {
        method: 'POST',
        body: JSON.stringify(noticeForm),
      });
      setNotices((prev) => [res.notice, ...prev]);
      setNoticeForm({
        title: '',
        message: '',
        type: 'Schedule',
        affectedArea: 'All Wards - Peddavaram',
        sourceId: '',
      });
      setMessage('Published new drinking water supply notice.');
    } catch (err) {
      alert(err.message || 'Failed to publish notice.');
    }
  }

  async function toggleNotice(notice) {
    try {
      const res = await apiRequest(`/notices/${notice._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !notice.isActive }),
      });
      setNotices((prev) => prev.map((n) => (n._id === notice._id ? res.notice : n)));
    } catch (err) {
      alert(err.message || 'Failed to toggle notice.');
    }
  }

  async function deleteNotice(id) {
    try {
      await apiRequest(`/notices/${id}`, { method: 'DELETE' });
      setNotices((prev) => prev.filter((n) => n._id !== id));
    } catch (err) {
      alert(err.message || 'Failed to delete notice.');
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <Droplets className="w-6 h-6 text-sky-600" />
            Manage Drinking Water Supply & Sources
          </h1>
          <p className="text-sm text-slate-500">
            Control supply statuses, timings, quality readings, and public supply advisories.
          </p>
        </div>
        <button
          type="button"
          onClick={openNewSource}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Water Source
        </button>
      </div>

      {message && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 flex items-center justify-between">
          <span>{message}</span>
          <button onClick={() => setMessage('')} className="text-xs underline cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* Water Sources Grid */}
      {loading ? (
        <div className="text-sm text-slate-500 py-8 text-center">Loading sources...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sources.map((src) => (
            <div
              key={src._id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-code text-xs font-bold px-2.5 py-0.5 rounded-md bg-sky-50 text-sky-700 border border-sky-200">
                    {src.sourceId}
                  </span>
                  <span
                    className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${getSupplyBadgeClass(
                      src.supplyStatus
                    )}`}
                  >
                    {src.supplyStatus}
                  </span>
                </div>
                <h3 className="font-bold text-slate-900">{src.name}</h3>
                <div className="text-xs text-slate-500">
                  {src.type} • {src.village}, {src.ward}
                </div>
                <div className="text-xs text-slate-700 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <strong>Schedule:</strong> {src.supplySchedule}
                </div>
                {src.advisoryNote && (
                  <div className="text-xs text-amber-900 bg-amber-50 p-2.5 rounded-lg border border-amber-200">
                    {src.advisoryNote}
                  </div>
                )}
              </div>

              <div className="space-y-2.5 pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Quality:</span>
                  <span
                    className={`font-semibold px-2 py-0.5 rounded-full border ${getQualityBadgeClass(
                      src.latestReadings?.indicativeStatus
                    )}`}
                  >
                    {src.latestReadings?.indicativeStatus || 'Unavailable'}
                  </span>
                </div>
                <div className="text-xs font-mono-code text-slate-700 flex justify-between">
                  <span>pH: {formatReading(src.latestReadings?.ph)}</span>
                  <span>TDS: {formatReading(src.latestReadings?.tds, 'ppm')}</span>
                  <span>Turb: {formatReading(src.latestReadings?.turbidity, 'NTU')}</span>
                </div>
                <div className="text-[11px] text-slate-400">
                  Tested: {formatDate(src.lastTestedAt)} • Capacity:{' '}
                  {src.dailyCapacityLiters?.toLocaleString()} L/day
                </div>
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => openEditSource(src)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-slate-100 hover:bg-sky-50 hover:text-sky-700 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit Supply / Readings
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSource(src)}
                    className="p-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Public Water Supply Notices Manager */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4">
        <form
          onSubmit={handleCreateNotice}
          className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-4"
        >
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <BellPlus className="w-4 h-4 text-sky-600" />
            Publish Water Supply Advisory / Schedule
          </h2>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Notice Title *</label>
            <input
              type="text"
              required
              value={noticeForm.title}
              onChange={(e) => setNoticeForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g. Tank Chlorination Maintenance on Sunday"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Notice Type</label>
              <select
                value={noticeForm.type}
                onChange={(e) => setNoticeForm((p) => ({ ...p, type: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="Schedule">Schedule</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Alert">Alert</option>
                <option value="Advisory">Advisory</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Affected Area
              </label>
              <input
                type="text"
                value={noticeForm.affectedArea}
                onChange={(e) => setNoticeForm((p) => ({ ...p, affectedArea: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Message *</label>
            <textarea
              rows={3}
              required
              value={noticeForm.message}
              onChange={(e) => setNoticeForm((p) => ({ ...p, message: e.target.value }))}
              placeholder="Enter supply timings, tanker details, or safety instructions..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm cursor-pointer"
          >
            Publish Notice to Citizen Portal
          </button>
        </form>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <h2 className="text-base font-bold text-slate-900">
            Published Supply Notices ({notices.length})
          </h2>
          <div className="space-y-3">
            {notices.map((n) => (
              <div
                key={n._id}
                className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {n.type}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        n.isActive
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {n.isActive ? 'Active on Portal' : 'Archived'}
                    </span>
                    <span className="text-xs text-slate-400">{n.affectedArea}</span>
                  </div>
                  <div className="font-bold text-sm text-slate-900">{n.title}</div>
                  <p className="text-xs text-slate-600">{n.message}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleNotice(n)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                  >
                    {n.isActive ? 'Archive' : 'Activate'}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteNotice(n._id)}
                    className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add / Edit Source Modal */}
      {sourceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                {editingSource
                  ? `Edit Source ${editingSource.sourceId}`
                  : 'Add New Community Water Source'}
              </h2>
              <button
                onClick={() => setSourceModalOpen(false)}
                className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSource} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Source ID *
                  </label>
                  <input
                    type="text"
                    required
                    disabled={Boolean(editingSource)}
                    value={sourceForm.sourceId}
                    onChange={(e) =>
                      setSourceForm((p) => ({ ...p, sourceId: e.target.value.toUpperCase() }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono-code text-sm disabled:bg-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Source Type *
                  </label>
                  <select
                    value={sourceForm.type}
                    onChange={(e) => setSourceForm((p) => ({ ...p, type: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    {SOURCE_TYPES.filter((t) => t !== 'Household Stored').map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Source Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={sourceForm.name}
                    onChange={(e) => setSourceForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="e.g. Peddavaram Main Borewell"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Village</label>
                  <input
                    type="text"
                    value={sourceForm.village}
                    onChange={(e) => setSourceForm((p) => ({ ...p, village: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Ward *</label>
                  <input
                    type="text"
                    required
                    value={sourceForm.ward}
                    onChange={(e) => setSourceForm((p) => ({ ...p, ward: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Supply Status
                  </label>
                  <select
                    value={sourceForm.supplyStatus}
                    onChange={(e) => setSourceForm((p) => ({ ...p, supplyStatus: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    {SUPPLY_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Daily Capacity (Liters)
                  </label>
                  <input
                    type="number"
                    value={sourceForm.dailyCapacityLiters}
                    onChange={(e) =>
                      setSourceForm((p) => ({ ...p, dailyCapacityLiters: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Supply Schedule / Timings
                  </label>
                  <input
                    type="text"
                    value={sourceForm.supplySchedule}
                    onChange={(e) =>
                      setSourceForm((p) => ({ ...p, supplySchedule: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Latest pH</label>
                  <input
                    type="number"
                    step="0.1"
                    value={sourceForm.ph}
                    onChange={(e) => setSourceForm((p) => ({ ...p, ph: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono-code text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Latest TDS (ppm)
                  </label>
                  <input
                    type="number"
                    step="1"
                    value={sourceForm.tds}
                    onChange={(e) => setSourceForm((p) => ({ ...p, tds: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono-code text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Latest Turbidity (NTU)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={sourceForm.turbidity}
                    onChange={(e) => setSourceForm((p) => ({ ...p, turbidity: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono-code text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Public Advisory Note
                  </label>
                  <input
                    type="text"
                    value={sourceForm.advisoryNote}
                    onChange={(e) =>
                      setSourceForm((p) => ({ ...p, advisoryNote: e.target.value }))
                    }
                    placeholder="Optional advisory shown to residents..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setSourceModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold cursor-pointer"
                >
                  {editingSource ? 'Save Source Updates' : 'Create Water Source'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
