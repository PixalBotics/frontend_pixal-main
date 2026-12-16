'use client';

import type { ComponentType, KeyboardEvent, MouseEvent } from 'react';
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';

import { ArrowRightIcon } from './ui/Icons';
import { projectPath } from '@/lib/slug';

/** Desktop: hover reveal. Touch: tap to open panel. */
function usePrefersHoverReveal(): boolean {
  return useSyncExternalStore(
    (onStoreChange) => {
      if (typeof window === 'undefined') return () => {};
      const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
      mq.addEventListener('change', onStoreChange);
      return () => mq.removeEventListener('change', onStoreChange);
    },
    () => window.matchMedia('(hover: hover) and (pointer: fine)').matches,
    () => true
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

const ease = [0.16, 1, 0.3, 1] as const;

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
  const prefersHover = usePrefersHoverReveal();
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (prefersHover) setOpen(false);
  }, [prefersHover]);

  const handleCardClick = useCallback(
    (e: MouseEvent) => {
      if (prefersHover) return;
      if ((e.target as HTMLElement).closest('a')) return;
      setOpen((v) => !v);
    },
    [prefersHover]
  );

  const handleCardKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (prefersHover) return;
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      setOpen((v) => !v);
    },
    [prefersHover]
  );

  const revealed = prefersHover ? undefined : open;
  const detailHint = prefersHover ? 'Hover to explore' : open ? 'Tap to close' : 'Tap to explore';

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 36, filter: 'blur(6px)' }}
      animate={
        isInView || reduceMotion
          ? { opacity: 1, y: 0, filter: 'blur(0px)' }
          : { opacity: 0, y: 36, filter: 'blur(6px)' }
      }
      transition={{ duration: 0.65, delay: Math.min(index * 0.07, 0.35), ease }}
      tabIndex={prefersHover ? undefined : 0}
      aria-expanded={prefersHover ? undefined : open}
      aria-label={
        prefersHover
          ? `${project.name}, hover for project details`
          : open
            ? `${project.name}, details shown`
            : `${project.name}, tap for details`
      }
      onClick={handleCardClick}
      onKeyDown={handleCardKeyDown}
      className={`group relative isolate min-w-0 outline-none focus-visible:ring-2 focus-visible:ring-pb-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-pb-bg ${
        !prefersHover ? 'cursor-pointer touch-manipulation' : ''
      }`}
    >
      <div
        className={`relative flex h-[min(88vw,460px)] flex-col overflow-hidden rounded-sm border border-pb-border bg-pb-secondary transition-[border-color,box-shadow] duration-300 ease-out sm:h-[440px] ${
          open || prefersHover
            ? 'group-hover:border-pb-accent/45 group-hover:shadow-[0_24px_60px_-28px_rgba(118,87,246,0.45)]'
            : ''
        } ${open ? 'border-pb-accent/45 shadow-[0_24px_60px_-28px_rgba(118,87,246,0.45)]' : ''}`}
      >
        {/* Media */}
        <div className="relative min-h-0 flex-1 overflow-hidden bg-pb-bg">
          <Image
            src={imageSrc}
            alt={project.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className={`object-cover object-center transition-transform duration-700 ease-out will-change-transform ${
              reduceMotion
                ? ''
                : prefersHover
                  ? 'group-hover:scale-[1.06]'
                  : open
                    ? 'scale-[1.06]'
                    : 'scale-100'
            }`}
            priority={imagePriority}
            unoptimized={typeof imageSrc === 'string' && imageSrc.startsWith('http')}
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-pb-bg via-pb-bg/35 to-transparent"
            aria-hidden
          />
          <div
            className={`pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,color-mix(in_srgb,var(--pb-accent)_28%,transparent),transparent_55%)] transition-opacity duration-500 ${
              prefersHover ? 'opacity-0 group-hover:opacity-100' : open ? 'opacity-100' : 'opacity-40'
            }`}
            aria-hidden
          />

          <div className="absolute left-4 top-4 z-[1] flex items-center gap-2">
            <span className="rounded-full border border-white/15 bg-pb-bg/55 px-2.5 py-1 font-mono text-[10px] tabular-nums text-pb-text backdrop-blur-md">
              {num}
            </span>
          </div>
        </div>

        {/* Base caption */}
        <div className="relative z-[1] shrink-0 border-t border-pb-border/80 bg-pb-secondary/95 px-4 py-3.5 backdrop-blur-sm sm:px-5 sm:py-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h3 className="line-clamp-2 font-display text-base font-semibold leading-snug text-pb-text sm:text-lg">
                {project.name}
              </h3>
              <p className="mt-1 text-xs text-pb-muted">{detailHint}</p>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-pb-border bg-pb-surface text-pb-accent transition-colors duration-300 group-hover:border-pb-accent/40">
              <Icon size={18} />
            </div>
          </div>
        </div>

        {/* Reveal panel — slides up (transform only) */}
        <div
          className={`absolute inset-x-0 bottom-0 z-[2] flex max-h-[72%] flex-col border-t border-pb-accent/30 bg-pb-secondary/95 p-5 backdrop-blur-xl transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] sm:p-6 ${
            prefersHover
              ? 'translate-y-[calc(100%-0.25rem)] group-hover:translate-y-0'
              : open
                ? 'translate-y-0'
                : 'translate-y-[calc(100%-0.25rem)]'
          } ${reduceMotion ? 'duration-0' : ''}`}
          aria-hidden={revealed === false}
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-pb-accent">Overview</p>
          <p className="mt-2 line-clamp-5 text-sm leading-relaxed text-pb-muted sm:text-[0.95rem]">
            {descriptionPreview}
          </p>
          <Link
            href={projectPath(project)}
            onClick={(e) => e.stopPropagation()}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-pb-accent py-3 text-sm font-medium text-white transition-colors hover:bg-[color-mix(in_srgb,var(--pb-accent)_88%,black)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pb-accent"
          >
            <span>View project</span>
            <ArrowRightIcon size={16} className="opacity-95" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
