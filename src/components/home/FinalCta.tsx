'use client';

import React from 'react';
import Link from 'next/link';
import Container from '@/components/ui/Container';
import Button from '@/components/ui/Button';
import FadeIn from '@/components/ui/FadeIn';
import AmbientGlow from '@/components/ui/AmbientGlow';

export default function FinalCta() {
  return (
    <section className="pb-section relative overflow-hidden border-b border-pb-border bg-pb-secondary">
      <AmbientGlow tone="mixed" side="both" />
      <Container className="relative z-10">
        <FadeIn className="mx-auto max-w-4xl text-center">
          <p className="pb-section-label">Next step</p>
          <h2
            className="font-display font-semibold tracking-tight text-pb-text"
            style={{ fontSize: 'var(--text-h2)' }}
          >
            Have an idea? Let&apos;s engineer it.
          </h2>
          <p
            className="mx-auto mt-5 max-w-2xl leading-relaxed text-pb-muted"
            style={{ fontSize: 'var(--text-lead)' }}
          >
            Tell us what you&apos;re building. We&apos;ll help you shape the product, choose the stack,
            and ship with confidence.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Link href="/contact">
              <Button size="lg" showArrow>
                Start a Conversation
              </Button>
            </Link>
            <Link href="/booking">
              <Button variant="outline" size="lg">
                Book a Session
              </Button>
            </Link>
          </div>
        </FadeIn>
      </Container>
    </section>
  );
}
