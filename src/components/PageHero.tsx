'use client';

import React from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import Container from './ui/Container';
import { PB_DURATION, PB_EASE } from '@/lib/motion';

interface PageHeroProps {
  title: string;
  description?: string;
  badge?: string;
  topic?: string;
  /** Override breadcrumb label (defaults to title) */
  breadcrumb?: string;
}

/** Light tab like the reference — sharp cutout against the dark card */
const crumbBg = '#e8ecf4';

export default function PageHero({
  title,
  description,
  breadcrumb,
}: PageHeroProps) {
  const reduceMotion = useReducedMotion();
  const crumbLabel = breadcrumb ?? title;

  return (
    <section className="relative w-full bg-pb-bg pb-6 pt-6 sm:pb-8 sm:pt-8 lg:pt-10">
      <Container>
        <motion.div
          className="relative isolate"
          initial={reduceMotion ? false : { opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: PB_DURATION.slow, ease: PB_EASE }}
        >
          {/* Dark banner */}
          <div className="relative min-w-0 overflow-hidden rounded-[var(--radius-card)] rounded-br-none">
            <div
              className="absolute inset-0 bg-pb-secondary"
              style={{
                background:
                  'linear-gradient(145deg, var(--pb-bg-secondary) 0%, var(--pb-bg) 48%, var(--pb-surface) 100%)',
              }}
              aria-hidden
            />
            {/* Glows */}
            <div
              className="pointer-events-none absolute -left-16 -top-24 h-72 w-72 rounded-full opacity-70 blur-3xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(118,87,246,0.45) 0%, transparent 70%)',
              }}
              aria-hidden
            />
            <div
              className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 rounded-full opacity-50 blur-3xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(232,100,72,0.28) 0%, transparent 70%)',
              }}
              aria-hidden
            />
            {/* Grid */}
            <motion.div
              className="pointer-events-none absolute inset-0 opacity-[0.14]"
              style={{
                backgroundImage:
                  'linear-gradient(rgba(255,255,255,0.55) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.55) 1px, transparent 1px)',
                backgroundSize: '48px 48px',
              }}
              aria-hidden
              animate={
                reduceMotion
                  ? undefined
                  : { backgroundPosition: ['0px 0px', '48px 48px'] }
              }
              transition={
                reduceMotion
                  ? undefined
                  : { duration: 28, ease: 'linear', repeat: Infinity }
              }
            />

            <div className="relative z-10 min-w-0 px-6 pb-20 pt-10 sm:px-10 sm:pb-24 sm:pt-12 lg:px-14 lg:pb-28 lg:pt-14">
              <motion.div
                className="max-w-3xl min-w-0 pr-2 sm:pr-8 lg:pr-16"
                initial={reduceMotion ? false : 'hidden'}
                animate="visible"
                variants={{
                  hidden: {},
                  visible: {
                    transition: { staggerChildren: 0.1, delayChildren: 0.12 },
                  },
                }}
              >
                <motion.h1
                  variants={{
                    hidden: { opacity: 0, y: 22 },
                    visible: {
                      opacity: 1,
                      y: 0,
                      transition: { duration: PB_DURATION.slow, ease: PB_EASE },
                    },
                  }}
                  className="font-display min-w-0 break-words font-semibold leading-[1.08] tracking-[-0.04em] text-white"
                  style={{ fontSize: 'var(--text-h1)', overflowWrap: 'anywhere' }}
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
                        transition: {
                          duration: PB_DURATION.base,
                          ease: PB_EASE,
                        },
                      },
                    }}
                    className="mt-5 max-w-2xl min-w-0 break-words leading-relaxed text-white/75"
                    style={{ fontSize: 'var(--text-lead)', overflowWrap: 'anywhere' }}
                  >
                    {description}
                  </motion.p>
                )}
              </motion.div>
            </div>
          </div>

          {/* Breadcrumb cutout — page-colored tab with concave corners */}
          <motion.nav
            aria-label="Breadcrumb"
            className="absolute bottom-0 right-0 z-20 max-w-[min(100%,22rem)] sm:max-w-[min(100%,28rem)]"
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: PB_DURATION.base,
              ease: PB_EASE,
              delay: reduceMotion ? 0 : 0.28,
            }}
          >
            <div
              className="relative min-w-0 px-4 py-3 sm:px-5 sm:py-3.5"
              style={{ background: crumbBg, borderTopLeftRadius: '1.25rem' }}
            >
              {/* Left scoop */}
              <span
                aria-hidden
                className="pointer-events-none absolute bottom-0 left-[-1.25rem] h-5 w-5"
                style={{
                  background: 'transparent',
                  borderBottomRightRadius: '1.25rem',
                  boxShadow: `0.625rem 0 0 0 ${crumbBg}`,
                }}
              />
              {/* Top scoop */}
              <span
                aria-hidden
                className="pointer-events-none absolute right-0 top-[-1.25rem] h-5 w-5"
                style={{
                  background: 'transparent',
                  borderBottomRightRadius: '1.25rem',
                  boxShadow: `0 0.625rem 0 0 ${crumbBg}`,
                }}
              />
              <ol className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-[#1a1a22] sm:text-sm">
                <li className="shrink-0">
                  <Link
                    href="/"
                    className="transition-colors hover:text-black"
                  >
                    Home
                  </Link>
                </li>
                <li aria-hidden className="shrink-0 text-[#1a1a22]/60">
                  /
                </li>
                <li
                  className="min-w-0 truncate font-medium text-[#1a1a22]"
                  aria-current="page"
                  title={crumbLabel}
                >
                  {crumbLabel}
                </li>
              </ol>
            </div>
          </motion.nav>
        </motion.div>
      </Container>
    </section>
  );
}
