'use client';

import type { ComponentType, KeyboardEvent, MouseEvent } from 'react';
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';

import { ArrowRightIcon } from './ui/Icons';
import { projectPath } from '@/lib/slug';

/** Desktop / trackpad: CSS hover flip. Touch phones: tap to flip (hover is unreliable). */
function usePrefersHoverFlip(): boolean {
  return useSyncExternalStore(
    (onStoreChange) => {
      if (typeof window === 'undefined') return () => {};
      const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
      mq.addEventListener('change', onStoreChange);
      return () => mq.removeEventListener('change', onStoreChange);
    },
    () => window.matchMedia('(hover: hover) and (pointer: fine)').matches,
    () => true,
  );
}

export function projectDescriptionPreview(description: string | undefined, maxLen = 140): string {
  if (!description) return 'No description.';
  const plain = description.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  if (!plain) return 'No description.';
  return plain.slice(0, maxLen) + (plain.length > maxLen ? '...' : '');
}

type IconComponent = ComponentType<{ className?: string; size?: number }>;

export interface ProjectFlipCardProps {
  project: { _id: string; name: string };
  imageSrc: string;
  index: number;
  isInView: boolean;
  gradient?: string;
  Icon: IconComponent;
  descriptionPreview: string;
  imagePriority?: boolean;
}

const flipEase = [0.23, 1, 0.32, 1] as const;

export default function ProjectFlipCard({
  project,
  imageSrc,
  index,
  isInView,
  Icon,
  descriptionPreview,
  imagePriority,
}: ProjectFlipCardProps) {
  const num = String(index + 1).padStart(2, '0');
  const prefersHoverFlip = usePrefersHoverFlip();
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    if (prefersHoverFlip) setFlipped(false);
  }, [prefersHoverFlip]);

  const handleCardClick = useCallback(
    (e: MouseEvent) => {
      if (prefersHoverFlip) return;
      if ((e.target as HTMLElement).closest('a')) return;
      setFlipped((f) => !f);
    },
    [prefersHoverFlip],
  );

  const handleCardKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (prefersHoverFlip) return;
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      setFlipped((f) => !f);
    },
    [prefersHoverFlip],
  );

  const detailHint = prefersHoverFlip ? 'Hover for details' : 'Tap for details';

  return (
    <motion.article
      initial={{ opacity: 0, y: 40 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.55, delay: index * 0.08, ease: flipEase }}
      tabIndex={prefersHoverFlip ? undefined : 0}
      aria-expanded={prefersHoverFlip ? undefined : flipped}
      aria-label={
        prefersHoverFlip
          ? `${project.name}, hover to see project details`
          : flipped
            ? `${project.name}, details shown, tap to go back`
            : `${project.name}, tap to see project details`
      }
      onClick={handleCardClick}
      onKeyDown={handleCardKeyDown}
      className={`group relative h-[min(90vw,480px)] bg-transparent sm:h-[450px] outline-none [perspective:1000px] focus-visible:ring-2 focus-visible:ring-pb-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-pb-bg ${!prefersHoverFlip ? 'cursor-pointer touch-manipulation' : ''}`}
    >
      {/* Classic in-place flip — same pattern as .flip-card-inner */}
      <div
        className={`relative h-full w-full text-center [transform-style:preserve-3d] transition-transform duration-[800ms] ease-in-out ${
          prefersHoverFlip
            ? 'group-hover:[transform:rotateY(180deg)]'
            : flipped
              ? '[transform:rotateY(180deg)]'
              : '[transform:rotateY(0deg)]'
        }`}
      >
        {/* Front */}
        <div
          className="absolute inset-0 flex flex-col overflow-hidden rounded-sm border border-pb-border bg-pb-secondary shadow-[0_8px_14px_rgba(0,0,0,0.2)] [-webkit-backface-visibility:hidden] [backface-visibility:hidden]"
        >
          <div className="flex shrink-0 items-center justify-between border-b border-pb-border bg-pb-surface/50 px-4 py-2.5 text-left sm:px-5">
            <div className="rounded-full border border-pb-border bg-pb-surface px-3 py-1 text-xs font-medium text-pb-accent">
              Project
            </div>
            <span className="font-mono text-xs font-medium tabular-nums text-pb-muted">{num}</span>
          </div>

          <div className="relative min-h-0 flex-1 overflow-hidden bg-pb-bg">
            <Image
              src={imageSrc}
              alt={project.name}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover object-center"
              priority={imagePriority}
              unoptimized={typeof imageSrc === 'string' && imageSrc.startsWith('http')}
            />
          </div>

          <div className="shrink-0 border-t border-pb-border bg-pb-secondary/95 px-4 py-3 text-left backdrop-blur-sm sm:px-5 sm:py-3.5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 font-display text-base font-semibold leading-snug text-pb-text sm:text-lg">
                  {project.name}
                </p>
                <p className="mt-1 text-xs text-pb-muted">{detailHint}</p>
              </div>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-pb-border bg-pb-surface text-pb-accent">
                <Icon size={18} />
              </div>
            </div>
          </div>
        </div>

        {/* Back — pre-rotated so hover rotateY(180) reveals it in place */}
        <div
          className="absolute inset-0 flex flex-col overflow-hidden rounded-sm border border-pb-accent/40 bg-pb-secondary p-6 text-left shadow-[0_8px_14px_rgba(0,0,0,0.2)] sm:p-7 [-webkit-backface-visibility:hidden] [backface-visibility:hidden] [transform:rotateY(180deg)]"
        >
          <div className="pointer-events-none absolute right-5 top-5 opacity-[0.08]">
            <Icon className="text-pb-text" size={100} />
          </div>
          <div className="relative flex min-h-0 flex-1 flex-col">
            <p className="font-mono text-xs font-medium uppercase tracking-wide text-pb-accent">Overview</p>
            <h3 className="mt-2 font-display text-xl font-semibold leading-tight text-pb-text sm:text-2xl">
              {project.name}
            </h3>
            <div className="mt-3 h-px w-12 shrink-0 bg-pb-accent" />
            <p className="mt-4 line-clamp-8 flex-1 overflow-hidden text-sm leading-relaxed text-pb-muted sm:text-base">
              {descriptionPreview}
            </p>
            <Link
              href={projectPath(project)}
              onClick={(e) => e.stopPropagation()}
              className="mt-5 flex w-full shrink-0 items-center justify-center gap-2 rounded-full bg-pb-accent py-3 text-sm font-medium text-white transition hover:bg-[#6849e8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pb-accent"
            >
              <span>View project</span>
              <ArrowRightIcon size={16} className="opacity-95" />
            </Link>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
