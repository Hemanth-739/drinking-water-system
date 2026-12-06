import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, FilePlus2, Search } from 'lucide-react';
import { apiRequest } from '../../services/api';
import ComplaintDetailModal from '../../components/ComplaintDetailModal';
import {
  COMPLAINT_STATUSES,
  formatDateTime,
  formatReading,
  getPriorityBadgeClass,
  getQualityBadgeClass,
  getStatusBadgeClass,
} from '../../utils/waterHelpers';

export default function MyComplaintsPage() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    apiRequest('/complaints/my')
      .then((res) => setComplaints(res.complaints || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = complaints.filter((c) => {
    const matchStatus = statusFilter === 'All' || c.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      c.sampleId.toLowerCase().includes(q) ||
      c.sourceId.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">My Submitted Complaints</h1>
          <p className="text-sm text-slate-500">
            Track real-time status, assigned maintenance teams, and verified readings.
          </p>
        </div>
        <Link
          to="/user/submit"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm"
        >
          <FilePlus2 className="w-4 h-4" />
          New Complaint
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Sample ID, Source ID, or description..."
            className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
        >
          <option value="All">All Statuses</option>
          {COMPLAINT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="text-sm text-slate-500 py-12 text-center">Loading your complaints...</div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
          <p className="text-sm text-slate-500">No complaints match your filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filtered.map((c) => (
            <div
              key={c._id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono-code text-xs font-bold px-2.5 py-0.5 rounded-md bg-sky-50 text-sky-700 border border-sky-200">
                    {c.sampleId}
                  </span>
                  <span className="font-mono-code text-xs font-semibold text-slate-600">
                    {c.sourceId} ({c.sourceType})
                  </span>
                  <span
                    className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${getStatusBadgeClass(
                      c.status
                    )}`}
                  >
                    {c.status}
                  </span>
                  <span
                    className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${getPriorityBadgeClass(
                      c.priority
                    )}`}
                  >
                    {c.priority}
                  </span>
                  <span
                    className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${getQualityBadgeClass(
                      c.indicativeStatus
                    )}`}
                  >
                    {c.indicativeStatus}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900">{c.category}</h3>
                <p className="text-sm text-slate-600 line-clamp-2">{c.description}</p>

                <div className="flex flex-wrap gap-4 text-xs text-slate-500">
                  <span>pH: {formatReading(c.measurements?.ph)}</span>
                  <span>TDS: {formatReading(c.measurements?.tds, 'ppm')}</span>
                  <span>Turbidity: {formatReading(c.measurements?.turbidity, 'NTU')}</span>
                  <span>Team: {c.assignedTeam || 'Unassigned'}</span>
                  <span>Submitted: {formatDateTime(c.createdAt)}</span>
                </div>

                {c.adminRemarks && (
                  <div className="text-xs text-sky-900 bg-sky-50 border border-sky-200 rounded-lg px-3 py-2">
                    <strong>Admin Update:</strong> {c.adminRemarks}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelected(c)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-sm font-semibold text-slate-700 shrink-0 cursor-pointer"
              >
                <Eye className="w-4 h-4" />
                View Details
              </button>
            </div>
          ))}
        </div>
      )}

      <ComplaintDetailModal complaint={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
