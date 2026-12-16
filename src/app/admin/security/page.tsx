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

  const twoColStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(16rem, 1fr))',
    gap: 'var(--space-md)',
    marginBottom: 'var(--space-lg)',
  } as const;

  return (
    <AdminPageLayout>
      <div className="admin-page-head">
        <div>
          <h1 className="admin-title">Security Operations</h1>
          <p className="admin-lede">Failed logins, WAF blocks, rate limits, and IP bans on your own API.</p>
        </div>
      </div>

      {loading ? (
        <div className="admin-loading">
          <div className="admin-spinner" role="status" aria-label="Loading" />
        </div>
      ) : (
        <>
          <div className="admin-stat-grid" style={{ marginBottom: 'var(--space-lg)' }}>
            {[
              { label: 'Failed logins (7d)', value: t?.failedLogins ?? 0 },
              { label: 'Blocked requests', value: t?.blockedRequests ?? 0 },
              { label: 'Critical alerts', value: t?.criticalAlerts ?? 0 },
              { label: 'Rate-limit hits', value: t?.rateLimitHits ?? 0 },
              { label: 'Active IP blocks', value: t?.activeBlocks ?? 0 },
            ].map((s) => (
              <div key={s.label} className="admin-stat">
                <p className="admin-stat__label">{s.label}</p>
                <p className="admin-stat__value">{s.value}</p>
              </div>
            ))}
          </div>

          <div style={twoColStyle}>
            <div className="admin-panel admin-panel__pad">
              <h2 className="admin-section-title">Block IP</h2>
              <form onSubmit={onBlock}>
                <div className="admin-field" style={{ marginBottom: 'var(--space-sm)' }}>
                  <input
                    value={ip}
                    onChange={(e) => setIp(e.target.value)}
                    placeholder="IP address"
                    className="admin-input"
                    required
                  />
                </div>
                <div className="admin-field" style={{ marginBottom: 'var(--space-md)' }}>
                  <input
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Reason (optional)"
                    className="admin-input"
                  />
                </div>
                <button type="submit" className="admin-btn admin-btn--danger" style={{ border: 'var(--rule-hair) solid var(--color-error)' }}>
                  Block
                </button>
              </form>
            </div>

            <div className="admin-panel admin-panel__pad">
              <h2 className="admin-section-title">Blocked IPs</h2>
              <ul style={{ listStyle: 'none', margin: 0, padding: 0, maxHeight: '16rem', overflowY: 'auto', fontSize: 'var(--text-sm)' }}>
                {(data?.blockedIps || []).map((row) => (
                  <li
                    key={row._id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 'var(--space-sm)',
                      paddingBlock: 'var(--space-sm)',
                      borderBottom: 'var(--rule-hair) solid var(--color-rule)',
                    }}
                  >
                    <div>
                      <p style={{ margin: 0, fontFamily: 'monospace', fontWeight: 600 }}>{row.ip}</p>
                      <p className="admin-lede" style={{ margin: 0 }}>
                        {row.reason || 'n/a'}
                      </p>
                    </div>
                    <button type="button" onClick={() => onUnblock(row.ip)} className="admin-link">
                      Unblock
                    </button>
                  </li>
                ))}
                {!data?.blockedIps?.length && <li className="admin-empty" style={{ padding: 'var(--space-md)' }}>No blocked IPs</li>}
              </ul>
            </div>
          </div>

          <div className="admin-panel">
            <div className="admin-panel__head">
              <h2 className="admin-section-title" style={{ margin: 0 }}>
                Recent security events
              </h2>
            </div>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>When</th>
                    <th>Type</th>
                    <th>IP</th>
                    <th>Detail</th>
                  </tr>
                </thead>
                <tbody>
                  {(data?.recent || []).map((ev) => (
                    <tr key={ev._id}>
                      <td>{ev.createdAt ? new Date(ev.createdAt).toLocaleString() : 'n/a'}</td>
                      <td>{ev.type}</td>
                      <td style={{ fontFamily: 'monospace', fontSize: 'var(--text-xs)' }}>{ev.ip || 'n/a'}</td>
                      <td style={{ maxWidth: '24rem', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {[ev.message, ev.email, ev.path].filter(Boolean).join(', ') || 'n/a'}
                      </td>
                    </tr>
                  ))}
                  {!data?.recent?.length && (
                    <tr>
                      <td colSpan={4} className="admin-empty">
                        No security events yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </AdminPageLayout>
  );
}
