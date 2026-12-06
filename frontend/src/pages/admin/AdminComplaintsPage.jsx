import React, { useEffect, useState } from 'react';
import { Download, Search, Settings2, Trash2, X } from 'lucide-react';
import { apiRequest } from '../../services/api';
import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_STATUSES,
  MAINTENANCE_TEAMS,
  exportComplaintsToCsv,
  formatDateTime,
  formatReading,
  getPriorityBadgeClass,
  getQualityBadgeClass,
  getStatusBadgeClass,
} from '../../utils/waterHelpers';

export default function AdminComplaintsPage() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [search, setSearch] = useState('');

  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  async function fetchComplaints() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'All') params.set('status', statusFilter);
      if (categoryFilter !== 'All') params.set('category', categoryFilter);
      if (priorityFilter !== 'All') params.set('priority', priorityFilter);
      if (search.trim()) params.set('search', search.trim());

      const res = await apiRequest(`/complaints?${params.toString()}`);
      setComplaints(res.complaints || []);
    } catch {
      setComplaints([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchComplaints();
  }, [statusFilter, categoryFilter, priorityFilter]);

  function openManageModal(c) {
    setEditing(c);
    setEditForm({
      status: c.status,
      priority: c.priority,
      assignedTeam: c.assignedTeam || 'Unassigned',
      adminRemarks: c.adminRemarks || '',
      ph: c.measurements?.ph ?? '',
      tds: c.measurements?.tds ?? '',
      turbidity: c.measurements?.turbidity ?? '',
      measurementMethod: c.measurements?.measurementMethod || 'Approved Lab Test',
      isLabVerified: Boolean(c.measurements?.isLabVerified),
      syncToSource: true,
    });
  }

  async function handleSaveUpdate(e) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const res = await apiRequest(`/complaints/${editing._id}`, {
        method: 'PATCH',
        body: JSON.stringify(editForm),
      });
      setComplaints((prev) => prev.map((c) => (c._id === editing._id ? res.complaint : c)));
      setFeedback(`Updated complaint ${editing.sampleId} (${res.complaint.status}).`);
      setEditing(null);
    } catch (err) {
      alert(err.message || 'Failed to update complaint.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(c) {
    if (!window.confirm(`Delete complaint ${c.sampleId}? This action cannot be undone.`)) return;
    try {
      await apiRequest(`/complaints/${c._id}`, { method: 'DELETE' });
      setComplaints((prev) => prev.filter((item) => item._id !== c._id));
      setFeedback(`Deleted complaint ${c.sampleId}.`);
    } catch (err) {
      alert(err.message || 'Delete failed.');
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Manage Citizen Complaints</h1>
          <p className="text-sm text-slate-500">
            Review citizen reports, assign maintenance teams, record verified lab measurements, and
            update repair statuses.
          </p>
        </div>
        <button
          type="button"
          onClick={() => exportComplaintsToCsv(complaints)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      {feedback && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 flex items-center justify-between">
          <span>{feedback}</span>
          <button onClick={() => setFeedback('')} className="text-xs font-semibold underline cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchComplaints();
          }}
          className="lg:col-span-2 relative flex gap-2"
        >
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Sample ID, Source, Citizen, Ward..."
            className="flex-1 pl-10 pr-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
          <button
            type="submit"
            className="px-3.5 py-2 rounded-xl bg-sky-600 text-white text-xs font-semibold cursor-pointer"
          >
            Search
          </button>
        </form>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
        >
          <option value="All">All Statuses</option>
          {COMPLAINT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
        >
          <option value="All">All Priorities</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
        >
          <option value="All">All Categories</option>
          {COMPLAINT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="text-center py-12 text-sm text-slate-500">Loading complaints...</div>
      ) : complaints.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          No complaints found matching the selected filters.
        </div>
      ) : (
        <div className="space-y-4">
          {complaints.map((c) => (
            <div
              key={c._id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono-code text-xs font-bold px-2.5 py-0.5 rounded-md bg-sky-50 text-sky-700 border border-sky-200">
                    {c.sampleId}
                  </span>
                  <span className="font-mono-code text-xs font-semibold text-slate-700">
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

                <div className="font-bold text-slate-900">{c.category}</div>
                <p className="text-sm text-slate-600">{c.description}</p>

                <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-500">
                  <span>
                    <strong>Reporter:</strong> {c.reporterName} ({c.reporterEmail})
                  </span>
                  <span>
                    <strong>Location:</strong> {c.village}, {c.ward}
                  </span>
                  <span>
                    <strong>Readings:</strong> pH {formatReading(c.measurements?.ph)} | TDS{' '}
                    {formatReading(c.measurements?.tds, 'ppm')} | Turb{' '}
                    {formatReading(c.measurements?.turbidity, 'NTU')}
                  </span>
                  <span>
                    <strong>Team:</strong> {c.assignedTeam || 'Unassigned'}
                  </span>
                  <span>
                    <strong>Submitted:</strong> {formatDateTime(c.createdAt)}
                  </span>
                </div>

                {c.adminRemarks && (
                  <div className="text-xs text-sky-900 bg-sky-50 border border-sky-200 rounded-lg px-3 py-1.5">
                    <strong>Admin Remarks:</strong> {c.adminRemarks}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openManageModal(c)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold cursor-pointer"
                >
                  <Settings2 className="w-4 h-4" />
                  Manage / Verify
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(c)}
                  className="p-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                  title="Delete complaint"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Manage / Verify Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
              <div>
                <div className="font-mono-code text-xs font-bold text-sky-700">
                  {editing.sampleId} • {editing.sourceId}
                </div>
                <h2 className="text-lg font-bold text-slate-900">
                  Manage Complaint & Verify Readings
                </h2>
              </div>
              <button
                onClick={() => setEditing(null)}
                className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveUpdate} className="p-6 space-y-5">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                <div>
                  <strong>Citizen:</strong> {editing.reporterName} ({editing.reporterEmail})
                </div>
                <div>
                  <strong>Location:</strong> {editing.village}, {editing.ward}
                </div>
                <div>
                  <strong>Description:</strong> {editing.description}
                </div>
              </div>

              {editing.imageUrl && (
                <div>
                  <div className="text-xs font-semibold text-slate-600 mb-1.5">
                    Submitted Photo Evidence
                  </div>
                  <img
                    src={editing.imageUrl}
                    alt="Complaint evidence"
                    className="w-full max-h-56 object-cover rounded-xl border border-slate-200"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Complaint Status
                  </label>
                  <select
                    value={editForm.status}
                    onChange={(e) => setEditForm((p) => ({ ...p, status: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    {COMPLAINT_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Priority</label>
                  <select
                    value={editForm.priority}
                    onChange={(e) => setEditForm((p) => ({ ...p, priority: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Assign Maintenance / Lab Team
                  </label>
                  <select
                    value={editForm.assignedTeam}
                    onChange={(e) => setEditForm((p) => ({ ...p, assignedTeam: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    {MAINTENANCE_TEAMS.map((team) => (
                      <option key={team} value={team}>
                        {team}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Admin Remarks / Action Taken
                  </label>
                  <textarea
                    rows={2}
                    value={editForm.adminRemarks}
                    onChange={(e) => setEditForm((p) => ({ ...p, adminRemarks: e.target.value }))}
                    placeholder="Enter inspection findings, maintenance actions, or citizen advisory..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Lab / Field Water Quality Readings
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">pH</label>
                    <input
                      type="number"
                      step="0.1"
                      value={editForm.ph}
                      onChange={(e) => setEditForm((p) => ({ ...p, ph: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono-code text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      TDS (ppm)
                    </label>
                    <input
                      type="number"
                      step="1"
                      value={editForm.tds}
                      onChange={(e) => setEditForm((p) => ({ ...p, tds: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono-code text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Turbidity (NTU)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={editForm.turbidity}
                      onChange={(e) => setEditForm((p) => ({ ...p, turbidity: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono-code text-sm"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 text-xs text-slate-700 pt-1">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editForm.isLabVerified}
                      onChange={(e) =>
                        setEditForm((p) => ({ ...p, isLabVerified: e.target.checked }))
                      }
                      className="rounded border-slate-300"
                    />
                    Mark measurements as Lab Verified
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editForm.syncToSource}
                      onChange={(e) =>
                        setEditForm((p) => ({ ...p, syncToSource: e.target.checked }))
                      }
                      className="rounded border-slate-300"
                    />
                    Sync readings to Water Source ({editing.sourceId})
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save Changes & Notify Citizen'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
