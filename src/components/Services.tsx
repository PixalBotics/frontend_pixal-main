'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Container from '@/components/ui/Container';
import SectionHeading from '@/components/ui/SectionHeading';
import FadeIn, { Stagger, StaggerItem } from '@/components/ui/FadeIn';
import AmbientGlow from '@/components/ui/AmbientGlow';
import { ArrowRightIcon } from '@/components/ui/Icons';

const services = [
  {
    title: 'AI & Automation',
    description:
      'Intelligent workflows, AI-assisted products, and automation systems that reduce manual work and raise decision quality.',
    href: '/services/ai-solutions',
    image: '/images/services/Ai Automation.jpeg',
    imageAlt: 'AI and automation systems',
  },
  {
    title: 'Web Application Development',
    description:
      'High-performance web platforms and SaaS products engineered for scale, security, and measurable business outcomes.',
    href: '/services/web-development',
    image: '/images/services/Web App.jpeg',
    imageAlt: 'Web application development',
  },
  {
    title: 'Mobile App Development',
    description:
      'Native-quality iOS and Android experiences built with modern frameworks from strategy through store launch.',
    href: '/services/mobile-app-development',
    image: '/images/services/Mobile.jpeg',
    imageAlt: 'Mobile app development',
  },
  {
    title: 'Custom Software Engineering',
    description:
      'Bespoke systems, APIs, and internal tools designed around your operations — not off-the-shelf compromises.',
    href: '/services',
    image: '/images/services/Software.jpeg',
    imageAlt: 'Custom software engineering',
  },
  {
    title: 'CRM & Business Automation',
    description:
      'CRM platforms and GoHighLevel systems that connect sales, support, and marketing into one reliable pipeline.',
    href: '/services/crm-gohighlevel',
    image: '/images/services/CRM.jpeg',
    imageAlt: 'CRM and business automation',
  },
  {
    title: 'Digital Marketing',
    description:
      'Brand systems, conversion-focused pages, and campaign assets that support the products we build.',
    href: '/services/digital-marketing',
    image: '/images/services/Digital Marketing.jpeg',
    imageAlt: 'Digital marketing and growth',
  },
];

export default function Services() {
  return (
    <section className="relative overflow-hidden border-b border-pb-border bg-pb-bg py-16 sm:py-20 lg:py-24">
      <AmbientGlow tone="mixed" side="left" />
      <Container className="relative z-10">
        <FadeIn>
          <SectionHeading
            eyebrow="05 / Services"
            title="Capabilities built for modern digital products."
            description="End-to-end engineering across AI, software, mobile, CRM, and growth — delivered by one accountable team."
          />
        </FadeIn>

        <Stagger className="mt-12 grid gap-6 sm:grid-cols-2 xl:grid-cols-3" stagger={0.06} delay={0.04}>
          {services.map((service) => (
            <StaggerItem key={service.title}>
              <Link
                href={service.href}
                className="group flex h-full flex-col overflow-hidden rounded-sm border border-pb-border bg-pb-secondary transition-colors hover:border-pb-accent/40"
              >
                <div className="relative aspect-[16/10] overflow-hidden border-b border-pb-border">
                  <Image
                    src={service.image}
                    alt={service.imageAlt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-display text-xl font-semibold text-pb-text">{service.title}</h3>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-pb-muted">
                    {service.description}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-pb-accent">
                    Explore
                    <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>
    </section>
  );
}
