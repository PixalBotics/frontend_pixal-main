'use client';

import { useCallback, useEffect, useState } from 'react';
import AdminPageLayout from '@/components/admin/AdminPageLayout';
import { useAuth, useToast } from '@/hooks';
import { securityApi, SecurityDashboardData } from '@/api';
import { getErrorMessage } from '@/api/client';

export default function AdminSecurityPage() {
  const { token } = useAuth();
  const toast = useToast();
  const [data, setData] = useState<SecurityDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [ip, setIp] = useState('');
  const [reason, setReason] = useState('');

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await securityApi.dashboard(token);
      setData(res.data || null);
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [token, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const onBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !ip.trim()) return;
    try {
      await securityApi.blockIp(token, { ip: ip.trim(), reason: reason.trim() || 'manual' });
      toast.success('IP blocked');
      setIp('');
      setReason('');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const onUnblock = async (blockedIp: string) => {
    if (!token) return;
    try {
      await securityApi.unblockIp(token, blockedIp);
      toast.success('IP unblocked');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const t = data?.totals;

  return (
    <AdminPageLayout>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Security Operations</h1>
        <p className="mt-2 text-gray-600">
          Failed logins, WAF blocks, rate limits, and IP bans — all on your own API.
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-blue-600" />
        </div>
      ) : (
        <>
          <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
            {[
              { label: 'Failed logins (7d)', value: t?.failedLogins ?? 0, border: 'border-l-red-500' },
              { label: 'Blocked requests', value: t?.blockedRequests ?? 0, border: 'border-l-orange-500' },
              { label: 'Critical alerts', value: t?.criticalAlerts ?? 0, border: 'border-l-rose-600' },
              { label: 'Rate-limit hits', value: t?.rateLimitHits ?? 0, border: 'border-l-yellow-500' },
              { label: 'Active IP blocks', value: t?.activeBlocks ?? 0, border: 'border-l-slate-600' },
            ].map((s) => (
              <div key={s.label} className={`rounded-lg border-l-4 bg-white p-5 shadow-md ${s.border}`}>
                <p className="text-sm text-gray-600">{s.label}</p>
                <p className="mt-2 text-2xl font-bold text-gray-900">{s.value}</p>
              </div>
            ))}
          </div>

          <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-lg bg-white p-6 shadow-md">
              <h2 className="mb-4 text-lg font-bold text-gray-900">Block IP</h2>
              <form onSubmit={onBlock} className="space-y-3">
                <input
                  value={ip}
                  onChange={(e) => setIp(e.target.value)}
                  placeholder="IP address"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                  required
                />
                <input
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Reason (optional)"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
                >
                  Block
                </button>
              </form>
            </div>

            <div className="rounded-lg bg-white p-6 shadow-md">
              <h2 className="mb-4 text-lg font-bold text-gray-900">Blocked IPs</h2>
              <ul className="max-h-64 space-y-2 overflow-y-auto text-sm">
                {(data?.blockedIps || []).map((row) => (
                  <li key={row._id} className="flex items-center justify-between gap-3 border-b border-gray-100 py-2">
                    <div>
                      <p className="font-mono font-semibold">{row.ip}</p>
                      <p className="text-xs text-gray-500">{row.reason || '—'}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onUnblock(row.ip)}
                      className="text-blue-600 hover:underline"
                    >
                      Unblock
                    </button>
                  </li>
                ))}
                {!data?.blockedIps?.length && (
                  <li className="text-gray-500">No blocked IPs</li>
                )}
              </ul>
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg bg-white shadow-md">
            <div className="border-b border-gray-100 px-6 py-4">
              <h2 className="text-lg font-bold text-gray-900">Recent security events</h2>
            </div>
            <table className="min-w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-4 py-3">When</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">IP</th>
                  <th className="px-4 py-3">Detail</th>
                </tr>
              </thead>
              <tbody>
                {(data?.recent || []).map((ev) => (
                  <tr key={ev._id} className="border-t border-gray-100">
                    <td className="px-4 py-2 whitespace-nowrap text-gray-500">
                      {ev.createdAt ? new Date(ev.createdAt).toLocaleString() : '—'}
                    </td>
                    <td className="px-4 py-2">{ev.type}</td>
                    <td className="px-4 py-2 font-mono text-xs">{ev.ip || '—'}</td>
                    <td className="px-4 py-2 max-w-md truncate">
                      {[ev.message, ev.email, ev.path].filter(Boolean).join(' · ') || '—'}
                    </td>
                  </tr>
                ))}
                {!data?.recent?.length && (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                      No security events yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </AdminPageLayout>
  );
}
