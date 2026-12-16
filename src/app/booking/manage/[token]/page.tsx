'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import PageHero from '@/components/PageHero';
import BookingScheduler from '@/components/BookingScheduler';
import Button from '@/components/ui/Button';
import { bookingApi, type Booking } from '@/api';
import { getErrorMessage } from '@/api/client';

export default function ManageBookingPage() {
  const params = useParams();
  const token = String(params?.token || '');

  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<'view' | 'reschedule'>('view');
  const [cancelling, setCancelling] = useState(false);
  const [cancelled, setCancelled] = useState(false);

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const res = await bookingApi.getByManageToken(token);
      setBooking(res.data?.booking || null);
      if (res.data?.booking?.status === 'cancelled') {
        setCancelled(true);
      }
    } catch (err) {
      setError(getErrorMessage(err));
      setBooking(null);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCancel = async () => {
    if (!token || !booking) return;
    if (!window.confirm('Cancel this meeting?')) return;
    setCancelling(true);
    setError(null);
    try {
      await bookingApi.cancelByManageToken(token);
      setCancelled(true);
      setBooking({ ...booking, status: 'cancelled' });
      setMode('view');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setCancelling(false);
    }
  };

  const formatWhen = (b: Booking) => {
    try {
      return new Date(b.startAt).toLocaleString(undefined, {
        timeZone: b.timezone,
        dateStyle: 'full',
        timeStyle: 'short',
      });
    } catch {
      return b.startAt;
    }
  };

  return (
    <>
      <PageHero
        title={mode === 'reschedule' ? 'Reschedule Meeting' : 'Manage Meeting'}
        description={
          mode === 'reschedule'
            ? 'Pick a new date and time for your consultation.'
            : 'View, cancel, or reschedule your booked consultation.'
        }
        badge="Booking"
        topic="frontend"
      />

      <section className="w-full border-b border-pb-border bg-pb-bg py-16 sm:py-20 lg:py-24">
        <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {loading && (
            <p className="text-center text-pb-muted">Loading your booking…</p>
          )}

          {!loading && error && !booking && (
            <div className="rounded-sm border border-pb-border bg-pb-secondary p-8 text-center">
              <p className="text-pb-muted">{error}</p>
              <Link
                href="/booking"
                className="mt-6 inline-block font-medium text-pb-accent hover:text-[#6849e8]"
              >
                Book a new meeting
              </Link>
            </div>
          )}

          {!loading && booking && mode === 'view' && (
            <div className="rounded-sm border border-pb-border bg-pb-secondary p-6 sm:p-10">
              <h2 className="font-display text-2xl text-pb-text">
                {cancelled ? 'Meeting cancelled' : 'Your meeting details'}
              </h2>
              <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-pb-muted">Name</dt>
                  <dd className="mt-1 text-pb-text">{booking.name}</dd>
                </div>
                <div>
                  <dt className="text-pb-muted">Email</dt>
                  <dd className="mt-1 text-pb-text">{booking.email}</dd>
                </div>
                <div>
                  <dt className="text-pb-muted">Type</dt>
                  <dd className="mt-1 text-pb-text">{booking.meetingTypeTitle}</dd>
                </div>
                <div>
                  <dt className="text-pb-muted">When</dt>
                  <dd className="mt-1 text-pb-text">{formatWhen(booking)}</dd>
                </div>
                <div>
                  <dt className="text-pb-muted">Timezone</dt>
                  <dd className="mt-1 text-pb-text">{booking.timezone}</dd>
                </div>
                <div>
                  <dt className="text-pb-muted">Status</dt>
                  <dd className="mt-1 capitalize text-pb-text">{booking.status}</dd>
                </div>
                {booking.meetingLink && booking.status === 'confirmed' && (
                  <div className="sm:col-span-2">
                    <dt className="text-pb-muted">Join link</dt>
                    <dd className="mt-1">
                      <a
                        href={booking.meetingLink}
                        target="_blank"
                        rel="noreferrer"
                        className="break-all text-pb-accent hover:text-[#6849e8]"
                      >
                        {booking.meetingLink}
                      </a>
                    </dd>
                  </div>
                )}
              </dl>

              {booking.status === 'pending' && !cancelled && (
                <p className="mt-4 text-sm text-pb-muted">
                  Waiting for confirmation. You will get an email once it is approved.
                </p>
              )}

              {error && (
                <p className="mt-4 text-sm text-red-400" role="alert">
                  {error}
                </p>
              )}

              <div className="mt-8 flex flex-wrap gap-3">
                {!cancelled && (
                  <>
                    <Button type="button" onClick={() => setMode('reschedule')}>
                      Reschedule
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={cancelling}
                      onClick={handleCancel}
                    >
                      {cancelling ? 'Cancelling…' : 'Cancel meeting'}
                    </Button>
                  </>
                )}
                {cancelled && (
                  <Link
                    href="/booking"
                    className="inline-flex items-center justify-center rounded-full bg-pb-accent px-6 py-2.5 text-sm text-white hover:bg-[#6849e8]"
                  >
                    Book a new meeting
                  </Link>
                )}
              </div>
            </div>
          )}

          {!loading && booking && !cancelled && mode === 'reschedule' && (
            <div className="space-y-6">
              <button
                type="button"
                onClick={() => setMode('view')}
                className="text-sm text-pb-muted hover:text-pb-text"
              >
                ← Back to meeting details
              </button>
              <BookingScheduler
                manageToken={token}
                lockedName={booking.name}
                lockedEmail={booking.email}
                initialMeetingTypeId={booking.meetingTypeId}
                onRescheduleSuccess={load}
              />
            </div>
          )}
        </div>
      </section>
    </>
  );
}
