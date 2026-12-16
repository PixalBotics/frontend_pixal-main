'use client';

import { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import AdminPageLayout from '@/components/admin/AdminPageLayout';
import { useAuth, useToast } from '@/hooks';
import {
  analyticsApi,
  VisitorDashboardData,
  SessionReplayMeta,
  VisitorIpProfile,
} from '@/api';
import { getErrorMessage } from '@/api/client';

const SessionReplayPlayer = dynamic(
  () => import('@/components/admin/SessionReplayPlayer'),
  { ssr: false }
);

function fmtMs(ms: number) {
  if (!ms) return 'n/a';
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s}s`;
  return `${Math.floor(s / 60)}m ${s % 60}s`;
}

export default function AdminVisitorsPage() {
  const { token } = useAuth();
  const toast = useToast();
  const [days, setDays] = useState(7);
  const [data, setData] = useState<VisitorDashboardData | null>(null);
  const [replays, setReplays] = useState<SessionReplayMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [playing, setPlaying] = useState<{ sessionId: string; events: unknown[] } | null>(
    null
  );
  const [loadingReplay, setLoadingReplay] = useState(false);

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [dash, rep] = await Promise.all([
        analyticsApi.dashboard(token, days),
        analyticsApi.listReplays(token, days),
      ]);
      setData(dash.data || null);
      setReplays(rep.data?.replays || []);
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [token, days, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const openReplay = async (sessionId: string) => {
    if (!token) return;
    setLoadingReplay(true);
    try {
      const res = await analyticsApi.getReplay(token, sessionId);
      setPlaying({
        sessionId,
        events: res.data?.replay?.events || [],
      });
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setLoadingReplay(false);
    }
  };

  const totals = data?.totals;

  const panelGridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(16rem, 1fr))',
    gap: 'var(--space-md)',
    marginBottom: 'var(--space-lg)',
  } as const;

  return (
    <AdminPageLayout>
      <div className="admin-page-head">
        <div>
          <h1 className="admin-title">Visitor Intelligence</h1>
          <p className="admin-lede">
            Same IP = one profile (hits + days). Email/phone only if they submitted Contact from that IP —
            browser fingerprint cannot invent an email.
          </p>
        </div>
        <select
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
          className="admin-select"
          style={{ width: 'auto', minWidth: '10rem' }}
        >
          <option value={1}>Last 24h</option>
          <option value={7}>Last 7 days</option>
          <option value={30}>Last 30 days</option>
        </select>
      </div>

      {loading ? (
        <div className="admin-loading">
          <div className="admin-spinner" role="status" aria-label="Loading" />
        </div>
      ) : (
        <>
          <div className="admin-stat-grid" style={{ marginBottom: 'var(--space-lg)' }}>
            {[
              { label: 'Pageviews', value: totals?.pageviews ?? 0 },
              { label: 'Unique IPs', value: totals?.uniqueIps ?? data?.byIp?.length ?? 0 },
              { label: 'Unique (UA hash)', value: totals?.uniqueVisitors ?? 0 },
              { label: 'Returning (approx)', value: totals?.returningApprox ?? 0 },
              { label: 'Clicks', value: totals?.clicks ?? 0 },
              { label: 'Avg time on page', value: fmtMs(totals?.avgSessionMs ?? 0) },
              { label: 'Replays', value: data?.replayCount ?? replays.length },
            ].map((s) => (
              <div key={s.label} className="admin-stat">
                <p className="admin-stat__label">{s.label}</p>
                <p className="admin-stat__value">{s.value}</p>
              </div>
            ))}
          </div>

          <div style={panelGridStyle}>
            <Panel title="Top pages">
              <Rows rows={(data?.topPages || []).map((r) => [r.path, r.count])} />
            </Panel>
            <Panel title="Sources">
              <Rows rows={(data?.topSources || []).map((r) => [r.source, r.count])} />
            </Panel>
            <Panel title="Devices">
              <Rows rows={(data?.devices || []).map((r) => [r.device, r.count])} />
            </Panel>
            <Panel title="Browsers">
              <Rows rows={(data?.browsers || []).map((r) => [r.browser, r.count])} />
            </Panel>
            <Panel title="Countries (GeoIP)">
              <Rows
                rows={(data?.countries || []).map((r) => [r.country, r.count])}
                empty="No GeoIP hits yet"
              />
            </Panel>
          </div>

          <div className="admin-panel" style={{ marginBottom: 'var(--space-lg)' }}>
            <div className="admin-panel__head">
              <h2 className="admin-section-title" style={{ margin: 0 }}>
                Visitors by IP
              </h2>
              <p className="admin-lede" style={{ marginTop: 'var(--space-2xs)' }}>
                Repeat hits from the same IP collapse into one row. Contact fields appear only from form
                submissions tied to that IP.
              </p>
            </div>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>IP / Geo</th>
                    <th>Hits</th>
                    <th>Days active</th>
                    <th>First → last</th>
                    <th>Fingerprint</th>
                    <th>Contact</th>
                    <th>Paths</th>
                  </tr>
                </thead>
                <tbody>
                  {(data?.byIp || []).map((row: VisitorIpProfile) => (
                    <tr key={row.ip}>
                      <td>
                        <div style={{ fontFamily: 'monospace', fontSize: 'var(--text-xs)', fontWeight: 600 }}>
                          {row.ip}
                        </div>
                        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
                          {[...(row.cities || []), ...(row.countries || [])]
                            .filter(Boolean)
                            .filter((v, i, a) => a.indexOf(v) === i)
                            .join(', ') || 'n/a'}
                        </div>
                      </td>
                      <td className="num">
                        {row.hits}
                        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
                          {row.pageviews} views · {row.clicks} clicks
                        </div>
                      </td>
                      <td className="num">
                        {row.daysActive}
                        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
                          span ~{row.spanDays}d
                        </div>
                      </td>
                      <td style={{ fontSize: 'var(--text-xs)', whiteSpace: 'nowrap' }}>
                        <div>{row.firstSeen ? new Date(row.firstSeen).toLocaleString() : 'n/a'}</div>
                        <div style={{ color: 'var(--color-muted)' }}>
                          → {row.lastSeen ? new Date(row.lastSeen).toLocaleString() : 'n/a'}
                        </div>
                      </td>
                      <td style={{ fontSize: 'var(--text-xs)', maxWidth: '14rem' }}>
                        <div>
                          {[...(row.fingerprint?.browsers || []), ...(row.fingerprint?.oses || []), ...(row.fingerprint?.devices || [])]
                            .filter(Boolean)
                            .join(' · ') || 'n/a'}
                        </div>
                        <div style={{ color: 'var(--color-muted)' }}>
                          TZ: {(row.fingerprint?.timezones || []).filter(Boolean).join(', ') || 'n/a'}
                        </div>
                        <div style={{ color: 'var(--color-muted)' }}>
                          Lang: {(row.fingerprint?.languages || []).filter(Boolean).slice(0, 2).join(', ') || 'n/a'}
                        </div>
                        <div
                          style={{
                            fontFamily: 'monospace',
                            marginTop: 4,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                          title={(row.fingerprint?.visitorKeys || []).join(', ')}
                        >
                          key: {(row.fingerprint?.visitorKeys || [])[0]?.slice(0, 12) || 'n/a'}…
                        </div>
                      </td>
                      <td style={{ fontSize: 'var(--text-xs)', maxWidth: '12rem' }}>
                        {row.contacts?.length ? (
                          row.contacts.map((c) => (
                            <div key={`${c.email}-${c.createdAt}`} style={{ marginBottom: 6 }}>
                              <div style={{ fontWeight: 600 }}>{c.name}</div>
                              <a className="admin-link" href={`mailto:${c.email}`}>
                                {c.email}
                              </a>
                              {c.phone ? (
                                <div>
                                  <a className="admin-link" href={`tel:${c.phone}`}>
                                    {c.phone}
                                  </a>
                                </div>
                              ) : null}
                            </div>
                          ))
                        ) : (
                          <span style={{ color: 'var(--color-muted)' }}>No form yet</span>
                        )}
                      </td>
                      <td
                        style={{
                          fontSize: 'var(--text-xs)',
                          maxWidth: '10rem',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                        title={(row.paths || []).join(', ')}
                      >
                        {(row.paths || []).filter(Boolean).slice(0, 4).join(', ') || 'n/a'}
                      </td>
                    </tr>
                  ))}
                  {!data?.byIp?.length && (
                    <tr>
                      <td colSpan={7} className="admin-empty">
                        No IP profiles yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="admin-panel" style={{ marginBottom: 'var(--space-lg)' }}>
            <div className="admin-panel__head">
              <h2 className="admin-section-title" style={{ margin: 0 }}>
                Session replays
              </h2>
              <p className="admin-lede" style={{ marginTop: 'var(--space-2xs)' }}>
                rrweb recordings with inputs masked. Cap about 4000 events per session.
              </p>
            </div>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Last activity</th>
                    <th>Path</th>
                    <th>Location</th>
                    <th>Client</th>
                    <th>Events</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {replays.map((r) => (
                    <tr key={r.sessionId}>
                      <td>{r.lastEventAt ? new Date(r.lastEventAt).toLocaleString() : 'n/a'}</td>
                      <td style={{ maxWidth: '11rem', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {r.lastPath || r.startPath || 'n/a'}
                      </td>
                      <td>
                        {[r.city, r.country].filter(Boolean).join(', ') || 'n/a'}
                        <div style={{ fontFamily: 'monospace', fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
                          {r.ip}
                        </div>
                      </td>
                      <td>{[r.browser, r.os, r.device].filter(Boolean).join(', ') || 'n/a'}</td>
                      <td className="num">{r.eventCount ?? 0}</td>
                      <td>
                        <button
                          type="button"
                          disabled={loadingReplay}
                          onClick={() => openReplay(r.sessionId)}
                          className="admin-link"
                        >
                          Play
                        </button>
                      </td>
                    </tr>
                  ))}
                  {!replays.length && (
                    <tr>
                      <td colSpan={6} className="admin-empty">
                        No replays yet. Browse the public site to record one.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="admin-panel">
            <div className="admin-panel__head">
              <h2 className="admin-section-title" style={{ margin: 0 }}>
                Recent activity
              </h2>
            </div>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>When</th>
                    <th>Type</th>
                    <th>Path</th>
                    <th>IP / Geo</th>
                    <th>Client</th>
                    <th>Source</th>
                  </tr>
                </thead>
                <tbody>
                  {(data?.recent || []).map((ev) => (
                    <tr key={ev._id}>
                      <td>{ev.createdAt ? new Date(ev.createdAt).toLocaleString() : 'n/a'}</td>
                      <td>{ev.type}</td>
                      <td style={{ maxWidth: '12.5rem', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {ev.path || ev.clickTarget || 'n/a'}
                      </td>
                      <td>
                        <div style={{ fontFamily: 'monospace', fontSize: 'var(--text-xs)' }}>{ev.ip || 'n/a'}</div>
                        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
                          {[ev.city, ev.country].filter(Boolean).join(', ') || 'n/a'}
                        </div>
                      </td>
                      <td>{[ev.browser, ev.os, ev.device].filter(Boolean).join(', ') || 'n/a'}</td>
                      <td>{ev.referrerSource || 'n/a'}</td>
                    </tr>
                  ))}
                  {!data?.recent?.length && (
                    <tr>
                      <td colSpan={6} className="admin-empty">
                        No events yet. Open the public site to collect visits.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {playing && (
        <SessionReplayPlayer
          events={playing.events}
          onClose={() => setPlaying(null)}
        />
      )}
    </AdminPageLayout>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="admin-panel admin-panel__pad">
      <h2 className="admin-section-title">{title}</h2>
      {children}
    </div>
  );
}

function Rows({
  rows,
  empty = 'No data',
}: {
  rows: [string, number][];
  empty?: string;
}) {
  if (!rows.length) return <p className="admin-lede" style={{ margin: 0 }}>{empty}</p>;
  return (
    <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 'var(--space-2xs)' }}>
      {rows.map(([label, count]) => (
        <li key={label} style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--space-md)', fontSize: 'var(--text-sm)' }}>
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{label}</span>
          <span className="num" style={{ flexShrink: 0, fontWeight: 600 }}>
            {count}
          </span>
        </li>
      ))}
    </ul>
  );
}
