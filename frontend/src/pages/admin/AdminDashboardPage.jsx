import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Droplets,
  ShieldCheck,
  Users,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { apiRequest } from '../../services/api';
import DisclaimerBanner from '../../components/DisclaimerBanner';
import {
  formatDateTime,
  getPriorityBadgeClass,
  getStatusBadgeClass,
} from '../../utils/waterHelpers';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest('/admin/dashboard')
      .then((res) => setData(res))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center text-sm text-slate-500">
        Loading Admin Command Center...
      </div>
    );
  }

  const stats = data?.stats || {};
  const supply = data?.supplySummary || {};
  const statusCounts = data?.statusCounts || {};
  const qualityCounts = data?.qualityCounts || {};
  const categoryCounts = data?.categoryCounts || {};
  const totalComplaints = stats.totalComplaints || 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-gradient-to-r from-slate-900 to-sky-950 text-white rounded-2xl p-6 shadow-sm">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-300 uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" />
            Water Supply Administration Console
          </div>
          <h1 className="text-2xl font-extrabold mt-1">
            Complaints & Drinking Water Supply Overview
          </h1>
          <p className="text-sm text-slate-300 mt-0.5">
            Monitor citizen complaints, assign maintenance crews, verify lab readings, and manage
            village water supply schedules.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/admin/complaints"
            className="px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm"
          >
            Manage Complaints
          </Link>
          <Link
            to="/admin/sources"
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-sm"
          >
            Manage Water Supply
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-[11px] font-semibold uppercase text-slate-500 flex items-center gap-1">
            <Activity className="w-3.5 h-3.5 text-sky-600" />
            Total Complaints
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{totalComplaints}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-[11px] font-semibold uppercase text-amber-700 flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5" />
            Open Queue
          </div>
          <div className="text-2xl font-extrabold text-amber-700 mt-1">
            {stats.openComplaints || 0}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-[11px] font-semibold uppercase text-emerald-700 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Resolved
          </div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1">
            {stats.resolvedComplaints || 0}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-[11px] font-semibold uppercase text-slate-500 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-indigo-600" />
            Avg Resolution
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">
            {stats.avgResolutionHours || 0}h
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-[11px] font-semibold uppercase text-teal-700 flex items-center gap-1">
            <Droplets className="w-3.5 h-3.5" />
            Active Sources
          </div>
          <div className="text-2xl font-extrabold text-teal-700 mt-1">
            {supply.active || 0}/{supply.totalSources || 0}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-[11px] font-semibold uppercase text-slate-500 flex items-center gap-1">
            <Users className="w-3.5 h-3.5 text-sky-600" />
            Citizens
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">
            {stats.registeredCitizens || 0}
          </div>
        </div>
      </div>

      <DisclaimerBanner />

      {/* Breakdown Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Complaint Status Distribution */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <h2 className="text-base font-bold text-slate-900">Complaints by Workflow Status</h2>
          <div className="space-y-3">
            {Object.entries(statusCounts).map(([status, count]) => {
              const pct = totalComplaints > 0 ? Math.round((count / totalComplaints) * 100) : 0;
              return (
                <div key={status} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-slate-700">{status}</span>
                    <span className="font-mono-code text-slate-900">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-sky-600 rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Water Quality Screening Breakdown */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <h2 className="text-base font-bold text-slate-900">Water Quality Screening Status</h2>
          <div className="space-y-3">
            {Object.entries(qualityCounts).map(([label, count]) => {
              const pct = totalComplaints > 0 ? Math.round((count / totalComplaints) * 100) : 0;
              const barColor =
                label === 'Within Reference Range'
                  ? 'bg-emerald-500'
                  : label === 'Review Needed'
                  ? 'bg-amber-500'
                  : label === 'Outside Reference Range'
                  ? 'bg-rose-500'
                  : 'bg-slate-400';
              return (
                <div key={label} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-slate-700">{label}</span>
                    <span className="font-mono-code text-slate-900">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div className={`h-full ${barColor} rounded-full`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <h2 className="text-base font-bold text-slate-900">Complaints by Fault Category</h2>
          {Object.keys(categoryCounts).length === 0 ? (
            <p className="text-xs text-slate-500">No complaints recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {Object.entries(categoryCounts).map(([cat, count]) => {
                const pct = totalComplaints > 0 ? Math.round((count / totalComplaints) * 100) : 0;
                return (
                  <div key={cat} className="space-y-1">
                    <div className="flex justify-between text-xs font-medium gap-2">
                      <span className="text-slate-700 truncate">{cat}</span>
                      <span className="font-mono-code text-slate-900 shrink-0">{count}</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-teal-600 rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recent Complaints Table */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Latest Citizen Complaints</h2>
          <Link
            to="/admin/complaints"
            className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline"
          >
            Open Full Queue <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-2.5 pr-4">Sample ID</th>
                <th className="py-2.5 pr-4">Source</th>
                <th className="py-2.5 pr-4">Citizen</th>
                <th className="py-2.5 pr-4">Category</th>
                <th className="py-2.5 pr-4">Priority</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5">Submitted</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(data?.recentComplaints || []).map((c) => (
                <tr key={c._id} className="hover:bg-slate-50">
                  <td className="py-3 pr-4 font-mono-code text-xs font-bold text-sky-700">
                    {c.sampleId}
                  </td>
                  <td className="py-3 pr-4 font-mono-code text-xs text-slate-700">{c.sourceId}</td>
                  <td className="py-3 pr-4 text-xs text-slate-800">
                    <div className="font-semibold">{c.reporterName}</div>
                    <div className="text-slate-400">{c.ward}</div>
                  </td>
                  <td className="py-3 pr-4 text-xs text-slate-700">{c.category}</td>
                  <td className="py-3 pr-4">
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${getPriorityBadgeClass(
                        c.priority
                      )}`}
                    >
                      {c.priority}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${getStatusBadgeClass(
                        c.status
                      )}`}
                    >
                      {c.status}
                    </span>
                  </td>
                  <td className="py-3 text-xs text-slate-500">{formatDateTime(c.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
