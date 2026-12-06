import React, { useEffect, useState } from 'react';
import { Bell, CheckCircle2, Mail } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { formatDateTime } from '../../utils/waterHelpers';

export default function UserNotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest('/user/notifications')
      .then((res) => setNotifications(res.notifications || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
          <Bell className="w-6 h-6 text-sky-600" />
          Confirmation Receipts & Status Alerts
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Automatic submission acknowledgements and status updates from Water Supply Admin.
        </p>
      </div>

      {loading ? (
        <div className="text-sm text-slate-500 py-10 text-center">Loading receipts...</div>
      ) : notifications.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          No confirmation receipts yet. Receipts appear here automatically when you submit a
          complaint or when an admin updates its status.
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n._id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex items-start gap-4"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-bold text-slate-900 text-sm">{n.subject}</h3>
                  <span className="text-xs text-slate-400">{formatDateTime(n.createdAt)}</span>
                </div>
                <p className="text-sm text-slate-600">{n.message}</p>
                <div className="flex items-center gap-3 text-xs text-slate-400 pt-1">
                  <span className="inline-flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5" />
                    {n.recipientEmail}
                  </span>
                  <span>• Channel: {n.channel}</span>
                  {n.sampleId && (
                    <span className="font-mono-code text-sky-700 font-semibold">
                      {n.sampleId}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
