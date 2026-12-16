'use client';

type GlowTone = 'accent' | 'blue' | 'mixed';
type GlowSide = 'left' | 'right' | 'center' | 'both';

type AmbientGlowProps = {
  tone?: GlowTone;
  side?: GlowSide;
  className?: string;
};

/**
 * Soft brand ambient light for section backgrounds.
 * Opacity + blur only; pointer-events none; reduced-motion keeps static glow.
 */
export default function AmbientGlow({
  tone = 'mixed',
  side = 'right',
  className = '',
}: AmbientGlowProps) {
  return (
    <div
      className={`pb-ambient-glow pb-ambient-glow--${tone} pb-ambient-glow--${side} ${className}`}
      aria-hidden
    />
  );
}
