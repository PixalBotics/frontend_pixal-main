'use client';

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { PB_DURATION, PB_EASE, PB_VIEWPORT } from '@/lib/motion';

type Direction = 'up' | 'down' | 'left' | 'right' | 'none';

interface FadeInProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  y?: number;
  x?: number;
  direction?: Direction;
  once?: boolean;
  amount?: number | 'some' | 'all';
}

function offsetFor(direction: Direction, y: number, x: number) {
  switch (direction) {
    case 'up':
      return { x: 0, y };
    case 'down':
      return { x: 0, y: -y };
    case 'left':
      return { x, y: 0 };
    case 'right':
      return { x: -x, y: 0 };
    case 'none':
    default:
      return { x: 0, y: 0 };
  }
}

export default function FadeIn({
  children,
  className = '',
  delay = 0,
  duration = PB_DURATION.base,
  y = 24,
  x = 24,
  direction = 'up',
  once = true,
  amount = PB_VIEWPORT.amount,
}: FadeInProps) {
  const reduceMotion = useReducedMotion();
  const offset = offsetFor(direction, y, x);

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, ...offset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once, amount, margin: PB_VIEWPORT.margin }}
      transition={{ duration, delay, ease: PB_EASE }}
    >
      {children}
    </motion.div>
  );
}

/** Parent for staggered children using whileInView */
export function Stagger({
  children,
  className = '',
  stagger = 0.06,
  delay = 0,
  once = true,
}: {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  delay?: number;
  once?: boolean;
}) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount: 0.15, margin: PB_VIEWPORT.margin }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
            delayChildren: delay,
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = '',
  y = 24,
}: {
  children: React.ReactNode;
  className?: string;
  y?: number;
}) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: PB_DURATION.base, ease: PB_EASE },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

/** Page-open entrance (mount), not scroll-bound */
export function Entrance({
  children,
  className = '',
  delay = 0,
  y = 18,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: PB_DURATION.slow, delay, ease: PB_EASE }}
    >
      {children}
    </motion.div>
  );
}
