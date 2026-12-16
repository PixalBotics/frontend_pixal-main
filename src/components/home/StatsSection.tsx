'use client';

import React from 'react';
import siteContent from '@/data/site-content.json';
import Container from '@/components/ui/Container';
import { Stagger, StaggerItem } from '@/components/ui/FadeIn';
import AmbientGlow from '@/components/ui/AmbientGlow';

const stats = siteContent.hero.stats;

export default function StatsSection() {
  return (
    <section className="relative overflow-hidden border-b border-pb-border bg-pb-secondary py-16 sm:py-20">
      <AmbientGlow tone="accent" side="center" />
      <Container className="relative z-10">
        <Stagger className="grid grid-cols-2 gap-10 lg:grid-cols-4 lg:gap-8" stagger={0.08}>
          {stats.map((stat) => (
            <StaggerItem key={stat.label} className="border-l border-pb-border pl-5 sm:pl-6">
              <p
                className="font-display font-semibold tracking-tight text-pb-text"
                style={{ fontSize: 'var(--text-h2)' }}
              >
                {stat.value}
              </p>
              <p className="mt-3 text-pb-muted" style={{ fontSize: 'var(--text-label)' }}>
                {stat.label}
              </p>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>
    </section>
  );
}
