'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, useReducedMotion } from 'framer-motion';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import siteContent from '@/data/site-content.json';
import Button from './ui/Button';
import Container from './ui/Container';
import HeroParticleNetwork from './home/HeroParticleNetwork';
import { PB_DURATION, PB_EASE } from '@/lib/motion';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const heroCopy = siteContent.hero;

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const fade = (delay = 0) =>
    reduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 22 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: PB_DURATION.slow, delay, ease: PB_EASE },
        };

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section || reduceMotion) return;

      const visual = section.querySelector('[data-hero-visual]');
      const copy = section.querySelector('[data-hero-copy]');

      if (visual) {
        gsap.to(visual, {
          yPercent: 10,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.65,
          },
        });
      }

      if (copy) {
        gsap.to(copy, {
          yPercent: 5,
          opacity: 0.4,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.8,
          },
        });
      }
    },
    { dependencies: [reduceMotion], revertOnUpdate: true }
  );

  return (
    <section
      ref={sectionRef}
      className="relative w-full overflow-hidden border-b border-pb-border"
      aria-labelledby="hero-heading"
    >
      <div className="absolute inset-0 bg-pb-bg" aria-hidden />
      <div
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          backgroundImage: [
            'radial-gradient(ellipse 70% 80% at 78% 48%, rgba(8,18,36,0.95) 0%, transparent 62%)',
            'radial-gradient(ellipse 45% 50% at 72% 42%, rgba(57,120,232,0.12) 0%, transparent 55%)',
            'radial-gradient(ellipse 40% 45% at 68% 55%, rgba(118,87,246,0.14) 0%, transparent 58%)',
            'radial-gradient(ellipse 35% 40% at 12% 70%, rgba(118,87,246,0.06) 0%, transparent 55%)',
          ].join(', '),
        }}
        aria-hidden
      />
      <HeroParticleNetwork />

      <Container className="relative z-10 grid min-h-[calc(100vh-4.25rem)] items-center gap-8 py-12 lg:grid-cols-12 lg:gap-2 lg:py-10 xl:gap-4">
        <div
          data-hero-copy
          className="relative z-20 max-w-none min-w-0 lg:col-span-7 xl:col-span-7"
        >
          <motion.p
            {...fade(0)}
            className="mb-5 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.22em] text-pb-text"
          >
            <span className="inline-block h-px w-8 bg-pb-accent" aria-hidden />
            {heroCopy.badge}
          </motion.p>

          <motion.h1
            id="hero-heading"
            {...fade(0.08)}
            className="font-display max-w-[18ch] min-w-0 overflow-wrap-anywhere text-[2.5rem] font-semibold leading-[1.02] tracking-[-0.04em] text-white sm:max-w-none sm:text-5xl lg:text-[3.15rem] xl:text-[3.65rem] 2xl:text-[3.9rem]"
            style={{ overflowWrap: 'break-word' }}
          >
            <span className="block">{heroCopy.titleLine1}</span>
            <span className="block sm:whitespace-nowrap">{heroCopy.titleLine2}</span>
            <span className="block sm:whitespace-nowrap">
              {heroCopy.titleLine3Before}{' '}
              <span className="text-pb-accent">{heroCopy.titleAccent}</span>{' '}
              {heroCopy.titleLine3After}
            </span>
          </motion.h1>

          <motion.p
            {...fade(0.16)}
            className="mt-6 max-w-xl text-base leading-relaxed tracking-normal text-pb-muted sm:max-w-2xl sm:text-lg"
          >
            {heroCopy.subtitle}
          </motion.p>

          <motion.div {...fade(0.24)} className="mt-8 flex flex-wrap items-center gap-3">
            <Link href={heroCopy.primaryCta.href}>
              <Button size="lg" showArrow>
                {heroCopy.primaryCta.label}
              </Button>
            </Link>
            <Link href={heroCopy.secondaryCta.href}>
              <Button variant="outline" size="lg" showArrow>
                {heroCopy.secondaryCta.label}
              </Button>
            </Link>
          </motion.div>
        </div>

        <motion.div
          {...fade(0.14)}
          data-hero-visual
          className="relative z-10 min-w-0 -mx-2 sm:mx-0 lg:col-span-5 xl:col-span-5"
        >
          <div className="relative mx-auto w-full max-w-xl lg:max-w-none lg:translate-x-4 xl:translate-x-6">
            <div
              className="pointer-events-none absolute left-1/2 top-[38%] h-[55%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-90 blur-[70px]"
              style={{
                background:
                  'radial-gradient(circle, rgba(90,180,255,0.28) 0%, rgba(118,87,246,0.18) 35%, transparent 70%)',
              }}
              aria-hidden
            />
            <div
              className="pointer-events-none absolute bottom-[8%] right-[10%] h-[40%] w-[45%] rounded-full opacity-70 blur-[60px]"
              style={{
                background:
                  'radial-gradient(circle, rgba(168,85,247,0.22) 0%, transparent 70%)',
              }}
              aria-hidden
            />

            <div
              className="relative aspect-[4/5] w-full sm:aspect-[5/6] lg:aspect-[10/11] xl:aspect-[11/12]"
              style={{
                WebkitMaskImage:
                  'radial-gradient(ellipse 78% 72% at 55% 48%, #000 42%, transparent 78%), linear-gradient(90deg, transparent 0%, #000 14%, #000 86%, transparent 100%), linear-gradient(180deg, transparent 0%, #000 12%, #000 88%, transparent 100%)',
                maskImage:
                  'radial-gradient(ellipse 78% 72% at 55% 48%, #000 42%, transparent 78%), linear-gradient(90deg, transparent 0%, #000 14%, #000 86%, transparent 100%), linear-gradient(180deg, transparent 0%, #000 12%, #000 88%, transparent 100%)',
                WebkitMaskComposite: 'source-in, source-in',
                maskComposite: 'intersect',
              }}
            >
              <Image
                src="/images/hero/hero-ai-atom.jpg"
                alt="AI engineering visual — intelligent systems and digital energy"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 55vw"
                className="object-cover object-[58%_42%] opacity-[0.92] scale-x-[-1] will-change-transform"
              />

              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background: [
                    'linear-gradient(90deg, #09090D 0%, rgba(9,9,13,0.82) 10%, rgba(9,9,13,0.25) 28%, transparent 48%)',
                    'linear-gradient(270deg, #09090D 0%, rgba(9,9,13,0.55) 12%, transparent 42%)',
                    'linear-gradient(180deg, #09090D 0%, rgba(9,9,13,0.45) 14%, transparent 36%)',
                    'linear-gradient(0deg, #09090D 0%, rgba(9,9,13,0.7) 16%, transparent 42%)',
                    'radial-gradient(ellipse 60% 55% at 55% 45%, transparent 30%, rgba(9,9,13,0.35) 100%)',
                  ].join(', '),
                }}
                aria-hidden
              />

              <div
                className="pointer-events-none absolute inset-0 mix-blend-soft-light opacity-40"
                style={{
                  background:
                    'radial-gradient(ellipse 50% 45% at 52% 40%, rgba(118,87,246,0.45), transparent 70%)',
                }}
                aria-hidden
              />
            </div>
          </div>
        </motion.div>
      </Container>

      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-24 bg-gradient-to-t from-pb-bg to-transparent"
        aria-hidden
      />
    </section>
  );
}
