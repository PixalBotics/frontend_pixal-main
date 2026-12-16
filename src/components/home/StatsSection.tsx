'use client';

import React from 'react';
import siteContent from '@/data/site-content.json';
import Container from '@/components/ui/Container';
import { Stagger, StaggerItem } from '@/components/ui/FadeIn';
import AmbientGlow from '@/components/ui/AmbientGlow';

const stats = siteContent.hero.stats;

export default function StatsSection() {
  return (
    <section className="relative overflow-hidden border-b border-pb-border bg-pb-secondary py-14 sm:py-16">
      <AmbientGlow tone="accent" side="center" />
      <Container className="relative z-10">
        <Stagger className="grid grid-cols-2 gap-8 lg:grid-cols-4 lg:gap-6" stagger={0.08}>
          {stats.map((stat) => (
            <StaggerItem key={stat.label} className="border-l border-pb-border pl-4 sm:pl-5">
              <p className="font-display text-3xl font-semibold tracking-tight text-pb-text sm:text-4xl">
                {stat.value}
              </p>
              <p className="mt-2 text-sm text-pb-muted">{stat.label}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>
    </section>
  );
}
