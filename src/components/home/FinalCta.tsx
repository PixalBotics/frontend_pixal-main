'use client';

import React from 'react';
import Link from 'next/link';
import Container from '@/components/ui/Container';
import Button from '@/components/ui/Button';
import FadeIn from '@/components/ui/FadeIn';
import AmbientGlow from '@/components/ui/AmbientGlow';

export default function FinalCta() {
  return (
    <section className="relative overflow-hidden border-b border-pb-border bg-pb-secondary py-20 sm:py-24 lg:py-28">
      <AmbientGlow tone="mixed" side="both" />
      <Container className="relative z-10">
        <FadeIn className="mx-auto max-w-3xl text-center">
          <p className="mb-4 font-mono text-xs uppercase tracking-[0.22em] text-pb-accent">
            Next step
          </p>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-pb-text sm:text-4xl lg:text-5xl">
            Have an idea? Let&apos;s engineer it.
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-pb-muted sm:text-lg">
            Tell us what you&apos;re building. We&apos;ll help you shape the product, choose the stack,
            and ship with confidence.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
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
