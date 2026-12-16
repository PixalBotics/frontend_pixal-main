'use client';

import React, { useState, type ComponentType } from 'react';
import { SiLinkedin, SiTrustpilot } from 'react-icons/si';
import Container from '@/components/ui/Container';
import FadeIn from '@/components/ui/FadeIn';
import AmbientGlow from '@/components/ui/AmbientGlow';

type IconProps = { className?: string; size?: number };

/** Clutch brand mark (Simple Icons path) — CDN was failing */
function ClutchIcon({ className = '', size = 18 }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      fill="currentColor"
      aria-hidden
    >
      <path d="M0.638 12.05c0.108.043.226.066.343.066h8.463c.188 0 .36-.105.447-.273l2.047-4.008c.105-.206-.045-.45-.277-.45H8.038l3.573-6.798c.1-.19-.04-.42-.256-.42H5.668c-.147 0-.282.078-.356.205L.09 10.99c-.158.272.08.603.387.603.055 0 .11-.01.161-.03zm13.61 11.95c.146 0 .282-.078.356-.205l5.22-9.983c.158-.302-.08-.668-.424-.668h-3.982l-2.595 4.97c-.1.19.04.42.256.42h4.164l-3.573 6.822c-.1.19.04.42.256.42h.322z" />
    </svg>
  );
}

function ManifestIcon({ className = '', size = 18 }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      fill="currentColor"
      aria-hidden
    >
      <path d="M4 4h6v6H4V4zm10 0h6v6h-6V4zM4 14h6v6H4v-6zm10 0h6v6h-6v-6z" />
    </svg>
  );
}

const profiles: Array<{
  label: string;
  href: string;
  color: string;
  Icon: ComponentType<IconProps>;
}> = [
  {
    label: 'Clutch',
    href: 'https://clutch.co/profile/pixalbotics',
    color: '#FF3D2E',
    Icon: ClutchIcon,
  },
  {
    label: 'Trustpilot',
    href: 'https://www.trustpilot.com/review/pixalbotics.com',
    color: '#00B67A',
    Icon: SiTrustpilot,
  },
  {
    label: 'The Manifest',
    href: 'https://themanifest.com/company/pixalbotics',
    color: '#7657F6',
    Icon: ManifestIcon,
  },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/company/pixalbotics',
    color: '#0A66C2',
    Icon: SiLinkedin,
  },
];

export default function TrustSection() {
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <section className="relative overflow-hidden border-b border-pb-border bg-pb-bg py-10 sm:py-12">
      <AmbientGlow tone="blue" side="left" />
      <Container className="relative z-10">
        <FadeIn className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-pb-muted">
            Verified presence
          </p>
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-4 sm:gap-x-8">
            {profiles.map((item) => {
              const isHovered = hovered === item.label;
              const Icon = item.Icon;
              return (
                <li key={item.label}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onMouseEnter={() => setHovered(item.label)}
                    onMouseLeave={() => setHovered(null)}
                    onFocus={() => setHovered(item.label)}
                    onBlur={() => setHovered(null)}
                    className="group inline-flex items-center gap-2.5 text-sm font-medium text-pb-muted transition-colors hover:text-pb-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pb-accent/50"
                    style={isHovered ? { color: item.color } : undefined}
                  >
                    <Icon
                      size={18}
                      className="shrink-0 transition-all duration-300"
                      style={
                        isHovered
                          ? {
                              color: item.color,
                              filter: `drop-shadow(0 0 8px ${item.color}88)`,
                            }
                          : { color: 'currentColor' }
                      }
                    />
                    <span>{item.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </FadeIn>
      </Container>
    </section>
  );
}
