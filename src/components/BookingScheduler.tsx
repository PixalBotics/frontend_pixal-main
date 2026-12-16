'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Button from '@/components/ui/Button';
import {
  bookingApi,
  type BookingSettings,
  type BookingSlot,
  type MeetingType,
} from '@/api';
import { ApiError, getErrorMessage } from '@/api/client';

function zonedDateKey(d: Date, timeZone: string) {
  // shortcut: en-CA yields YYYY-MM-DD in most engines; switch to formatToParts if needed
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(d);
}

function addDaysToDateKey(dateKey: string, days: number) {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
}

function startOfMonthFromKey(dateKey: string) {
  return `${dateKey.slice(0, 8)}01`;
}

function addMonthsToKey(dateKey: string, n: number) {
  const [y, m] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1 + n, 1));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-01`;
}

function daysInMonthKey(monthKey: string) {
  const [y, m] = monthKey.split('-').map(Number);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

function weekdayMon0FromKey(dateKey: string) {
  const [y, m, d] = dateKey.split('-').map(Number);
  // Date.UTC day: 0=Sun … convert to Mon=0
  return (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7;
}

function daysInMonthViewKeys(monthKey: string) {
  const startPad = weekdayMon0FromKey(monthKey);
  const totalDays = daysInMonthKey(monthKey);
  const cells: Array<string | null> = [];
  for (let i = 0; i < startPad; i += 1) cells.push(null);
  for (let day = 1; day <= totalDays; day += 1) {
    cells.push(`${monthKey.slice(0, 8)}${String(day).padStart(2, '0')}`);
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

function monthLabelFromKey(monthKey: string, timeZone: string) {
  const [y, m] = monthKey.split('-').map(Number);
  // midday UTC avoids DST edge issues for month name display
  const d = new Date(Date.UTC(y, m - 1, 15, 12, 0, 0));
  return new Intl.DateTimeFormat(undefined, {
    timeZone,
    month: 'long',
    year: 'numeric',
  }).format(d);
}

type Props = {
  /** When set, confirming a slot reschedules this booking instead of creating a new one */
  manageToken?: string;
  lockedName?: string;
  lockedEmail?: string;
  initialMeetingTypeId?: string;
  onRescheduleSuccess?: () => void;
};

export default function BookingScheduler({
  manageToken,
  lockedName,
  lockedEmail,
  initialMeetingTypeId,
  onRescheduleSuccess,
}: Props = {}) {
  const [settings, setSettings] = useState<BookingSettings | null>(null);
  const [meetingTypeId, setMeetingTypeId] = useState<string>(initialMeetingTypeId || '');
  const [viewMonthKey, setViewMonthKey] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [slots, setSlots] = useState<BookingSlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<BookingSlot | null>(null);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [name, setName] = useState(lockedName || '');
  const [email, setEmail] = useState(lockedEmail || '');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');

  const tz = settings?.timezone || 'UTC';

  const todayKey = useMemo(
    () => zonedDateKey(new Date(), tz),
    [tz]
  );

  const maxDateKey = useMemo(() => {
    if (!settings) return todayKey;
    return addDaysToDateKey(todayKey, settings.daysAhead || 14);
  }, [settings, todayKey]);

  useEffect(() => {
    setViewMonthKey(startOfMonthFromKey(todayKey));
  }, [todayKey]);

  useEffect(() => {
    if (lockedName) setName(lockedName);
    if (lockedEmail) setEmail(lockedEmail);
  }, [lockedName, lockedEmail]);

  const meetingType: MeetingType | undefined = useMemo(() => {
    if (!settings?.meetingTypes?.length) return undefined;
    return (
      settings.meetingTypes.find((t) => t.id === meetingTypeId) ||
      settings.meetingTypes[0]
    );
  }, [settings, meetingTypeId]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await bookingApi.getSettings();
        if (cancelled) return;
        const s = res.data?.settings;
        if (s) {
          setSettings(s);
          setMeetingTypeId(
            initialMeetingTypeId || s.meetingTypes?.[0]?.id || ''
          );
        }
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [initialMeetingTypeId]);

  const loadSlots = useCallback(async (date: string, typeId: string) => {
    setSlotsLoading(true);
    setError(null);
    setSlots([]);
    setSelectedSlot(null);
    try {
      const res = await bookingApi.getSlots(date, typeId || undefined);
      setSlots(res.data?.slots || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSlotsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedDate && meetingType) {
      loadSlots(selectedDate, meetingType.id);
    }
  }, [selectedDate, meetingType, loadSlots]);

  const monthLabel = viewMonthKey
    ? monthLabelFromKey(viewMonthKey, tz)
    : '';

  const cells = useMemo(
    () => (viewMonthKey ? daysInMonthViewKeys(viewMonthKey) : []),
    [viewMonthKey]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot || !meetingType) return;
    setSubmitting(true);
    setError(null);
    try {
      if (manageToken) {
        await bookingApi.rescheduleByManageToken(manageToken, {
          startAt: selectedSlot.startAt,
          meetingTypeId: meetingType.id,
        });
        setSuccess(true);
        onRescheduleSuccess?.();
      } else {
        await bookingApi.create({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim() || undefined,
          notes: notes.trim() || undefined,
          meetingTypeId: meetingType.id,
          startAt: selectedSlot.startAt,
        });
        setSuccess(true);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="rounded-sm border border-pb-border bg-pb-secondary p-8 text-center sm:p-12">
        <h2 className="font-display text-2xl text-pb-text sm:text-3xl">
          {manageToken ? 'Meeting rescheduled' : 'Meeting booked'}
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm text-pb-muted sm:text-base">
          {manageToken
            ? 'Your meeting time was updated. A confirmation email with the new details is on the way.'
            : `You're all set. A confirmation email is on the way with the meeting details${
                meetingType ? ` for your ${meetingType.title.toLowerCase()}` : ''
              }.`}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {!manageToken && (
            <Button
              type="button"
              onClick={() => {
                setSuccess(false);
                setSelectedDate(null);
                setSelectedSlot(null);
                setName('');
                setEmail('');
                setPhone('');
                setNotes('');
              }}
            >
              Book another
            </Button>
          )}
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-full border border-white/25 px-6 py-2.5 text-sm text-pb-text hover:border-white/50 hover:bg-white/5 sm:text-base"
          >
            Back home
          </Link>
        </div>
      </div>
    );
  }

  if (!viewMonthKey) {
    return (
      <div className="rounded-sm border border-pb-border bg-pb-secondary p-8 text-center text-pb-muted">
        Loading calendar…
      </div>
    );
  }

  const formLocked = Boolean(manageToken);

  return (
    <div className="overflow-hidden rounded-sm border border-pb-border bg-pb-secondary">
      {settings?.meetingTypes && settings.meetingTypes.length > 1 && (
        <div className="flex flex-wrap gap-2 border-b border-pb-border p-4 sm:p-5">
          {settings.meetingTypes.map((t) => {
            const active = meetingType?.id === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setMeetingTypeId(t.id);
                  setSelectedSlot(null);
                }}
                className={`rounded-full px-4 py-2 text-sm transition-colors ${
                  active
                    ? 'bg-pb-accent text-white'
                    : 'border border-pb-border text-pb-muted hover:border-pb-accent/40 hover:text-pb-text'
                }`}
              >
                {t.title}
                <span className="ml-1 opacity-70">({t.durationMinutes}m)</span>
              </button>
            );
          })}
        </div>
      )}

      <div
        className={`grid gap-0 ${
          formLocked
            ? 'lg:grid-cols-[1fr_1fr]'
            : 'lg:grid-cols-[1fr_1fr_1.1fr]'
        }`}
      >
        {/* Calendar */}
        <div className="border-b border-pb-border p-4 sm:p-6 lg:border-b-0 lg:border-r">
          <div className="mb-4 flex items-center justify-between gap-2">
            <button
              type="button"
              aria-label="Previous month"
              className="rounded-lg px-2 py-1 text-pb-muted hover:bg-white/5 hover:text-pb-text"
              onClick={() =>
                setViewMonthKey((k) => (k ? addMonthsToKey(k, -1) : k))
              }
            >
              ‹
            </button>
            <h3 className="font-display text-lg text-pb-text">{monthLabel}</h3>
            <button
              type="button"
              aria-label="Next month"
              className="rounded-lg px-2 py-1 text-pb-muted hover:bg-white/5 hover:text-pb-text"
              onClick={() =>
                setViewMonthKey((k) => (k ? addMonthsToKey(k, 1) : k))
              }
            >
              ›
            </button>
          </div>
          <div className="mb-2 grid grid-cols-7 gap-1 text-center text-xs uppercase tracking-wide text-pb-muted">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {cells.map((key, i) => {
              if (!key) return <span key={`e-${i}`} className="aspect-square" />;
              const disabled = key < todayKey || key > maxDateKey;
              const selected = key === selectedDate;
              const dayNum = Number(key.slice(8, 10));
              return (
                <button
                  key={key}
                  type="button"
                  disabled={disabled}
                  onClick={() => setSelectedDate(key)}
                  className={`aspect-square rounded-lg text-sm transition-colors ${
                    selected
                      ? 'bg-pb-accent text-white'
                      : disabled
                        ? 'cursor-not-allowed text-pb-muted/40'
                        : 'text-pb-text hover:bg-pb-accent/20'
                  }`}
                >
                  {dayNum}
                </button>
              );
            })}
          </div>
          {settings?.timezone && (
            <p className="mt-4 text-xs text-pb-muted">
              Times in {settings.timezone.replace(/_/g, ' ')}
            </p>
          )}
        </div>

        {/* Slots */}
        <div
          className={`border-b border-pb-border p-4 sm:p-6 lg:border-b-0 ${
            formLocked ? '' : 'lg:border-r'
          }`}
        >
          <h3 className="font-display text-lg text-pb-text">
            {selectedDate ? 'Available times' : 'Pick a date'}
          </h3>
          {meetingType?.description && (
            <p className="mt-1 text-sm text-pb-muted">{meetingType.description}</p>
          )}
          <div className="mt-4 max-h-80 space-y-2 overflow-y-auto pr-1">
            {!selectedDate && (
              <p className="text-sm text-pb-muted">
                Select a day on the calendar to see open slots.
              </p>
            )}
            {selectedDate && slotsLoading && (
              <p className="text-sm text-pb-muted">Loading times…</p>
            )}
            {selectedDate && !slotsLoading && slots.length === 0 && (
              <p className="text-sm text-pb-muted">
                No open slots this day. Try another date.
              </p>
            )}
            {slots.map((slot) => {
              const active = selectedSlot?.startAt === slot.startAt;
              return (
                <button
                  key={slot.startAt}
                  type="button"
                  onClick={() => setSelectedSlot(slot)}
                  className={`flex w-full items-center justify-between rounded-lg border px-4 py-2.5 text-left text-sm transition-colors ${
                    active
                      ? 'border-pb-accent bg-pb-accent/15 text-pb-text'
                      : 'border-pb-border text-pb-muted hover:border-pb-accent/40 hover:text-pb-text'
                  }`}
                >
                  <span>{slot.label}</span>
                  <span className="text-xs opacity-70">
                    {meetingType?.durationMinutes ?? 30} min
                  </span>
                </button>
              );
            })}
          </div>

          {formLocked && (
            <form onSubmit={handleSubmit} className="mt-4">
              {error && (
                <p className="mb-3 text-sm text-red-400" role="alert">
                  {error}
                </p>
              )}
              <Button
                type="submit"
                disabled={!selectedSlot || submitting}
                className="w-full"
              >
                {submitting ? 'Saving…' : 'Confirm new time'}
              </Button>
            </form>
          )}
        </div>

        {/* Details form */}
        {!formLocked && (
          <div className="p-4 sm:p-6">
            <h3 className="font-display text-lg text-pb-text">Your details</h3>
            <p className="mt-1 text-sm text-pb-muted">
              {selectedSlot
                ? `Booking for ${selectedDate} at ${selectedSlot.label}`
                : 'Choose a time, then fill in your details.'}
            </p>
            <form onSubmit={handleSubmit} className="mt-4 space-y-3">
              <label className="block text-sm text-pb-muted">
                Name
                <input
                  required
                  minLength={2}
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-pb-border bg-pb-bg px-3 py-2 text-pb-text outline-none focus:border-pb-accent"
                  autoComplete="name"
                />
              </label>
              <label className="block text-sm text-pb-muted">
                Email
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-pb-border bg-pb-bg px-3 py-2 text-pb-text outline-none focus:border-pb-accent"
                  autoComplete="email"
                />
              </label>
              <label className="block text-sm text-pb-muted">
                Phone <span className="opacity-60">(optional)</span>
                <input
                  value={phone}
                  maxLength={20}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-pb-border bg-pb-bg px-3 py-2 text-pb-text outline-none focus:border-pb-accent"
                  autoComplete="tel"
                />
              </label>
              <label className="block text-sm text-pb-muted">
                Notes <span className="opacity-60">(optional)</span>
                <textarea
                  value={notes}
                  maxLength={1000}
                  rows={3}
                  onChange={(e) => setNotes(e.target.value)}
                  className="mt-1 w-full resize-y rounded-lg border border-pb-border bg-pb-bg px-3 py-2 text-pb-text outline-none focus:border-pb-accent"
                />
              </label>
              {error && (
                <p className="text-sm text-red-400" role="alert">
                  {error}
                </p>
              )}
              <Button
                type="submit"
                disabled={!selectedSlot || submitting}
                className="w-full"
              >
                {submitting ? 'Booking…' : 'Confirm meeting'}
              </Button>
            </form>
            {settings?.locationNote && (
              <p className="mt-4 text-xs text-pb-muted">{settings.locationNote}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
