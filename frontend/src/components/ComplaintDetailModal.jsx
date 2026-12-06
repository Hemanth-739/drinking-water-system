import React from 'react';
import { X, Calendar, MapPin, Droplet, ShieldAlert, Clock, CheckCircle2 } from 'lucide-react';
import {
  formatDateTime,
  formatReading,
  getPriorityBadgeClass,
  getQualityBadgeClass,
  getStatusBadgeClass,
} from '../utils/waterHelpers';

export default function ComplaintDetailModal({ complaint, onClose }) {
  if (!complaint) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono-code text-sm font-bold text-sky-700 bg-sky-50 px-2.5 py-0.5 rounded-md border border-sky-200">
                {complaint.sampleId}
              </span>
              <span
                className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${getStatusBadgeClass(
                  complaint.status
                )}`}
              >
                {complaint.status}
              </span>
              <span
                className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${getPriorityBadgeClass(
                  complaint.priority
                )}`}
              >
                {complaint.priority}
              </span>
            </div>
            <h3 className="text-lg font-bold text-slate-900 mt-1">{complaint.category}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Water Source Details
              </div>
              <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                <Droplet className="w-4 h-4 text-sky-600" />
                <span className="font-mono-code">{complaint.sourceId}</span> ({complaint.sourceType})
              </div>
              <div className="text-slate-600 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-slate-400" />
                {complaint.village}, {complaint.ward}
              </div>
              <div className="text-slate-600 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-slate-400" />
                Collected: {formatDateTime(complaint.collectionDate)}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Maintenance & Review
              </div>
              <div className="text-slate-800">
                <span className="font-medium">Reporter:</span> {complaint.reporterName}
              </div>
              <div className="text-slate-800">
                <span className="font-medium">Assigned Team:</span>{' '}
                {complaint.assignedTeam || 'Unassigned'}
              </div>
              <div className="text-slate-800">
                <span className="font-medium">Lab Verified:</span>{' '}
                {complaint.measurements?.isLabVerified ? 'Yes (Verified)' : 'Pending Verification'}
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              Reported Description
            </h4>
            <p className="text-sm text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-200 leading-relaxed">
              {complaint.description}
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Recorded Water Quality Measurements
              </h4>
              <span
                className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${getQualityBadgeClass(
                  complaint.indicativeStatus
                )}`}
              >
                {complaint.indicativeStatus}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 rounded-xl border border-slate-200 text-center">
                <div className="text-xs text-slate-500">pH (6.5–8.5)</div>
                <div className="text-base font-bold font-mono-code text-slate-900 mt-0.5">
                  {formatReading(complaint.measurements?.ph)}
                </div>
              </div>
              <div className="p-3 rounded-xl border border-slate-200 text-center">
                <div className="text-xs text-slate-500">TDS (≤ 500 ppm)</div>
                <div className="text-base font-bold font-mono-code text-slate-900 mt-0.5">
                  {formatReading(complaint.measurements?.tds, 'ppm')}
                </div>
              </div>
              <div className="p-3 rounded-xl border border-slate-200 text-center">
                <div className="text-xs text-slate-500">Turbidity (≤ 1 NTU)</div>
                <div className="text-base font-bold font-mono-code text-slate-900 mt-0.5">
                  {formatReading(complaint.measurements?.turbidity, 'NTU')}
                </div>
              </div>
            </div>
            <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-600">
              <span>Appearance: {complaint.measurements?.appearance || 'Not reported'}</span>
              <span>•</span>
              <span>Odour: {complaint.measurements?.odour || 'Not reported'}</span>
              <span>•</span>
              <span>Method: {complaint.measurements?.measurementMethod || 'Visual Observation Only'}</span>
            </div>
          </div>

          {complaint.adminRemarks && (
            <div className="p-4 rounded-xl bg-sky-50 border border-sky-200">
              <div className="text-xs font-semibold uppercase tracking-wider text-sky-800 flex items-center gap-1.5 mb-1">
                <ShieldAlert className="w-4 h-4" />
                Water Supply Admin Remarks
              </div>
              <p className="text-sm text-sky-950">{complaint.adminRemarks}</p>
            </div>
          )}

          {complaint.imageUrl && (
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Uploaded Photo Evidence
              </h4>
              <img
                src={complaint.imageUrl}
                alt={`Evidence for ${complaint.sampleId}`}
                className="w-full max-h-64 object-cover rounded-xl border border-slate-200"
              />
            </div>
          )}

          {complaint.timeline?.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
                Action Timeline
              </h4>
              <div className="space-y-3">
                {complaint.timeline.map((entry, idx) => (
                  <div key={idx} className="flex gap-3 text-sm">
                    <div className="mt-0.5">
                      {entry.status === 'Resolved' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Clock className="w-4 h-4 text-sky-600" />
                      )}
                    </div>
                    <div className="flex-1 pb-3 border-b border-slate-100 last:border-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-900">{entry.status}</span>
                        <span className="text-xs text-slate-400">
                          {formatDateTime(entry.timestamp)}
                        </span>
                      </div>
                      <p className="text-slate-600 text-xs mt-0.5">{entry.note}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">By {entry.updatedBy}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
