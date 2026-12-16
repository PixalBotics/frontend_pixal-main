'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { API_BASE_URL } from '@/api/config';

function sessionId(): string {
  try {
    const key = 'px_sid';
    let id = sessionStorage.getItem(key);
    if (!id) {
      id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      sessionStorage.setItem(key, id);
    }
    return id;
  } catch {
    return `ephemeral-${Date.now()}`;
  }
}

function postJson(path: string, payload: Record<string, unknown>) {
  const url = `${API_BASE_URL.replace(/\/$/, '')}${path}`;
  const body = JSON.stringify(payload);
  if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
    const blob = new Blob([body], { type: 'application/json' });
    if (navigator.sendBeacon(url, blob)) return;
  }
  fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    keepalive: true,
    credentials: 'omit',
  }).catch(() => {});
}

function send(payload: Record<string, unknown>) {
  postJson('/api/analytics/collect', payload);
}

/**
 * Cookieless visitor beacon + rrweb session replay (self-hosted).
 * Admin routes skipped. Inputs masked. Event batch capped client-side.
 */
export default function VisitorBeacon() {
  const pathname = usePathname();
  const started = useRef(Date.now());
  const lastPath = useRef<string | null>(null);
  const buffer = useRef<unknown[]>([]);
  const sentCount = useRef(0);
  const stopReplay = useRef<(() => void) | null>(null);
  const capped = useRef(false);

  useEffect(() => {
    if (!pathname || pathname.startsWith('/admin')) return;

    const sid = sessionId();
    const meta = () => ({
      sessionId: sid,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      language: navigator.language,
    });

    if (lastPath.current && lastPath.current !== pathname) {
      send({
        type: 'unload',
        path: lastPath.current,
        durationMs: Date.now() - started.current,
        referrer: document.referrer || '',
        ...meta(),
      });
    }

    started.current = Date.now();
    lastPath.current = pathname;

    send({
      type: 'pageview',
      path: pathname,
      referrer: document.referrer || '',
      ...meta(),
    });

    const flushReplay = () => {
      if (capped.current || !buffer.current.length) return;
      const events = buffer.current.splice(0, 150);
      sentCount.current += events.length;
      if (sentCount.current >= 4000) capped.current = true;
      postJson('/api/analytics/replay', {
        sessionId: sid,
        path: lastPath.current || pathname,
        events,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      });
    };

    let recordStarted = false;
    import('rrweb')
      .then(({ record }) => {
        if (recordStarted || pathname.startsWith('/admin')) return;
        recordStarted = true;
        stopReplay.current = record({
          emit(event) {
            if (capped.current) return;
            buffer.current.push(event);
            if (buffer.current.length >= 40) flushReplay();
          },
          maskAllInputs: true,
          maskInputOptions: { password: true },
          slimDOMOptions: true,
          sampling: {
            mousemove: 200,
            mouseInteraction: true,
            scroll: 150,
            input: 'last',
          },
        }) as (() => void) | undefined;
      })
      .catch(() => {});

    const flushTimer = window.setInterval(flushReplay, 8000);

    const onClick = (e: MouseEvent) => {
      const el = e.target as HTMLElement | null;
      if (!el) return;
      const tag = el.closest('a,button,[data-track]') as HTMLElement | null;
      if (!tag) return;
      const label =
        tag.getAttribute('data-track') ||
        tag.getAttribute('aria-label') ||
        (tag.textContent || '').trim().slice(0, 80) ||
        tag.tagName;
      send({
        type: 'click',
        path: pathname,
        clickTarget: `${tag.tagName}:${label}`.slice(0, 200),
        ...meta(),
      });
    };

    const onHide = () => {
      if (document.visibilityState !== 'hidden' || !lastPath.current) return;
      flushReplay();
      send({
        type: 'unload',
        path: lastPath.current,
        durationMs: Date.now() - started.current,
        ...meta(),
      });
    };

    document.addEventListener('click', onClick, { capture: true, passive: true });
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', flushReplay);

    return () => {
      window.clearInterval(flushTimer);
      flushReplay();
      stopReplay.current?.();
      stopReplay.current = null;
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', flushReplay);
    };
  }, [pathname]);

  return null;
}
