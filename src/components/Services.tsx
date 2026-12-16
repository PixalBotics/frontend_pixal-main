'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FiArrowUpRight } from 'react-icons/fi';
import Container from '@/components/ui/Container';
import SectionHeading from '@/components/ui/SectionHeading';
import FadeIn from '@/components/ui/FadeIn';
import AmbientGlow from '@/components/ui/AmbientGlow';
import {
  ZapIcon,
  RocketIcon,
  SettingsIcon,
  UsersIcon,
  TrendingUpIcon,
  SparklesIcon,
  CheckIcon,
  ArrowRightIcon,
} from '@/components/ui/Icons';

const services = [
  {
    title: 'AI & Automation',
    tagline: 'Intelligent systems that cut busywork and raise decision quality.',
    description:
      'Intelligent workflows, AI-assisted products, and automation systems that reduce manual work and raise decision quality.',
    href: '/services/ai-solutions',
    image: '/images/services/Ai Automation.jpeg',
    imageAlt: 'AI and automation systems',
    Icon: SparklesIcon,
    points: [
      'AI workflows and assistants tailored to your ops',
      'Automation that removes repetitive manual steps',
      'Measurable gains in speed, accuracy, and scale',
    ],
  },
  {
    title: 'Web Application Development',
    tagline: 'SaaS and platforms engineered for performance and growth.',
    description:
      'High-performance web platforms and SaaS products engineered for scale, security, and measurable business outcomes.',
    href: '/services/web-development',
    image: '/images/services/Web App.jpeg',
    imageAlt: 'Web application development',
    Icon: RocketIcon,
    points: [
      'Modern web apps and multi-tenant SaaS',
      'Secure APIs, auth, and scalable architecture',
      'UX that converts visitors into active users',
    ],
  },
  {
    title: 'Mobile App Development',
    tagline: 'Native-quality iOS and Android from brief to store.',
    description:
      'Native-quality iOS and Android experiences built with modern frameworks from strategy through store launch.',
    href: '/services/mobile-app-development',
    image: '/images/services/Mobile.jpeg',
    imageAlt: 'Mobile app development',
    Icon: ZapIcon,
    points: [
      'Cross-platform apps with native feel',
      'Store-ready builds, QA, and launch support',
      'Push, payments, and offline-ready features',
    ],
  },
  {
    title: 'Custom Software Engineering',
    tagline: 'Bespoke systems shaped around how you actually work.',
    description:
      'Bespoke systems, APIs, and internal tools designed around your operations — not off-the-shelf compromises.',
    href: '/services',
    image: '/images/services/Software.jpeg',
    imageAlt: 'Custom software engineering',
    Icon: SettingsIcon,
    points: [
      'Internal tools and operational platforms',
      'Integrations across your existing stack',
      'Maintainable codebases your team can own',
    ],
  },
  {
    title: 'CRM & Business Automation',
    tagline: 'Sales, support, and marketing in one reliable pipeline.',
    description:
      'CRM platforms and GoHighLevel systems that connect sales, support, and marketing into one reliable pipeline.',
    href: '/services/crm-gohighlevel',
    image: '/images/services/CRM.jpeg',
    imageAlt: 'CRM and business automation',
    Icon: UsersIcon,
    points: [
      'GoHighLevel and CRM setup that sticks',
      'Funnels, pipelines, and automation flows',
      'Reporting that shows what drives revenue',
    ],
  },
  {
    title: 'Digital Marketing',
    tagline: 'Brand systems and campaigns that support what we build.',
    description:
      'Brand systems, conversion-focused pages, and campaign assets that support the products we build.',
    href: '/services/digital-marketing',
    image: '/images/services/Digital Marketing.jpeg',
    imageAlt: 'Digital marketing and growth',
    Icon: TrendingUpIcon,
    points: [
      'Landing pages built for conversion',
      'Creative systems aligned to the product',
      'Campaign assets that scale with growth',
    ],
  },
];

