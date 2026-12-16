'use client';

import React from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import Container from '@/components/ui/Container';
import SectionHeading from '@/components/ui/SectionHeading';
import {
  RocketIcon,
  ZapIcon,
  SparklesIcon,
  UsersIcon,
  TrendingUpIcon,
  ArrowRightIcon,
} from '@/components/ui/Icons';
import { PB_EASE, PB_VIEWPORT } from '@/lib/motion';

const categories = [
  {
    href: '/services/web-development',
    label: 'Web Development Services',
    blurb: 'SaaS, platforms, and high-converting web products.',
    Icon: RocketIcon,
  },
  {
    href: '/services/mobile-app-development',
    label: 'Mobile App Development',
    blurb: 'Native-feel iOS and Android from brief to store.',
    Icon: ZapIcon,
  },
  {
    href: '/services/ai-solutions',
    label: 'AI Solutions',
    blurb: 'Automation, assistants, and intelligent workflows.',
    Icon: SparklesIcon,
  },
  {
    href: '/services/crm-gohighlevel',
    label: 'CRM & GoHighLevel',
    blurb: 'Pipelines, funnels, and revenue operations.',
    Icon: UsersIcon,
  },
  {
    href: '/services/digital-marketing',
    label: 'Digital Marketing & Design',
    blurb: 'Brand systems and campaigns that support the build.',
    Icon: TrendingUpIcon,
    wide: true,
  },
];

const listVariants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 22 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: PB_EASE },
  },
};

export default function ServiceCategories() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="pb-section relative overflow-hidden border-b border-pb-border bg-pb-bg">
      <div
        className="pointer-events-none absolute -right-24 top-10 h-72 w-72 rounded-full opacity-40 blur-3xl"
        style={{
          background: 'radial-gradient(circle, color-mix(in srgb, var(--pb-accent) 35%, transparent), transparent 70%)',
        }}
        aria-hidden
      />

      <Container className="relative z-10">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={PB_VIEWPORT}
          transition={{ duration: 0.55, ease: PB_EASE }}
        >
          <SectionHeading
            eyebrow="Browse"
            title="Service Categories"
            description="Jump straight into the capability you need — each path leads to a focused service page."
          />
        </motion.div>

        <motion.div
          className="mt-10 grid gap-4 sm:grid-cols-2 sm:gap-5"
          variants={reduceMotion ? undefined : listVariants}
          initial={reduceMotion ? false : 'hidden'}
          whileInView="show"
          viewport={PB_VIEWPORT}
        >
          {categories.map((cat, i) => {
            const { Icon } = cat;
            const index = String(i + 1).padStart(2, '0');
            return (
              <motion.div
                key={cat.href}
                variants={reduceMotion ? undefined : itemVariants}
                className={cat.wide ? 'sm:col-span-2' : ''}
              >
                <Link
                  href={cat.href}
                  className="pb-card group relative flex h-full overflow-hidden p-5 transition-transform duration-300 hover:-translate-y-1 sm:p-6"
                >
                  <span
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    style={{
                      background:
                        'radial-gradient(420px circle at 85% 0%, rgba(118,87,246,0.18), transparent 50%)',
                    }}
                    aria-hidden
                  />

                  <div className="relative z-10 flex w-full items-start gap-4">
                    <span
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white transition-transform duration-300 group-hover:scale-105"
                      style={{
                        background:
                          'linear-gradient(145deg, #9b8af5 0%, #7657f6 55%, #5a4fd4 100%)',
                      }}
                    >
                      <Icon className="h-5 w-5" />
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-medium text-pb-accent">{index}</p>
                          <h3
                            className="mt-1 font-display font-semibold tracking-tight text-pb-text"
                            style={{ fontSize: 'var(--text-h3)' }}
                          >
                            {cat.label}
                          </h3>
                          <p className="mt-2 leading-relaxed text-pb-muted">{cat.blurb}</p>
                        </div>
                        <span className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-pb-border bg-pb-bg/60 text-pb-muted transition duration-300 group-hover:border-pb-accent/50 group-hover:bg-pb-accent group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                          <ArrowRightIcon className="h-4 w-4 -rotate-45" />
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </motion.div>
      </Container>
    </section>
  );
}
