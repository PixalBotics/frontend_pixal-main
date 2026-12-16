'use client';

import React, { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger, useGSAP);

type RevealProps = {
  children: React.ReactNode;
  className?: string;
  /** Stagger delay in ms when entering */
  delay?: number;
  /** up | left | right | scale | fade */
  variant?: 'up' | 'left' | 'right' | 'scale' | 'fade';
  /** Start when this much of the element hits the viewport */
  start?: string;
};

function fromVars(variant: RevealProps['variant']) {
  switch (variant) {
    case 'left':
      return { opacity: 0, x: 28, y: 0, scale: 1 };
    case 'right':
      return { opacity: 0, x: -28, y: 0, scale: 1 };
    case 'scale':
      return { opacity: 0, x: 0, y: 12, scale: 0.98 };
    case 'fade':
      return { opacity: 0, x: 0, y: 0, scale: 1 };
    case 'up':
    default:
      return { opacity: 0, x: 0, y: 24, scale: 1 };
  }
}

/**
 * GSAP ScrollTrigger reveal — opacity + transform only.
 * Respects prefers-reduced-motion.
 */
export default function Reveal({
  children,
  className = '',
  delay = 0,
  variant = 'up',
  start = 'top 88%',
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;

      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce) {
        gsap.set(el, { clearProps: 'all', opacity: 1, x: 0, y: 0, scale: 1 });
        return;
      }

      const from = fromVars(variant);
      gsap.set(el, { ...from, force3D: true });
      gsap.to(el, {
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
        duration: 0.75,
        delay: delay / 1000,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start,
          toggleActions: 'play none none none',
          once: true,
        },
      });
    },
    { dependencies: [delay, variant, start], revertOnUpdate: true }
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
