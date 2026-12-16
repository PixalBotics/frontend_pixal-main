'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import siteContent from '@/data/site-content.json';
import { HOME_FAQS } from '@/lib/seo';
import Container from './ui/Container';
import SectionHeading from './ui/SectionHeading';
import Button from './ui/Button';
import FadeIn, { Stagger, StaggerItem } from './ui/FadeIn';
import AmbientGlow from './ui/AmbientGlow';

const fs = siteContent.faqSection;

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="relative overflow-hidden border-b border-pb-border bg-pb-bg py-16 sm:py-20 lg:py-24">
      <AmbientGlow tone="mixed" side="center" />
      <Container className="relative z-10">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <FadeIn className="lg:col-span-5">
            <SectionHeading
              eyebrow={fs.badge}
              title={fs.title}
              description={fs.subtitle}
            />
            <div className="mt-8 rounded-sm border border-pb-border bg-pb-secondary p-6">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-pb-accent">
                {fs.sideBadge}
              </p>
              <h3 className="mt-3 font-display text-xl font-semibold text-pb-text">
                {fs.sideTitle}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-pb-muted">{fs.sideBody}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href={fs.contactCta.href}>
                  <Button size="sm" showArrow>
                    {fs.contactCta.label}
                  </Button>
                </Link>
                <Link href={fs.bookingCta.href}>
                  <Button size="sm" variant="outline">
                    {fs.bookingCta.label}
                  </Button>
                </Link>
              </div>
            </div>
          </FadeIn>

          <Stagger className="space-y-3 lg:col-span-7" stagger={0.05}>
            {HOME_FAQS.map((faq, index) => {
              const open = openIndex === index;
              return (
                <StaggerItem key={faq.question}>
                  <div
                    className={`overflow-hidden rounded-sm border transition-colors ${
                      open ? 'border-pb-accent/40 bg-pb-secondary' : 'border-pb-border bg-pb-secondary/50'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenIndex(open ? null : index)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                      aria-expanded={open}
                    >
                      <span className="text-sm font-medium text-pb-text sm:text-base">
                        {faq.question}
                      </span>
                      <span
                        className={`font-mono text-pb-accent transition-transform ${
                          open ? 'rotate-45' : ''
                        }`}
                        aria-hidden
                      >
                        +
                      </span>
                    </button>
                    {open && (
                      <div className="border-t border-pb-border px-5 pb-5 pt-4 text-sm leading-relaxed text-pb-muted sm:px-6">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                </StaggerItem>
              );
            })}
          </Stagger>
        </div>
      </Container>
    </section>
  );
}
