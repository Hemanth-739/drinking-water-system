import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Clock,
  Droplets,
  FilePlus2,
  ListChecks,
} from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import DisclaimerBanner from '../../components/DisclaimerBanner';
import {
  formatReading,
  getQualityBadgeClass,
  getStatusBadgeClass,
  getSupplyBadgeClass,
} from '../../utils/waterHelpers';

export default function UserDashboardPage() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [sources, setSources] = useState([]);
  const [notices, setNotices] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiRequest('/complaints/my'),
      apiRequest('/sources'),
      apiRequest('/notices?activeOnly=true'),
      apiRequest('/user/notifications'),
    ])
      .then(([cRes, sRes, nRes, notifRes]) => {
        setComplaints(cRes.complaints || []);
        setSources(sRes.sources || []);
        setNotices(nRes.notices || []);
        setNotifications(notifRes.notifications || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const openCount = complaints.filter(
    (c) => c.status !== 'Resolved' && c.status !== 'Rejected'
  ).length;
  const resolvedCount = complaints.filter((c) => c.status === 'Resolved').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Welcome, {user?.name}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {user?.village} • {user?.ward} — Submit complaints, check water supply schedules, and
            track repairs.
          </p>
        </div>
        <Link
          to="/user/submit"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm shadow-sm transition-colors"
        >
          <FilePlus2 className="w-4 h-4" />
          Report Water Complaint
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs font-semibold text-slate-500 uppercase">My Total Reports</div>
          <div className="text-3xl font-extrabold text-slate-900 mt-1">{complaints.length}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs font-semibold text-amber-700 uppercase">Active / Open</div>
          <div className="text-3xl font-extrabold text-amber-700 mt-1">{openCount}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs font-semibold text-emerald-700 uppercase">Resolved</div>
          <div className="text-3xl font-extrabold text-emerald-700 mt-1">{resolvedCount}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs font-semibold text-sky-700 uppercase">Receipts & Alerts</div>
          <div className="text-3xl font-extrabold text-sky-700 mt-1">{notifications.length}</div>
        </div>
      </div>

      <DisclaimerBanner />

      {/* Supply Notices */}
      {notices.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
            Active Drinking Water Supply Advisories
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {notices.map((n) => (
              <div
                key={n._id}
                className={`rounded-xl border p-4 space-y-1.5 ${
                  n.type === 'Alert'
                    ? 'bg-rose-50 border-rose-200'
                    : n.type === 'Maintenance'
                    ? 'bg-amber-50 border-amber-200'
                    : 'bg-white border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-white border border-slate-200">
                    {n.type}
                  </span>
                  <span className="text-slate-500">{n.affectedArea}</span>
                </div>
                <div className="font-bold text-sm text-slate-900">{n.title}</div>
                <p className="text-xs text-slate-700">{n.message}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent My Complaints */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <ListChecks className="w-4 h-4 text-sky-600" />
              Recent Complaints
            </h2>
            <Link to="/user/complaints" className="text-xs font-semibold text-sky-700 hover:underline">
              View All
            </Link>
          </div>
          {loading ? (
            <div className="text-xs text-slate-500 py-6 text-center">Loading...</div>
          ) : complaints.length === 0 ? (
            <div className="text-center py-8 space-y-2">
              <p className="text-sm text-slate-500">You have not submitted any complaints yet.</p>
              <Link
                to="/user/submit"
                className="inline-block text-xs font-semibold text-sky-700 hover:underline"
              >
                Submit your first water sample/complaint →
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {complaints.slice(0, 4).map((c) => (
                <div
                  key={c._id}
                  className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-code text-xs font-bold text-sky-700">
                      {c.sampleId} • {c.sourceId}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${getStatusBadgeClass(
                        c.status
                      )}`}
                    >
                      {c.status}
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-slate-900">{c.category}</div>
                  {c.adminRemarks && (
                    <div className="text-xs text-sky-900 bg-sky-50 border border-sky-100 rounded-lg px-2.5 py-1.5">
                      Admin: {c.adminRemarks}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Latest Receipts */}
          {notifications.length > 0 && (
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Bell className="w-3.5 h-3.5 text-sky-600" />
                  Latest Confirmation
                </span>
                <Link
                  to="/user/notifications"
                  className="text-xs font-semibold text-sky-700 hover:underline"
                >
                  All Receipts
                </Link>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950">
                <div className="font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  {notifications[0].subject}
                </div>
                <p className="mt-1 text-emerald-800">{notifications[0].message}</p>
              </div>
            </div>
          )}
        </section>

        {/* Community Water Sources */}
        <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Droplets className="w-4 h-4 text-sky-600" />
            Community Water Sources & Supply Timings
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {sources.map((src) => (
              <div
                key={src._id}
                className="p-4 rounded-xl border border-slate-200 space-y-2.5 flex flex-col justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-code text-xs font-bold text-sky-700">
                      {src.sourceId}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${getSupplyBadgeClass(
                        src.supplyStatus
                      )}`}
                    >
                      {src.supplyStatus}
                    </span>
                  </div>
                  <div className="font-bold text-sm text-slate-900">{src.name}</div>
                  <div className="text-xs text-slate-500">
                    {src.type} • {src.ward}
                  </div>
                  <div className="text-xs text-slate-600 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    {src.supplySchedule}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">
                      pH {formatReading(src.latestReadings?.ph)} • TDS{' '}
                      {formatReading(src.latestReadings?.tds, 'ppm')}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full border font-medium ${getQualityBadgeClass(
                        src.latestReadings?.indicativeStatus
                      )}`}
                    >
                      {src.latestReadings?.indicativeStatus || 'Unavailable'}
                    </span>
                  </div>
                  <Link
                    to={`/user/submit?sourceId=${encodeURIComponent(src.sourceId)}`}
                    className="block text-center py-1.5 rounded-lg bg-slate-100 hover:bg-sky-50 hover:text-sky-700 text-xs font-semibold text-slate-700 transition-colors"
                  >
                    Report Issue for {src.sourceId}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
