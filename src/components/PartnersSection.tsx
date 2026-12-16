'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import siteContent from '@/data/site-content.json';
import Container from '@/components/ui/Container';
import SectionHeading from '@/components/ui/SectionHeading';
import FadeIn, { Stagger, StaggerItem } from '@/components/ui/FadeIn';
import AmbientGlow from '@/components/ui/AmbientGlow';
import { getTechBrandColor } from '@/data/tech-brand-colors';

const { partnersSection: ps } = siteContent;

function coloredLogoUrl(logoUrl: string, brandColor: string) {
  if (!logoUrl.includes('cdn.simpleicons.org')) return logoUrl;
  const hex = brandColor.replace('#', '');
  const base = logoUrl.split('?')[0].replace(/\/$/, '');
  const parts = base.split('/');
  const slug = parts[parts.length - 1];
  if (!slug) return logoUrl;
  return `https://cdn.simpleicons.org/${slug}/${hex}`;
}

export default function PartnersSection() {
  const [currentSet, setCurrentSet] = useState(0);
  const [hovered, setHovered] = useState<string | null>(null);
  const allPartners = ps.partnerSets;
  const partners = allPartners[currentSet] ?? [];
  const totalSets = allPartners.length;

  useEffect(() => {
    if (totalSets <= 1 || hovered) return;
    const interval = setInterval(() => {
      setCurrentSet((prev) => (prev + 1) % totalSets);
    }, 6000);
    return () => clearInterval(interval);
  }, [totalSets, hovered]);

  return (
    <section className="pb-section relative overflow-hidden border-b border-pb-border bg-pb-secondary">
      <AmbientGlow tone="blue" side="right" />
      <Container className="relative z-10">
        <FadeIn>
          <SectionHeading
            eyebrow="Technology"
            title={ps.title}
            description={ps.subtitle}
          />
        </FadeIn>

        <Stagger
          key={currentSet}
          className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-card)] border border-pb-border bg-pb-border sm:grid-cols-3 lg:grid-cols-6"
          stagger={0.05}
        >
          {partners.map((partner) => {
            const brand = getTechBrandColor(partner.name);
            const isHovered = hovered === partner.name;
            const src = coloredLogoUrl(partner.logoUrl, brand);

            return (
              <StaggerItem key={`${currentSet}-${partner.name}`}>
                <div
                  onMouseEnter={() => setHovered(partner.name)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(partner.name)}
                  onBlur={() => setHovered(null)}
                  tabIndex={0}
                  className="group relative flex h-full cursor-pointer flex-col items-center justify-center gap-3 bg-pb-bg px-4 py-8 text-center outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-pb-accent/50"
                  style={{
                    backgroundColor: isHovered
                      ? `color-mix(in srgb, ${brand} 8%, #09090d)`
                      : undefined,
                  }}
                >
                  <div
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
                    style={{
                      background: `radial-gradient(circle at 50% 35%, ${brand}22, transparent 65%)`,
                    }}
                    aria-hidden
                  />

                  <div
                    className={`relative h-9 w-9 transition-all duration-300 ${
                      isHovered
                        ? 'scale-110 opacity-100 grayscale-0'
                        : 'opacity-70 grayscale invert'
                    }`}
                    style={
                      isHovered
                        ? {
                            filter: `drop-shadow(0 0 10px ${brand}aa) drop-shadow(0 0 22px ${brand}55)`,
                          }
                        : undefined
                    }
                  >
                    <Image
                      src={isHovered ? src : partner.logoUrl}
                      alt={partner.name}
                      fill
                      sizes="36px"
                      className="object-contain"
                      unoptimized
                    />
                  </div>

                  <div className="relative z-[1]">
                    <p
                      className="text-sm font-medium text-pb-text transition-colors duration-300"
                      style={isHovered ? { color: brand } : undefined}
                    >
                      {partner.name}
                    </p>
                    <p className="mt-1 text-xs text-pb-muted">{partner.description}</p>
                  </div>
                </div>
              </StaggerItem>
            );
          })}
        </Stagger>

        {totalSets > 1 && (
          <FadeIn delay={0.15} className="mt-8 flex items-center justify-center gap-2">
            {allPartners.map((_, index) => (
              <button
                key={index}
                type="button"
                onClick={() => setCurrentSet(index)}
                aria-label={`Show technology set ${index + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  index === currentSet ? 'w-8 bg-pb-accent' : 'w-1.5 bg-pb-border hover:bg-pb-muted'
                }`}
              />
            ))}
          </FadeIn>
        )}
      </Container>
    </section>
  );
}
