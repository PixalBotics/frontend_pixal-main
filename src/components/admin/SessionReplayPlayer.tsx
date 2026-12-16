'use client';

import { useEffect, useRef } from 'react';
import 'rrweb-player/dist/style.css';

type Props = {
  events: unknown[];
  onClose: () => void;
};

export default function SessionReplayPlayer({ events, onClose }: Props) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!host.current || !events?.length) return;
    let player: { $destroy?: () => void } | null = null;
    let cancelled = false;

    import('rrweb-player').then((mod) => {
      if (cancelled || !host.current) return;
      const RrwebPlayer = mod.default;
      host.current.innerHTML = '';
      player = new RrwebPlayer({
        target: host.current,
        props: {
          events: events as never[],
          width: Math.min(960, window.innerWidth - 48),
          height: Math.min(540, window.innerHeight - 160),
          autoPlay: true,
          showController: true,
        },
      });
    });

    return () => {
      cancelled = true;
      try {
        player?.$destroy?.();
      } catch {
        /* ignore */
      }
    };
  }, [events]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="max-h-[95vh] w-full max-w-5xl overflow-auto rounded-lg bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
          <h3 className="font-semibold text-gray-900">Session replay</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100"
          >
            Close
          </button>
        </div>
        <div className="flex justify-center p-4">
          {!events?.length ? (
            <p className="text-sm text-gray-500">No events in this session.</p>
          ) : (
            <div ref={host} />
          )}
        </div>
      </div>
    </div>
  );
}
