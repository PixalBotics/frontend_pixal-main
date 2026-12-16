'use client';

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import Container from './ui/Container';
import { PB_DURATION, PB_EASE } from '@/lib/motion';

interface PageHeroProps {
  title: string;
  description?: string;
  badge?: string;
  topic?: string;
}

export default function PageHero({ title, description, badge }: PageHeroProps) {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative w-full overflow-hidden border-b border-pb-border bg-pb-bg py-16 sm:py-20 lg:py-24">
      <div
        className="pointer-events-none absolute inset-0 opacity-80"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 60% 50% at 90% 0%, rgba(118,87,246,0.14), transparent 55%)',
        }}
        aria-hidden
      />
      <Container className="relative z-10">
        <motion.div
          className="max-w-3xl"
          initial={reduceMotion ? false : 'hidden'}
          animate="visible"
          variants={{
            hidden: {},
            visible: {
              transition: { staggerChildren: 0.08, delayChildren: 0.04 },
            },
          }}
        >
          {badge && (
            <motion.p
              variants={{
                hidden: { opacity: 0, y: 14 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: PB_DURATION.base, ease: PB_EASE },
                },
              }}
              className="mb-4 font-mono text-xs uppercase tracking-[0.22em] text-pb-accent"
            >
              {badge}
            </motion.p>
          )}
          <motion.h1
            variants={{
              hidden: { opacity: 0, y: 22 },
              visible: {
                opacity: 1,
                y: 0,
                transition: { duration: PB_DURATION.slow, ease: PB_EASE },
              },
            }}
            className="font-display text-4xl font-semibold leading-[1.05] tracking-[-0.04em] text-white sm:text-5xl lg:text-6xl"
          >
            {title}
          </motion.h1>
          {description && (
            <motion.p
              variants={{
                hidden: { opacity: 0, y: 18 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: PB_DURATION.base, ease: PB_EASE },
                },
              }}
              className="mt-5 max-w-2xl text-base leading-relaxed text-pb-muted sm:text-lg"
            >
              {description}
            </motion.p>
          )}
        </motion.div>
      </Container>
    </section>
  );
}
