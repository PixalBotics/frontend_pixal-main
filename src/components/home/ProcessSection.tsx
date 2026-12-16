'use client';

import React from 'react';
import Container from '@/components/ui/Container';
import SectionHeading from '@/components/ui/SectionHeading';
import FadeIn, { Stagger, StaggerItem } from '@/components/ui/FadeIn';
import AmbientGlow from '@/components/ui/AmbientGlow';

const steps = [
  {
    id: '01',
    title: 'Discovery',
    description:
      'We clarify goals, constraints, users, and success metrics before a single line of code is written.',
  },
  {
    id: '02',
    title: 'Planning',
    description:
      'Scope, architecture, and delivery milestones are defined so every stakeholder stays aligned.',
  },
  {
    id: '03',
    title: 'Design & Development',
    description:
      'Product design and engineering move together in reviewable increments with continuous feedback.',
  },
  {
    id: '04',
    title: 'Testing',
    description:
      'Quality checks, performance validation, and edge-case coverage protect reliability at launch.',
  },
  {
    id: '05',
    title: 'Deployment & Support',
    description:
      'We ship confidently, monitor closely, and stay engaged for iteration, support, and scale.',
  },
];

export default function ProcessSection() {
  return (
    <section className="relative overflow-hidden border-b border-pb-border bg-pb-bg py-16 sm:py-20 lg:py-24">
      <AmbientGlow tone="mixed" side="left" />
      <Container className="relative z-10">
        <FadeIn>
          <SectionHeading
            eyebrow="08 / Process"
            title="A clear path from idea to production."
            description="Structured delivery without process theater — every stage exists to reduce risk and raise quality."
          />
        </FadeIn>

        <Stagger
          className="mt-12 grid gap-px overflow-hidden rounded-sm border border-pb-border bg-pb-border sm:grid-cols-2 lg:grid-cols-5"
          stagger={0.07}
          delay={0.05}
        >
          {steps.map((step) => (
            <StaggerItem key={step.id} className="bg-pb-secondary p-6 sm:p-7">
              <p className="font-mono text-xs tracking-[0.18em] text-pb-accent">{step.id}</p>
              <h3 className="mt-4 font-display text-lg font-semibold text-pb-text">{step.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-pb-muted">{step.description}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>
    </section>
  );
}
