'use client';

import React, { useEffect, useRef, useState } from 'react';

type RevealProps = {
  children: React.ReactNode;
  className?: string;
  /** Stagger delay in ms when entering */
  delay?: number;
  /** up | left | right | scale */
  variant?: 'up' | 'left' | 'right' | 'scale' | 'fade';
  /** Root margin for earlier/later trigger */
  rootMargin?: string;
  threshold?: number;
};

/**
 * Lightweight Intersection Observer reveal.
 * Uses only opacity + transform (GPU-friendly). once: true by default.
 */
export default function Reveal({
  children,
  className = '',
  delay = 0,
  variant = 'up',
  rootMargin = '0px 0px -12% 0px',
  threshold = 0.15,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { root: null, rootMargin, threshold },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin, threshold]);

  return (
    <div
      ref={ref}
      className={`pb-reveal pb-reveal--${variant} ${visible ? 'is-visible' : ''} ${className}`}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}
