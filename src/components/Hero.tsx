'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, useReducedMotion, type Variants } from 'framer-motion';
import { images } from '@/images';
import siteContent from '@/data/site-content.json';
import { getContentIcon } from '@/data/icon-registry';

const hero = siteContent.hero;
const services = hero.serviceChips.map((chip) => ({
  id: chip.id,
  label: chip.label,
  icon: getContentIcon(chip.icon),
}));
const h = images.heroSection;
const alts = hero.imageAlts;

export default function Hero() {
  const reduce = useReducedMotion();

  const fadeUp: Variants = {
    hidden: { opacity: 1, y: reduce ? 0 : 12 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
    },
  };

  const stagger: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: reduce ? 0 : 0.06, delayChildren: 0 } },
  };

  return (
    <section className="canon-hero relative w-full overflow-hidden" aria-labelledby="hero-heading">
      <div className="canon-hero__bg" aria-hidden />

      <div className="relative z-10 mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 sm:pb-20 sm:pt-10 lg:px-8 lg:pb-24 lg:pt-12">
        <motion.div
          className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10 xl:gap-14"
          variants={stagger}
          initial="hidden"
          animate="visible"
        >
          <div className="lg:col-span-5">
            <motion.h1
              id="hero-heading"
              variants={fadeUp}
              className="canon-hero__title max-w-[14ch] text-[2.4rem] font-semibold leading-[1.08] tracking-[-0.03em] text-white sm:text-5xl lg:text-[3.25rem] xl:text-[3.5rem]"
            >
              {hero.titleLine1}{' '}
              <span className="text-sky-300">{hero.titleGradientSoftware}</span>
              <br />
              {hero.titleLine2Amp} {hero.titleGradientSmart}{' '}
              <span className="text-sky-200/90">{hero.titleGradientAccent}</span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              className="mt-5 max-w-[38ch] text-[15px] leading-relaxed text-slate-300/90 sm:text-base"
            >
              {hero.subtitle}
            </motion.p>

            <motion.div variants={fadeUp} className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href={hero.primaryCta.href}
                className="inline-flex items-center justify-center rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-100"
              >
                {hero.primaryCta.label}
              </Link>
              <Link
                href={hero.secondaryCta.href}
                className="inline-flex items-center justify-center rounded-full border border-white/20 bg-white/[0.04] px-6 py-3.5 text-sm font-semibold text-white transition hover:border-white/35 hover:bg-white/[0.08]"
              >
                {hero.secondaryCta.label}
              </Link>
            </motion.div>

            <motion.ul
              variants={fadeUp}
              className="mt-10 flex flex-wrap gap-2"
              aria-label="Services"
            >
              {services.slice(0, 4).map(({ id, label, icon: Icon }) => (
                <li key={id}>
                  <Link
                    href="/services"
                    className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-2 text-[12px] font-medium text-slate-200 transition hover:border-sky-400/30 hover:bg-white/[0.06]"
                  >
                    <Icon className="h-3.5 w-3.5 text-sky-300" aria-hidden />
                    {label}
                  </Link>
                </li>
              ))}
            </motion.ul>
          </div>

          <motion.div variants={fadeUp} className="relative lg:col-span-7">
            <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
              <div className="canon-hero__stage relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#070b18] shadow-[0_40px_80px_-24px_rgba(0,0,0,0.85)]">
                <div className="relative aspect-[16/11] w-full sm:aspect-[5/3]">
                  <Image
                    src={h.pixal4}
                    alt={alts.workspace}
                    fill
                    sizes="(max-width:1024px) 90vw, 640px"
                    className="object-cover object-[center_36%]"
                    priority
                  />
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070b18] via-[#070b18]/25 to-transparent"
                    aria-hidden
                  />
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#070b18]/50 via-transparent to-transparent"
                    aria-hidden
                  />

                  <div className="absolute left-4 top-4 z-10 w-[42%] max-w-[200px] overflow-hidden rounded-2xl border border-white/15 bg-black/40 p-1.5 shadow-xl backdrop-blur-md sm:left-5 sm:top-5">
                    <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
                      <Image
                        src={h.hero1}
                        alt={alts.saasCard}
                        fill
                        sizes="200px"
                        className="object-cover"
                      />
                    </div>
                  </div>

                  <div className="absolute right-4 top-8 z-10 w-[40%] max-w-[190px] overflow-hidden rounded-2xl border border-white/15 bg-black/40 p-1.5 shadow-xl backdrop-blur-md sm:right-5 sm:top-10">
                    <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
                      <Image
                        src={h.hero}
                        alt={alts.secondaryCard}
                        fill
                        sizes="190px"
                        className="object-cover"
                      />
                    </div>
                  </div>

                  <div className="pointer-events-none absolute inset-x-0 bottom-[-4%] z-20 flex justify-center">
                    <div className="relative h-[clamp(180px,32vw,260px)] w-[min(70%,300px)]">
                      <Image
                        src={h.pixal1}
                        alt={alts.mascotDesktop}
                        fill
                        sizes="300px"
                        className="object-contain drop-shadow-[0_20px_40px_rgba(0,0,0,0.55)]"
                        priority
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div
                className="pointer-events-none absolute -inset-8 -z-10 rounded-full bg-sky-500/10 blur-3xl"
                aria-hidden
              />
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
