import React, { useEffect, useState } from 'react';
import { Bell, Users } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { formatDateTime } from '../../utils/waterHelpers';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([apiRequest('/admin/users'), apiRequest('/admin/notifications')])
      .then(([uRes, nRes]) => {
        setUsers(uRes.users || []);
        setNotifications(nRes.notifications || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Registered Citizens & Notification Logs
        </h1>
        <p className="text-sm text-slate-500">
          View registered community users, submitted complaint counts, and automated confirmation
          receipts.
        </p>
      </div>

      {loading ? (
        <div className="text-sm text-slate-500 py-10 text-center">Loading records...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Users className="w-4 h-4 text-sky-600" />
              User Accounts ({users.length})
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                    <th className="py-2 pr-3">Name</th>
                    <th className="py-2 pr-3">Email / Phone</th>
                    <th className="py-2 pr-3">Village / Ward</th>
                    <th className="py-2 pr-3">Role</th>
                    <th className="py-2">Reports</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => (
                    <tr key={u._id} className="hover:bg-slate-50">
                      <td className="py-2.5 pr-3 font-semibold text-slate-900 text-xs">
                        {u.name}
                      </td>
                      <td className="py-2.5 pr-3 text-xs text-slate-600">
                        <div>{u.email}</div>
                        <div className="text-slate-400">{u.phone || 'No phone'}</div>
                      </td>
                      <td className="py-2.5 pr-3 text-xs text-slate-600">
                        {u.village}, {u.ward}
                      </td>
                      <td className="py-2.5 pr-3">
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                            u.role === 'admin'
                              ? 'bg-sky-50 text-sky-800 border border-sky-200'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="py-2.5 font-mono-code text-xs font-bold text-slate-800">
                        {u.complaintCount}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Bell className="w-4 h-4 text-sky-600" />
              Recent Confirmation Receipts ({notifications.length})
            </h2>
            <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
              {notifications.map((n) => (
                <div
                  key={n._id}
                  className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900">{n.subject}</span>
                    <span className="text-[11px] px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600">
                      {n.channel}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">{n.message}</p>
                  <div className="text-[11px] text-slate-400 flex justify-between">
                    <span>To: {n.recipientEmail}</span>
                    <span>{formatDateTime(n.createdAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
