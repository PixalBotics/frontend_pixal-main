'use client';

import { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import AdminPageLayout from '@/components/admin/AdminPageLayout';
import { useAuth, useToast } from '@/hooks';
import {
  analyticsApi,
  VisitorDashboardData,
  SessionReplayMeta,
} from '@/api';
import { getErrorMessage } from '@/api/client';

const SessionReplayPlayer = dynamic(
  () => import('@/components/admin/SessionReplayPlayer'),
  { ssr: false }
);

function fmtMs(ms: number) {
  if (!ms) return '—';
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

  return (
    <AdminPageLayout>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Visitor Intelligence</h1>
          <p className="mt-2 text-gray-600">
            Cookieless analytics + local GeoIP + rrweb session replay (self-hosted).
          </p>
        </div>
        <select
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm"
        >
          <option value={1}>Last 24h</option>
          <option value={7}>Last 7 days</option>
          <option value={30}>Last 30 days</option>
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-blue-600" />
        </div>
      ) : (
        <>
          <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-6">
            {[
              { label: 'Pageviews', value: totals?.pageviews ?? 0 },
              { label: 'Unique (approx)', value: totals?.uniqueVisitors ?? 0 },
              { label: 'Returning (approx)', value: totals?.returningApprox ?? 0 },
              { label: 'Clicks', value: totals?.clicks ?? 0 },
              { label: 'Avg time on page', value: fmtMs(totals?.avgSessionMs ?? 0) },
              { label: 'Replays', value: data?.replayCount ?? replays.length },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-lg border-l-4 border-l-blue-500 bg-white p-5 shadow-md"
              >
                <p className="text-sm text-gray-600">{s.label}</p>
                <p className="mt-2 text-2xl font-bold text-gray-900">{s.value}</p>
              </div>
            ))}
          </div>

          <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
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

          <div className="mb-8 overflow-x-auto rounded-lg bg-white shadow-md">
            <div className="border-b border-gray-100 px-6 py-4">
              <h2 className="text-lg font-bold text-gray-900">Session replays</h2>
              <p className="text-sm text-gray-500">
                rrweb recordings — inputs masked. Cap ~4000 events/session.
              </p>
            </div>
            <table className="min-w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-4 py-3">Last activity</th>
                  <th className="px-4 py-3">Path</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Client</th>
                  <th className="px-4 py-3">Events</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {replays.map((r) => (
                  <tr key={r.sessionId} className="border-t border-gray-100">
                    <td className="px-4 py-2 whitespace-nowrap text-gray-500">
                      {r.lastEventAt ? new Date(r.lastEventAt).toLocaleString() : '—'}
                    </td>
                    <td className="px-4 py-2 max-w-[180px] truncate">
                      {r.lastPath || r.startPath || '—'}
                    </td>
                    <td className="px-4 py-2">
                      {[r.city, r.country].filter(Boolean).join(', ') || '—'}
                      <div className="font-mono text-xs text-gray-400">{r.ip}</div>
                    </td>
                    <td className="px-4 py-2">
                      {[r.browser, r.os, r.device].filter(Boolean).join(' · ') || '—'}
                    </td>
                    <td className="px-4 py-2">{r.eventCount ?? 0}</td>
                    <td className="px-4 py-2">
                      <button
                        type="button"
                        disabled={loadingReplay}
                        onClick={() => openReplay(r.sessionId)}
                        className="text-blue-600 hover:underline disabled:opacity-50"
                      >
                        Play
                      </button>
                    </td>
                  </tr>
                ))}
                {!replays.length && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                      No replays yet — browse the public site to record one.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="overflow-x-auto rounded-lg bg-white shadow-md">
            <div className="border-b border-gray-100 px-6 py-4">
              <h2 className="text-lg font-bold text-gray-900">Recent activity</h2>
            </div>
            <table className="min-w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-4 py-3">When</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Path</th>
                  <th className="px-4 py-3">IP / Geo</th>
                  <th className="px-4 py-3">Client</th>
                  <th className="px-4 py-3">Source</th>
                </tr>
              </thead>
              <tbody>
                {(data?.recent || []).map((ev) => (
                  <tr key={ev._id} className="border-t border-gray-100">
                    <td className="px-4 py-2 whitespace-nowrap text-gray-500">
                      {ev.createdAt ? new Date(ev.createdAt).toLocaleString() : '—'}
                    </td>
                    <td className="px-4 py-2">{ev.type}</td>
                    <td className="px-4 py-2 max-w-[200px] truncate">
                      {ev.path || ev.clickTarget || '—'}
                    </td>
                    <td className="px-4 py-2">
                      <div className="font-mono text-xs">{ev.ip || '—'}</div>
                      <div className="text-xs text-gray-500">
                        {[ev.city, ev.country].filter(Boolean).join(', ') || '—'}
                      </div>
                    </td>
                    <td className="px-4 py-2">
                      {[ev.browser, ev.os, ev.device].filter(Boolean).join(' · ') || '—'}
                    </td>
                    <td className="px-4 py-2">{ev.referrerSource || '—'}</td>
                  </tr>
                ))}
                {!data?.recent?.length && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                      No events yet — open the public site to collect visits.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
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
    <div className="rounded-lg bg-white p-6 shadow-md">
      <h2 className="mb-4 text-lg font-bold text-gray-900">{title}</h2>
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
  if (!rows.length) return <p className="text-sm text-gray-500">{empty}</p>;
  return (
    <ul className="space-y-2">
      {rows.map(([label, count]) => (
        <li key={label} className="flex justify-between gap-4 text-sm">
          <span className="truncate text-gray-800">{label}</span>
          <span className="shrink-0 font-semibold text-gray-900">{count}</span>
        </li>
      ))}
    </ul>
  );
}
