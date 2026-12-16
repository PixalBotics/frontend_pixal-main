'use client';

import React from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import Container from '@/components/ui/Container';
import { CheckIcon, ChevronRightIcon } from '@/components/ui/Icons';
import { PB_DURATION, PB_EASE, PB_VIEWPORT } from '@/lib/motion';

const POINTS = [
  'Get Expert Guidance',
  'Tailored Solutions',
  'Quick Support Service',
];

export default function AboutConnect() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative overflow-x-clip bg-[#09090d] pt-16 pb-4 sm:pt-20 sm:pb-6 lg:pt-24">
      {/* Soft square grid accents */}
      <div
        className="pointer-events-none absolute inset-y-8 left-[8%] hidden w-40 opacity-[0.12] md:block"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.45) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.45) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
          maskImage: 'radial-gradient(ellipse at center, black 20%, transparent 75%)',
        }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-y-8 right-[8%] hidden w-40 opacity-[0.12] md:block"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.45) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.45) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
          maskImage: 'radial-gradient(ellipse at center, black 20%, transparent 75%)',
        }}
        aria-hidden
      />
      {/* Center purple beam / glow */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 top-1/3"
        style={{
          background:
            'radial-gradient(ellipse 55% 70% at 50% 100%, rgba(118,87,246,0.45) 0%, rgba(57,120,232,0.12) 40%, transparent 70%)',
        }}
        aria-hidden
      />

      <Container className="relative z-10">
        <motion.div
          className="mx-auto max-w-3xl text-center"
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={PB_VIEWPORT}
          transition={{ duration: PB_DURATION.slow, ease: PB_EASE }}
        >
          <h2 className="font-display text-[clamp(1.85rem,4.2vw,3rem)] font-semibold leading-[1.12] tracking-[-0.03em] text-white">
            Connect With Us To Explore Solutions
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-white/60 sm:text-lg">
            Our experts are here to answer your questions and help you find the
            right path.
          </p>

          <ul className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row sm:flex-wrap sm:gap-x-8 sm:gap-y-3">
            {POINTS.map((label) => (
              <li
                key={label}
                className="flex items-center gap-2.5 text-sm font-medium text-white/90"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#7c5cff]/25 text-[#a78bfa]">
                  <CheckIcon className="h-3.5 w-3.5" />
                </span>
                {label}
              </li>
            ))}
          </ul>

          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/contact"
              className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#5b7cfa] via-[#7657f6] to-[#8b5cf6] px-8 text-sm font-semibold text-white shadow-[0_0_40px_rgba(118,87,246,0.45)] transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pb-accent/60"
            >
              Get A Quote
              <ChevronRightIcon className="h-4 w-4" />
            </Link>
            <Link
              href="/services"
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-[#7657f6]/50 bg-[#7657f6]/15 px-8 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:border-[#7657f6]/80 hover:bg-[#7657f6]/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pb-accent/60"
            >
              View All Services
            </Link>
          </div>
        </motion.div>
      </Container>
    </section>
  );
}