function ServiceFlipCard({ service }: { service: (typeof services)[number] }) {
  const [flipped, setFlipped] = useState(false);
  const { Icon } = service;

  return (
    <div
      className="group h-[460px] [perspective:1200px] sm:h-[480px]"
      onMouseEnter={() => setFlipped(true)}
      onMouseLeave={() => setFlipped(false)}
    >
      <div
        className={`relative h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] [transform-style:preserve-3d] ${
          flipped ? '[transform:rotateY(180deg)]' : ''
        }`}
      >
        {/* Front — dark theme card face */}
        <div className="absolute inset-0 flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-pb-border bg-pb-secondary p-5 [backface-visibility:hidden] sm:p-6">
          <div className="flex items-start gap-3.5">
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[1.1rem] text-white sm:h-[3.75rem] sm:w-[3.75rem]"
              style={{
                background:
                  'linear-gradient(145deg, #9b8af5 0%, #7657f6 55%, #5a4fd4 100%)',
              }}
            >
              <Icon className="h-6 w-6" />
            </div>
            <h3 className="pt-1 font-display text-lg font-semibold leading-snug tracking-tight text-pb-text sm:text-xl">
              {service.title}
            </h3>
          </div>

          <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-pb-muted">
            {service.tagline}
          </p>

          <div className="relative mt-auto pt-5">
            <div className="relative aspect-[16/10] overflow-hidden rounded-[var(--radius-card-inner)]">
              <Image
                src={service.image}
                alt={service.imageAlt}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                className="object-cover"
              />
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 rounded-tl-[1.4rem] bg-pb-secondary p-2.5 pl-3 pt-3">
              <span
                className="flex h-12 w-12 items-center justify-center rounded-full text-white sm:h-[3.25rem] sm:w-[3.25rem]"
                style={{
                  background:
                    'linear-gradient(135deg, #8b7cf5 0%, #7657f6 48%, #3978e8 100%)',
                }}
                aria-hidden
              >
                <FiArrowUpRight className="h-5 w-5" strokeWidth={2.25} />
              </span>
            </div>
          </div>
        </div>

        {/* Back — details + CTA */}
        <div className="absolute inset-0 flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-pb-accent/35 bg-pb-secondary p-5 [backface-visibility:hidden] [transform:rotateY(180deg)] sm:p-6">
          <div className="flex items-start gap-3.5">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[1rem] text-white"
              style={{
                background:
                  'linear-gradient(145deg, #9b8af5 0%, #7657f6 55%, #5a4fd4 100%)',
              }}
            >
              <Icon className="h-5 w-5" />
            </div>
            <h3 className="pt-1 font-display text-lg font-semibold leading-snug tracking-tight text-white sm:text-xl">
              {service.title}
            </h3>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-pb-muted">
            {service.description}
          </p>

          <ul className="mt-5 flex-1 space-y-2.5">
            {service.points.map((point) => (
              <li key={point} className="flex gap-2.5 text-sm leading-snug text-pb-muted">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-pb-accent text-white">
                  <CheckIcon size={12} />
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>

          <Link
            href={service.href}
            className="relative z-20 mt-4 inline-flex items-center justify-center gap-2 rounded-full bg-pb-accent px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#6849e8]"
            onClick={(e) => e.stopPropagation()}
          >
            Explore service
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Touch: tap to flip (desktop uses hover) */}
      <button
        type="button"
        className="absolute inset-0 z-10 rounded-[var(--radius-card)] [@media(hover:hover)_and_(pointer:fine)]:hidden"
        aria-label={flipped ? `Close ${service.title}` : `Flip ${service.title}`}
        onClick={() => setFlipped((v) => !v)}
      />
    </div>
  );
}

export default function Services() {
  return (
    <section className="pb-section relative overflow-hidden border-b border-pb-border bg-pb-bg">
      <AmbientGlow tone="mixed" side="left" />
      <Container className="relative z-10">
        <FadeIn>
          <SectionHeading
            eyebrow="Services"
            title="Capabilities built for modern digital products."
            description="End-to-end engineering across AI, software, mobile, CRM, and growth — delivered by one accountable team."
          />
        </FadeIn>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 sm:gap-7 xl:grid-cols-3">
          {services.map((service) => (
            <ServiceFlipCard key={service.title} service={service} />
          ))}
        </div>
      </Container>
    </section>
  );
}
