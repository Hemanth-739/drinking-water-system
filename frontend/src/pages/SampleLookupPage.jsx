import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Droplet, Clock, MapPin, ArrowRight } from 'lucide-react';
import { apiRequest } from '../services/api';
import DisclaimerBanner from '../components/DisclaimerBanner';
import {
  formatDateTime,
  formatReading,
  getQualityBadgeClass,
  getStatusBadgeClass,
  getSupplyBadgeClass,
} from '../utils/waterHelpers';

export default function SampleLookupPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('sampleId') || searchParams.get('sourceId') || '';

  const [query, setQuery] = useState(initialQuery);
  const [sampleResult, setSampleResult] = useState(null);
  const [sourceResult, setSourceResult] = useState(null);
  const [recentReports, setRecentReports] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function runLookup(target) {
    const cleaned = target.trim().toUpperCase();
    if (!cleaned) return;
    setLoading(true);
    setError('');
    setSampleResult(null);
    setSourceResult(null);
    setRecentReports([]);

    try {
      if (cleaned.startsWith('SRC-')) {
        const res = await apiRequest(`/sources/${encodeURIComponent(cleaned)}`);
        setSourceResult(res.source);
        setRecentReports(res.recentReports || []);
      } else {
        const res = await apiRequest(`/complaints/lookup/${encodeURIComponent(cleaned)}`);
        setSampleResult(res.complaint);
      }
    } catch (err) {
      setError(err.message || 'Record not found.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const sid = searchParams.get('sampleId');
    const src = searchParams.get('sourceId');
    if (sid) {
      setQuery(sid);
      runLookup(sid);
    } else if (src) {
      setQuery(src);
      runLookup(src);
    }
  }, [searchParams]);

  function handleSubmit(e) {
    e.preventDefault();
    const cleaned = query.trim().toUpperCase();
    if (!cleaned) return;
    if (cleaned.startsWith('SRC-')) {
      setSearchParams({ sourceId: cleaned });
    } else {
      setSearchParams({ sampleId: cleaned });
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Sample ID & Water Source Lookup
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Retrieve water quality observations, supply status, and maintenance progress using a
            Sample ID (<span className="font-mono-code">WS-2026-001</span>) or Source ID (
            <span className="font-mono-code">SRC-PED-01</span>).
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter Sample ID (WS-2026-001) or Source ID (SRC-PED-04)"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 font-mono-code text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm cursor-pointer"
          >
            {loading ? 'Searching...' : 'Retrieve Record'}
          </button>
        </form>

        <div className="flex flex-wrap gap-2 text-xs text-slate-500">
          <span>Quick samples:</span>
          {['WS-2026-001', 'WS-2026-002', 'WS-2026-003', 'SRC-PED-01', 'SRC-PED-04'].map((id) => (
            <button
              key={id}
              type="button"
              onClick={() =>
                id.startsWith('SRC-')
                  ? setSearchParams({ sourceId: id })
                  : setSearchParams({ sampleId: id })
              }
              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-sky-50 hover:text-sky-700 font-mono-code cursor-pointer"
            >
              {id}
            </button>
          ))}
        </div>
      </div>

      <DisclaimerBanner />

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800">
          {error}
        </div>
      )}

      {sampleResult && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-mono-code text-sm font-bold px-2.5 py-0.5 rounded-md bg-sky-50 text-sky-700 border border-sky-200">
                  {sampleResult.sampleId}
                </span>
                <span
                  className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${getStatusBadgeClass(
                    sampleResult.status
                  )}`}
                >
                  {sampleResult.status}
                </span>
              </div>
              <h2 className="text-lg font-bold text-slate-900">{sampleResult.category}</h2>
            </div>
            <span
              className={`text-xs font-semibold px-3 py-1 rounded-full border ${getQualityBadgeClass(
                sampleResult.indicativeStatus
              )}`}
            >
              {sampleResult.indicativeStatus}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div>
              <div className="text-xs text-slate-500">Water Source</div>
              <div className="font-semibold text-slate-900 font-mono-code">
                {sampleResult.sourceId} ({sampleResult.sourceType})
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Location</div>
              <div className="font-semibold text-slate-900">
                {sampleResult.village}, {sampleResult.ward}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Collection Date</div>
              <div className="font-semibold text-slate-900">
                {formatDateTime(sampleResult.collectionDate)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-center">
              <div className="text-xs text-slate-500">pH</div>
              <div className="text-lg font-bold font-mono-code text-slate-900">
                {formatReading(sampleResult.measurements?.ph)}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-center">
              <div className="text-xs text-slate-500">TDS</div>
              <div className="text-lg font-bold font-mono-code text-slate-900">
                {formatReading(sampleResult.measurements?.tds, 'ppm')}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-center">
              <div className="text-xs text-slate-500">Turbidity</div>
              <div className="text-lg font-bold font-mono-code text-slate-900">
                {formatReading(sampleResult.measurements?.turbidity, 'NTU')}
              </div>
            </div>
          </div>

          <div className="text-sm text-slate-700 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div className="text-xs font-semibold uppercase text-slate-500 mb-1">Observation</div>
            {sampleResult.description}
          </div>

          {sampleResult.adminRemarks && (
            <div className="text-sm text-sky-950 bg-sky-50 p-4 rounded-xl border border-sky-200">
              <div className="text-xs font-semibold uppercase text-sky-800 mb-1">
                Admin / Maintenance Update ({sampleResult.assignedTeam || 'Water Dept'})
              </div>
              {sampleResult.adminRemarks}
            </div>
          )}
        </div>
      )}

      {sourceResult && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono-code text-sm font-bold px-2.5 py-0.5 rounded-md bg-sky-50 text-sky-700 border border-sky-200">
                  {sourceResult.sourceId}
                </span>
                <span
                  className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${getSupplyBadgeClass(
                    sourceResult.supplyStatus
                  )}`}
                >
                  {sourceResult.supplyStatus}
                </span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 mt-1">{sourceResult.name}</h2>
              <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5" />
                {sourceResult.type} • {sourceResult.village}, {sourceResult.ward}
              </p>
            </div>
            <Link
              to={`/user/submit?sourceId=${encodeURIComponent(sourceResult.sourceId)}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold"
            >
              Report Complaint for This Source
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="flex items-center gap-2 text-sm text-slate-700 bg-slate-50 px-4 py-3 rounded-xl border border-slate-200">
            <Clock className="w-4 h-4 text-sky-600" />
            <span>
              <strong>Supply Schedule:</strong> {sourceResult.supplySchedule}
            </span>
          </div>

          {sourceResult.advisoryNote && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 font-medium">
              <strong>Advisory:</strong> {sourceResult.advisoryNote}
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold uppercase text-slate-500">
                Latest Verified Readings
              </span>
              <span
                className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${getQualityBadgeClass(
                  sourceResult.latestReadings?.indicativeStatus
                )}`}
              >
                {sourceResult.latestReadings?.indicativeStatus || 'Unavailable / Untested'}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-xs text-slate-500">pH</div>
                <div className="text-base font-bold font-mono-code">
                  {formatReading(sourceResult.latestReadings?.ph)}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-xs text-slate-500">TDS</div>
                <div className="text-base font-bold font-mono-code">
                  {formatReading(sourceResult.latestReadings?.tds, 'ppm')}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-xs text-slate-500">Turbidity</div>
                <div className="text-base font-bold font-mono-code">
                  {formatReading(sourceResult.latestReadings?.turbidity, 'NTU')}
                </div>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-1.5">
              <Droplet className="w-4 h-4 text-sky-600" />
              Recent Sample & Complaint History ({recentReports.length})
            </h3>
            {recentReports.length === 0 ? (
              <p className="text-xs text-slate-500">No complaints recorded for this source yet.</p>
            ) : (
              <div className="space-y-2">
                {recentReports.map((r) => (
                  <button
                    key={r._id}
                    type="button"
                    onClick={() => setSearchParams({ sampleId: r.sampleId })}
                    className="w-full text-left p-3 rounded-xl border border-slate-200 hover:border-sky-300 flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <div>
                      <span className="font-mono-code text-xs font-bold text-sky-700">
                        {r.sampleId}
                      </span>{' '}
                      <span className="text-xs font-medium text-slate-800">• {r.category}</span>
                      <div className="text-[11px] text-slate-400">
                        {formatDateTime(r.createdAt)}
                      </div>
                    </div>
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${getStatusBadgeClass(
                        r.status
                      )}`}
                    >
                      {r.status}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
