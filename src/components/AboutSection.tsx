'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import siteContent from '@/data/site-content.json';
import { BRAND_NAME } from '@/lib/seo';
import Container from '@/components/ui/Container';
import SectionHeading from '@/components/ui/SectionHeading';
import Button from '@/components/ui/Button';
import FadeIn, { Stagger, StaggerItem } from '@/components/ui/FadeIn';
import AmbientGlow from '@/components/ui/AmbientGlow';
import CornerTilt from '@/components/ui/CornerTilt';

const ab = siteContent.aboutSection;

export default function AboutSection() {
  return (
    <section className="relative overflow-hidden border-b border-pb-border bg-pb-bg py-16 sm:py-20 lg:py-24">
      <AmbientGlow tone="mixed" side="right" />
      <Container className="relative z-10">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <FadeIn className="lg:col-span-6">
            <SectionHeading
              eyebrow="01 / Who we are"
              title="We turn complex ideas into powerful digital products."
              description={`${BRAND_NAME} is a digital engineering partner for teams that need software, AI, and growth systems delivered with clarity and craft.`}
            />
            <p className="mt-6 max-w-xl text-base leading-relaxed text-pb-muted">
              {ab.paragraph2}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={ab.ctas.exploreServices.href}>
                <Button showArrow>{ab.ctas.exploreServices.label}</Button>
              </Link>
              <Link href={ab.ctas.viewWork.href}>
                <Button variant="outline">{ab.ctas.viewWork.label}</Button>
              </Link>
            </div>
          </FadeIn>

          <FadeIn delay={0.1} className="lg:col-span-6">
            <CornerTilt className="aspect-[4/5] sm:aspect-[5/4] lg:aspect-[4/5]">
              <div className="relative h-full min-h-[280px] overflow-hidden rounded-sm border border-pb-border bg-pb-secondary shadow-[0_20px_50px_-24px_rgba(0,0,0,0.65)]">
                <Image
                  src="/images/services/Complex ideas to Product.jpeg"
                  alt="From discovery to scale — turning complex ideas into digital products"
                  fill
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  className="object-cover object-center"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-pb-bg/75 via-transparent to-transparent"
                  aria-hidden
                />
                <div className="pointer-events-none absolute bottom-0 left-0 right-0 p-6 sm:p-8">
                  <p className="font-mono text-xs uppercase tracking-[0.2em] text-pb-accent">
                    Complex ideas → product
                  </p>
                  <p className="mt-2 max-w-sm text-sm text-pb-text">
                    Discovery, UX, build, launch, and scale — delivered as one engineering flow.
                  </p>
                </div>
              </div>
            </CornerTilt>
          </FadeIn>
        </div>

        <Stagger
          className="mt-16 grid gap-px overflow-hidden rounded-sm border border-pb-border bg-pb-border sm:grid-cols-2 lg:grid-cols-4"
          stagger={0.06}
        >
          {ab.features.map((feature) => (
            <StaggerItem key={feature.title} className="bg-pb-secondary p-6">
              <h3 className="font-display text-base font-semibold text-pb-text">{feature.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-pb-muted">{feature.description}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>
    </section>
  );
}
