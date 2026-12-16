'use client';

import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import AdminPageLayout from '@/components/admin/AdminPageLayout';
import { useAuth, useToast, useRefetchOnWindowFocus } from '@/hooks';
import { ConfirmModal } from '@/components/ui';
import {
  bookingApi,
  type Booking,
  type BookingSettings,
  type DayHours,
  type GoogleCalendarListItem,
} from '@/api';
import { getErrorMessage } from '@/api/client';

const WEEK_ORDER = [
  ['mon', 'Monday'],
  ['tue', 'Tuesday'],
  ['wed', 'Wednesday'],
  ['thu', 'Thursday'],
  ['fri', 'Friday'],
  ['sat', 'Saturday'],
  ['sun', 'Sunday'],
] as const;

const TIMEZONES = [
  'Asia/Karachi',
  'Asia/Dubai',
  'Asia/Kolkata',
  'Asia/Singapore',
  'Europe/London',
  'Europe/Berlin',
  'America/New_York',
  'America/Chicago',
  'America/Los_Angeles',
  'UTC',
] as const;

export default function BookingsAdminPage() {
  const { token } = useAuth();
  const toast = useToast();
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<'meetings' | 'settings'>('meetings');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [settings, setSettings] = useState<BookingSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<{
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  } | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [calendars, setCalendars] = useState<GoogleCalendarListItem[]>([]);
  const [clientSecretDraft, setClientSecretDraft] = useState('');

  const limit = 10;

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'settings') setTab('settings');
    const google = searchParams.get('google');
    if (google === 'connected') {
      toast.success('Google Calendar connected.');
      setTab('settings');
    } else if (google === 'error' || google === 'invalid_state') {
      toast.error('Google Calendar connection failed. Try again.');
      setTab('settings');
    }
  }, [searchParams, toast]);

  const fetchBookings = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const response = await bookingApi.getAll(
        { page, limit, search: search || undefined, sortBy: '-createdAt' },
        token
      );
      setBookings(response.data?.bookings || []);
      setPagination(response.pagination || null);
    } catch (err) {
      toast.error(getErrorMessage(err));
      setBookings([]);
    } finally {
      setLoading(false);
    }
  }, [token, page, search, toast]);

  const fetchSettings = useCallback(async () => {
    if (!token) return;
    try {
      const response = await bookingApi.getAdminSettings(token);
      const s = response.data?.settings || null;
      setSettings(s);
      setClientSecretDraft('');
      if (s?.google?.connected) {
        try {
          const calRes = await bookingApi.getGoogleCalendars(token);
          setCalendars(calRes.data?.calendars || []);
        } catch {
          setCalendars([]);
        }
      } else {
        setCalendars([]);
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }, [token, toast]);

  useEffect(() => {
    if (tab === 'meetings') fetchBookings();
    else fetchSettings();
  }, [tab, fetchBookings, fetchSettings]);

  useRefetchOnWindowFocus(() => {
    if (tab === 'meetings') fetchBookings();
    else fetchSettings();
  });

  const handleConfirmBooking = async (b: Booking) => {
    if (!token) return;
    setConfirmingId(b._id);
    try {
      await bookingApi.confirm(b._id, token);
      toast.success('Confirmed — email sent to guest.');
      fetchBookings();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setConfirmingId(null);
    }
  };

  const handleCancelConfirm = async () => {
    if (!token || !cancelTarget) return;
    setCancelling(true);
    try {
      await bookingApi.cancel(cancelTarget._id, token);
      toast.success('Meeting cancelled.');
      setCancelTarget(null);
      fetchBookings();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setCancelling(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !settings) return;
    setSaving(true);
    try {
      const payload = {
        ...settings,
        google: {
          ...(settings.google || {}),
          clientId: settings.google?.clientId || '',
          clientSecret: clientSecretDraft || undefined,
        },
      };
      const res = await bookingApi.updateAdminSettings(payload as BookingSettings, token);
      setSettings(res.data?.settings || settings);
      setClientSecretDraft('');
      toast.success('Meeting settings saved.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const updateWeekDay = (key: string, patch: Partial<DayHours>) => {
    if (!settings) return;
    setSettings({
      ...settings,
      week: {
        ...settings.week,
        [key]: { ...settings.week[key], ...patch },
      },
    });
  };

  const updateGoogle = (patch: Record<string, unknown>) => {
    if (!settings) return;
    setSettings({
      ...settings,
      google: {
        ...(settings.google as BookingSettings['google']),
        ...patch,
      } as BookingSettings['google'],
    });
  };

  const handleConnectGoogle = async () => {
    if (!token) return;
    setGoogleBusy(true);
    try {
      if (clientSecretDraft || (settings?.google?.clientId && !settings.google.hasClientSecret)) {
        await bookingApi.updateAdminSettings(
          {
            google: {
              clientId: settings?.google?.clientId || '',
              clientSecret: clientSecretDraft || undefined,
            },
          } as BookingSettings,
          token
        );
      }
      const res = await bookingApi.getGoogleAuthUrl(token);
      if (res.data?.url) {
        window.location.href = res.data.url;
        return;
      }
      toast.error('Could not get Google login URL.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setGoogleBusy(false);
    }
  };

  const handleDisconnectGoogle = async () => {
    if (!token) return;
    if (!window.confirm('Disconnect Google Calendar?')) return;
    setGoogleBusy(true);
    try {
      const res = await bookingApi.disconnectGoogle(token);
      setSettings(res.data?.settings || null);
      setCalendars([]);
      toast.success('Google Calendar disconnected.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setGoogleBusy(false);
    }
  };

  const formatWhen = (b: Booking) => {
    try {
      return new Date(b.startAt).toLocaleString(undefined, {
        timeZone: b.timezone,
        dateStyle: 'medium',
        timeStyle: 'short',
      });
    } catch {
      return b.startAt;
    }
  };

  const g = settings?.google;

  return (
    <AdminPageLayout>
      <div className="admin-page-head">
        <div>
          <h1 className="admin-title">Meetings</h1>
          <p className="admin-lede">
            Manage bookings and calendar availability
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            type="button"
            className={`admin-btn${tab === 'meetings' ? ' admin-btn--primary' : ''}`}
            onClick={() => setTab('meetings')}
          >
            Bookings
          </button>
          <button
            type="button"
            className={`admin-btn${tab === 'settings' ? ' admin-btn--primary' : ''}`}
            onClick={() => setTab('settings')}
          >
            Settings
          </button>
        </div>
      </div>

      {tab === 'meetings' && (
        <>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 'var(--space-sm)',
              marginBottom: '1rem',
            }}
          >
            <input
              type="search"
              placeholder="Search name, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && setPage(1)}
              className="admin-input"
              style={{ minWidth: '12.5rem' }}
            />
            <button
              type="button"
              onClick={() => setPage(1)}
              className="admin-btn admin-btn--primary"
            >
              Search
            </button>
          </div>

          {loading ? (
            <div className="admin-loading">
              <div
                className="admin-spinner"
                role="status"
                aria-label="Loading"
              />
            </div>
          ) : bookings.length === 0 ? (
            <div className="admin-panel admin-empty">No bookings found.</div>
          ) : (
            <div className="admin-panel">
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>When</th>
                      <th>Type</th>
                      <th>Status</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((b) => (
                      <tr key={b._id}>
                        <td>{b.name}</td>
                        <td>
                          <a href={`mailto:${b.email}`}>{b.email}</a>
                        </td>
                        <td>{formatWhen(b)}</td>
                        <td>{b.meetingTypeTitle}</td>
                        <td className="capitalize">{b.status}</td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                            {b.status === 'pending' && (
                              <button
                                type="button"
                                className="admin-btn admin-btn--primary"
                                disabled={confirmingId === b._id}
                                onClick={() => handleConfirmBooking(b)}
                              >
                                {confirmingId === b._id ? 'Confirming…' : 'Confirm'}
                              </button>
                            )}
                            {(b.status === 'pending' || b.status === 'confirmed') && (
                              <button
                                type="button"
                                className="admin-btn"
                                onClick={() => setCancelTarget(b)}
                              >
                                Cancel
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {pagination && pagination.totalPages > 1 && (
                <div
                  style={{
                    display: 'flex',
                    gap: '0.5rem',
                    marginTop: '1rem',
                    alignItems: 'center',
                  }}
                >
                  <button
                    type="button"
                    className="admin-btn"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Prev
                  </button>
                  <span>
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <button
                    type="button"
                    className="admin-btn"
                    disabled={page >= pagination.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {tab === 'settings' && !settings && (
        <div className="admin-loading">
          <div className="admin-spinner" role="status" aria-label="Loading" />
        </div>
      )}

      {tab === 'settings' && settings && (
        <form onSubmit={handleSaveSettings} className="admin-panel">
          <div
            style={{
              display: 'grid',
              gap: '1rem',
              maxWidth: '42rem',
            }}
          >
            <fieldset
              style={{
                border: '1px solid var(--color-rule, #333)',
                borderRadius: 8,
                padding: '1rem',
                margin: 0,
              }}
            >
              <legend style={{ padding: '0 0.35rem', fontWeight: 600 }}>
                Google Calendar
              </legend>
              <p className="admin-lede" style={{ marginTop: 0 }}>
                Connect the Google account whose calendar should receive
                bookings. Create an OAuth client in Google Cloud Console
                (Web application) and paste the credentials below.
              </p>
              <div style={{ display: 'grid', gap: '0.75rem' }}>
                <label>
                  Google Client ID
                  <input
                    className="admin-input"
                    value={g?.clientId || ''}
                    onChange={(e) => updateGoogle({ clientId: e.target.value })}
                    placeholder="xxxxx.apps.googleusercontent.com"
                    autoComplete="off"
                  />
                </label>
                <label>
                  Google Client Secret{' '}
                  {g?.hasClientSecret ? '(saved — leave blank to keep)' : ''}
                  <input
                    className="admin-input"
                    type="password"
                    value={clientSecretDraft}
                    onChange={(e) => setClientSecretDraft(e.target.value)}
                    placeholder={g?.hasClientSecret ? '••••••••' : 'GOCSPX-…'}
                    autoComplete="new-password"
                  />
                </label>

                {g?.connected ? (
                  <>
                    <p style={{ margin: 0 }}>
                      Connected as <strong>{g.email || 'Google account'}</strong>
                    </p>
                    <label>
                      Calendar
                      <select
                        className="admin-input"
                        value={g.calendarId || 'primary'}
                        onChange={(e) => {
                          const cal = calendars.find((c) => c.id === e.target.value);
                          updateGoogle({
                            calendarId: e.target.value,
                            calendarName: cal?.summary || '',
                          });
                        }}
                      >
                        {calendars.length === 0 && (
                          <option value={g.calendarId || 'primary'}>
                            {g.calendarName || g.calendarId || 'primary'}
                          </option>
                        )}
                        {calendars.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.summary}
                            {c.primary ? ' (primary)' : ''}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={g.syncEnabled !== false}
                        onChange={(e) =>
                          updateGoogle({ syncEnabled: e.target.checked })
                        }
                      />
                      Sync bookings to this Google Calendar
                    </label>
                    <label
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={g.createMeetLinks !== false}
                        onChange={(e) =>
                          updateGoogle({ createMeetLinks: e.target.checked })
                        }
                      />
                      Auto-create Google Meet link for each booking
                    </label>
                    <label
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={g.blockBusySlots !== false}
                        onChange={(e) =>
                          updateGoogle({ blockBusySlots: e.target.checked })
                        }
                      />
                      Hide time slots that are busy on Google Calendar
                    </label>
                    <button
                      type="button"
                      className="admin-btn"
                      disabled={googleBusy}
                      onClick={handleDisconnectGoogle}
                      style={{ justifySelf: 'start' }}
                    >
                      {googleBusy ? 'Working…' : 'Disconnect Google'}
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="admin-btn admin-btn--primary"
                    disabled={
                      googleBusy ||
                      !(g?.clientId || g?.hasClientId) ||
                      (!clientSecretDraft && !g?.hasClientSecret)
                    }
                    onClick={handleConnectGoogle}
                    style={{ justifySelf: 'start' }}
                  >
                    {googleBusy ? 'Opening Google…' : 'Connect Google Account'}
                  </button>
                )}
              </div>
            </fieldset>

            <fieldset
              style={{
                border: '1px solid var(--color-rule, #333)',
                borderRadius: 8,
                padding: '1rem',
                margin: 0,
              }}
            >
              <legend style={{ padding: '0 0.35rem', fontWeight: 600 }}>
                Calendar availability
              </legend>
              <p className="admin-lede" style={{ marginTop: 0 }}>
                These control the public booking calendar: which timezone times
                use, and how many days ahead guests can pick.
              </p>
              <div style={{ display: 'grid', gap: '0.75rem' }}>
                <label>
                  Timezone (calendar times)
                  <select
                    className="admin-input"
                    value={settings.timezone}
                    onChange={(e) =>
                      setSettings({ ...settings, timezone: e.target.value })
                    }
                  >
                    {!TIMEZONES.includes(
                      settings.timezone as (typeof TIMEZONES)[number]
                    ) && (
                      <option value={settings.timezone}>{settings.timezone}</option>
                    )}
                    {TIMEZONES.map((tz) => (
                      <option key={tz} value={tz}>
                        {tz.replace(/_/g, ' ')}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Open for booking (days ahead)
                  <input
                    className="admin-input"
                    type="number"
                    min={1}
                    max={90}
                    value={settings.daysAhead}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        daysAhead: Number(e.target.value),
                      })
                    }
                  />
                  <span className="admin-lede" style={{ display: 'block', marginTop: 4 }}>
                    Guests can book from today through this many days ahead (e.g. 14
                    = next 2 weeks).
                  </span>
                </label>
                <label>
                  Buffer between meetings (minutes)
                  <input
                    className="admin-input"
                    type="number"
                    min={0}
                    max={60}
                    value={settings.bufferMinutes}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        bufferMinutes: Number(e.target.value),
                      })
                    }
                  />
                </label>
              </div>
            </fieldset>
            <label>
              Fallback meeting link (used if Google Meet auto-create is Off)
              <input
                className="admin-input"
                value={settings.meetingLink || ''}
                onChange={(e) =>
                  setSettings({ ...settings, meetingLink: e.target.value })
                }
                placeholder="https://meet.google.com/… or Zoom link"
              />
            </label>
            <label>
              Location note
              <input
                className="admin-input"
                value={settings.locationNote || ''}
                onChange={(e) =>
                  setSettings({ ...settings, locationNote: e.target.value })
                }
              />
            </label>

            <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
              <legend style={{ marginBottom: '0.5rem', fontWeight: 600 }}>
                Weekly hours
              </legend>
              <div style={{ display: 'grid', gap: '0.5rem' }}>
                {WEEK_ORDER.map(([key, label]) => {
                  const day = settings.week[key] || {
                    enabled: false,
                    start: '09:00',
                    end: '17:00',
                  };
                  return (
                    <div
                      key={key}
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '0.5rem',
                        alignItems: 'center',
                      }}
                    >
                      <label
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          minWidth: '7rem',
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={day.enabled}
                          onChange={(e) =>
                            updateWeekDay(key, { enabled: e.target.checked })
                          }
                        />
                        {label}
                      </label>
                      <input
                        className="admin-input"
                        type="time"
                        disabled={!day.enabled}
                        value={day.start}
                        onChange={(e) =>
                          updateWeekDay(key, { start: e.target.value })
                        }
                        style={{ width: 'auto' }}
                      />
                      <span>–</span>
                      <input
                        className="admin-input"
                        type="time"
                        disabled={!day.enabled}
                        value={day.end}
                        onChange={(e) =>
                          updateWeekDay(key, { end: e.target.value })
                        }
                        style={{ width: 'auto' }}
                      />
                    </div>
                  );
                })}
              </div>
            </fieldset>

            <button
              type="submit"
              className="admin-btn admin-btn--primary"
              disabled={saving}
              style={{ justifySelf: 'start' }}
            >
              {saving ? 'Saving…' : 'Save settings'}
            </button>
          </div>
        </form>
      )}

      <ConfirmModal
        open={!!cancelTarget}
        title="Cancel meeting?"
        message={
          cancelTarget
            ? `Cancel the meeting with ${cancelTarget.name} on ${formatWhen(cancelTarget)}?`
            : ''
        }
        confirmLabel="Cancel meeting"
        cancelLabel="Keep meeting"
        variant="warning"
        loading={cancelling}
        onConfirm={handleCancelConfirm}
        onCancel={() => !cancelling && setCancelTarget(null)}
      />
    </AdminPageLayout>
  );
}
