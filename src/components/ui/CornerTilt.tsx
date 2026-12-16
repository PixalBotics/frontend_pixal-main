'use client';

import React, { useCallback, useRef, useState, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

type Corner = 'tl' | 'tr' | 'bl' | 'br' | null;

interface CornerTiltProps {
  children: ReactNode;
  className?: string;
  /** Max tilt in degrees when a corner is hovered */
  maxTilt?: number;
}

const CORNER_LINES: Record<
  Exclude<Corner, null>,
  { h: string; v: string }
> = {
  tl: {
    h: 'left-0 top-0 origin-left',
    v: 'left-0 top-0 origin-top',
  },
  tr: {
    h: 'right-0 top-0 origin-right',
    v: 'right-0 top-0 origin-top',
  },
  bl: {
    h: 'bottom-0 left-0 origin-left',
    v: 'bottom-0 left-0 origin-bottom',
  },
  br: {
    h: 'bottom-0 right-0 origin-right',
    v: 'bottom-0 right-0 origin-bottom',
  },
};

/** Corner-zone inward tilt + purple corner outline on hover. */
export default function CornerTilt({
  children,
  className = '',
  maxTilt = 11,
}: CornerTiltProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [activeCorner, setActiveCorner] = useState<Corner>(null);

  const reset = useCallback(() => {
    setTilt({ rotateX: 0, rotateY: 0 });
    setActiveCorner(null);
  }, []);

  const onMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const el = ref.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;

      const zone = 0.38;
      const nearL = x < zone;
      const nearR = x > 1 - zone;
      const nearT = y < zone;
      const nearB = y > 1 - zone;

      let corner: Corner = null;
      if (nearT && nearL) corner = 'tl';
      else if (nearT && nearR) corner = 'tr';
      else if (nearB && nearL) corner = 'bl';
      else if (nearB && nearR) corner = 'br';

      if (!corner) {
        reset();
        return;
      }

      const sx = corner === 'tl' || corner === 'bl' ? 1 - x / zone : 1 - (1 - x) / zone;
      const sy = corner === 'tl' || corner === 'tr' ? 1 - y / zone : 1 - (1 - y) / zone;
      const strength = Math.min(1, Math.max(0, sx) * Math.max(0, sy));
      const t = reduceMotion ? 0 : maxTilt * strength;

      const map: Record<Exclude<Corner, null>, { rotateX: number; rotateY: number }> = {
        tl: { rotateX: t, rotateY: -t },
        tr: { rotateX: t, rotateY: t },
        bl: { rotateX: -t, rotateY: -t },
        br: { rotateX: -t, rotateY: t },
      };

      setActiveCorner(corner);
      setTilt(map[corner]);
    },
    [maxTilt, reduceMotion, reset],
  );

  return (
    <div
      ref={ref}
      className={`[perspective:1200px] ${className}`}
      onMouseMove={onMove}
      onMouseLeave={reset}
    >
      <motion.div
        className="relative h-full w-full will-change-transform"
        style={{ transformStyle: 'preserve-3d' }}
        animate={
          reduceMotion
            ? { rotateX: 0, rotateY: 0 }
            : { rotateX: tilt.rotateX, rotateY: tilt.rotateY }
        }
        transition={{ type: 'spring', stiffness: 260, damping: 22, mass: 0.6 }}
        data-corner={activeCorner ?? undefined}
      >
        {children}

        {/* Purple L-outline on active corner — draws along both edges */}
        <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-sm" aria-hidden>
          {(['tl', 'tr', 'bl', 'br'] as const).map((corner) => {
            const on = activeCorner === corner;
            const pos = CORNER_LINES[corner];
            return (
              <React.Fragment key={corner}>
                <span
                  className={`absolute h-[2px] bg-pb-accent shadow-[0_0_10px_rgba(118,87,246,0.85)] transition-[width,opacity] duration-300 ease-out ${pos.h} ${
                    on ? 'w-[42%] opacity-100' : 'w-0 opacity-0'
                  }`}
                />
                <span
                  className={`absolute w-[2px] bg-pb-accent shadow-[0_0_10px_rgba(118,87,246,0.85)] transition-[height,opacity] duration-300 ease-out ${pos.v} ${
                    on ? 'h-[42%] opacity-100' : 'h-0 opacity-0'
                  }`}
                />
              </React.Fragment>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
