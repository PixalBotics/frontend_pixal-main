'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import PageHero from '@/components/PageHero';
import ProjectDetailGallery from '@/components/projects/ProjectDetailGallery';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { projectsApi, type Project, getProjectDisplayImage } from '@/api';
import { getAssetUrl, getDisplayImageUrl } from '@/api/config';
import EmptyState from '@/components/ui/EmptyState';
import Button from '@/components/ui/Button';
import Reveal from '@/components/ui/Reveal';
import { ArrowLeftIcon } from '@/components/ui/Icons';
import { images } from '@/images';

gsap.registerPlugin(ScrollTrigger, useGSAP);

function formatDate(s: string) {
  try {
    return new Date(s).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return s;
  }
}

function dekFromHtml(html: string | undefined, max = 140): string {
  if (!html) return '';
  const text = html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}

function getProjectImage(project: Project) {
  const url = getProjectDisplayImage(project);
  if (url) return url;
  return images.robots.solution1;
}

interface Props {
  id: string;
  initialProject: Project | null;
}

const ease = [0.16, 1, 0.3, 1] as const;

export default function ProjectDetailClient({ id, initialProject }: Props) {
  const [project, setProject] = useState<Project | null>(initialProject);
  const [loading, setLoading] = useState(!initialProject);
  const [notFound, setNotFound] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const coverCopyRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (initialProject) return;
    projectsApi
      .getById(id)
      .then((res) => {
        setProject(res.data?.project ?? null);
        setNotFound(!res.data?.project);
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id, initialProject]);

  useGSAP(
    () => {
      const hero = heroRef.current;
      if (!hero || reduceMotion) return;
      const media = hero.querySelector('[data-case-media]');
      const copy = coverCopyRef.current;
      if (media) {
        gsap.to(media, {
          yPercent: 12,
          ease: 'none',
          scrollTrigger: {
            trigger: hero,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.65,
          },
        });
      }
      if (copy) {
        gsap.fromTo(
          copy,
          { opacity: 0, y: 36 },
          {
            opacity: 1,
            y: 0,
            duration: 0.95,
            ease: 'power3.out',
            delay: 0.08,
          }
        );
      }
    },
    { dependencies: [project?._id, reduceMotion, loading], revertOnUpdate: true }
  );

  const dek = useMemo(
    () => (project ? dekFromHtml(project.description) : ''),
    [project]
  );

  if (loading) {
    return (
      <main className="min-h-[70vh] overflow-x-clip bg-pb-bg">
        <div className="h-[min(92vh,920px)] w-full animate-pulse bg-pb-surface" />
      </main>
    );
  }

  if (notFound || !project) {
    return (
      <>
        <PageHero
          title="Project Not Found"
          description="The project you are looking for does not exist."
          badge="Project"
          topic="backend"
        />
        <section className="w-full border-b border-pb-border bg-pb-bg py-16">
          <div className="container mx-auto px-4">
            <EmptyState message="This project does not exist or was removed." showSubtitle={false} />
            <div className="mt-6 text-center">
              <Link href="/projects">
                <Button variant="outline" size="sm">
                  <ArrowLeftIcon className="mr-2" size={16} />
                  Back to Projects
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </>
    );
  }

  const imageSrc = getProjectImage(project);
  const coverOnlyUrl = getDisplayImageUrl(project);
  const galleryUrls = (project.images ?? [])
    .map((p) => getAssetUrl(p))
    .filter(Boolean)
    .filter((url) => !coverOnlyUrl || url !== coverOnlyUrl);

  return (
    <main className="project-magazine overflow-x-clip bg-pb-bg text-pb-text">
      <a
        href="#project-story"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-pb-surface focus:px-3 focus:py-2 focus:text-sm focus:text-pb-text focus:outline-none focus-visible:ring-2 focus-visible:ring-pb-accent focus-visible:ring-offset-2 focus-visible:ring-offset-pb-bg"
      >
        Skip to project story
      </a>

      <header className="absolute inset-x-0 top-0 z-30">
        <div className="mx-auto flex min-w-0 max-w-[1800px] items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-10">
          <Link
            href="/projects"
            className="group inline-flex min-w-0 max-w-full shrink items-center gap-2 rounded-sm border border-white/15 bg-black/35 px-3 py-2 text-sm font-medium text-white/90 backdrop-blur-md transition-[color,border-color,background-color] duration-200 hover:border-white/30 hover:bg-black/50 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-pb-accent focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
          >
            <ArrowLeftIcon
              className="transition-transform duration-300 group-hover:-translate-x-0.5"
              size={16}
            />
            All projects
          </Link>
          <Link
            href="/contact"
            className="hidden rounded-sm border border-white/15 bg-black/35 px-3 py-2 text-sm font-medium text-white/90 backdrop-blur-md transition-[color,border-color,background-color] duration-200 hover:border-white/30 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-pb-accent focus-visible:ring-offset-2 focus-visible:ring-offset-transparent sm:inline-flex"
          >
            Start a project
          </Link>
        </div>
      </header>

      {/* Magazine cover — full-bleed photographic plate */}
      <section
        ref={heroRef}
        className="project-magazine__cover relative isolate min-h-[min(92vh,920px)] overflow-hidden"
        aria-labelledby="project-cover-title"
      >
        <div data-case-media className="absolute inset-0 will-change-transform">
          <Image
            src={imageSrc}
            alt={project.name}
            fill
            priority
            className="object-cover object-center scale-[1.06]"
            sizes="100vw"
            unoptimized={typeof imageSrc === 'string' && imageSrc.startsWith('http')}
          />
        </div>
        <div className="project-magazine__ink pointer-events-none absolute inset-0" aria-hidden />
        <div
          ref={coverCopyRef}
          className="relative z-10 flex min-h-[min(92vh,920px)] flex-col justify-end px-4 pb-14 pt-28 sm:px-6 sm:pb-16 md:px-10 md:pb-20 lg:pb-24"
          style={reduceMotion ? undefined : { opacity: 0 }}
        >
          <div className="mx-auto w-full max-w-[1800px]">
            <p className="text-sm text-white/70">{formatDate(project.createdAt)}</p>
            <h1
              id="project-cover-title"
              className="mt-3 max-w-[18ch] min-w-0 break-words font-display text-[clamp(2.35rem,6.2vw,4.75rem)] font-semibold leading-[0.98] tracking-tight text-white sm:mt-4"
            >
              {project.name}
            </h1>
            {dek ? (
              <p className="mt-5 max-w-[36rem] text-base leading-relaxed text-white/80 sm:text-lg">
                {dek}
              </p>
            ) : null}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-sm bg-pb-accent px-5 py-3 text-sm font-medium text-white transition-[opacity,transform] duration-200 hover:opacity-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black/40"
              >
                Hire us for similar work
              </Link>
              {galleryUrls.length > 0 ? (
                <a
                  href="#project-plates"
                  className="inline-flex items-center justify-center rounded-sm border border-white/25 bg-white/5 px-5 py-3 text-sm font-medium text-white/90 backdrop-blur-sm transition-[background-color,border-color] duration-200 hover:border-white/40 hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black/40"
                >
                  View the spreads
                </a>
              ) : (
                <a
                  href="#project-story"
                  className="inline-flex items-center justify-center rounded-sm border border-white/25 bg-white/5 px-5 py-3 text-sm font-medium text-white/90 backdrop-blur-sm transition-[background-color,border-color] duration-200 hover:border-white/40 hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black/40"
                >
                  Read the story
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Editorial story column */}
      <section
        id="project-story"
        className="project-magazine__story relative border-b border-pb-border bg-pb-bg"
      >
        <div className="project-magazine__paper pointer-events-none absolute inset-0" aria-hidden />
        <div className="relative mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20 md:py-24 lg:px-8">
          <Reveal>
            <p className="text-sm text-pb-muted">About this project</p>
            <h2 className="mt-2 min-w-0 break-words font-display text-3xl font-semibold tracking-tight text-pb-text sm:text-4xl">
              Story and scope
            </h2>
            <div className="mt-4 h-px w-16 bg-pb-accent" aria-hidden />
          </Reveal>
          <Reveal delay={80} className="mt-8">
            {project.description ? (
              <div
                className="rich-content project-overview-content text-[1.08rem] leading-[1.85] text-pb-muted"
                dangerouslySetInnerHTML={{ __html: project.description }}
              />
            ) : (
              <p className="text-pb-muted">No description available.</p>
            )}
          </Reveal>
        </div>
      </section>

      {galleryUrls.length > 0 ? (
        <section id="project-plates" className="relative bg-pb-bg pb-8 pt-4 sm:pb-12 sm:pt-6">
          <div className="mx-auto max-w-[1800px] px-4 sm:px-6 lg:px-10">
            <Reveal>
              <p className="text-sm text-pb-muted">Project photography</p>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-pb-text sm:text-3xl">
                Spreads
              </h2>
            </Reveal>
          </div>
          <div className="mt-8 sm:mt-10">
            <ProjectDetailGallery projectName={project.name} urls={galleryUrls} />
          </div>
        </section>
      ) : null}

      <motion.div
        initial={reduceMotion ? false : { opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.45, ease }}
        className="border-t border-pb-border bg-pb-secondary/40 px-4 py-14 sm:px-6 sm:py-16"
      >
        <div className="mx-auto flex max-w-3xl flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-pb-text">
              Build the next chapter with us
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-pb-muted">
              Tell us about your product, timeline, and the outcome you need.
            </p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link
              href="/contact"
              className="inline-flex items-center justify-center rounded-sm bg-pb-accent px-5 py-3 text-sm font-medium text-white transition-opacity duration-200 hover:opacity-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-pb-accent focus-visible:ring-offset-2 focus-visible:ring-offset-pb-bg"
            >
              Contact
            </Link>
            <Link
              href="/projects"
              className="inline-flex items-center justify-center gap-2 rounded-sm border border-pb-border bg-pb-surface px-5 py-3 text-sm font-medium text-pb-text transition-[border-color,background-color] duration-200 hover:border-pb-accent/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-pb-accent focus-visible:ring-offset-2 focus-visible:ring-offset-pb-bg"
            >
              <ArrowLeftIcon size={16} />
              All projects
            </Link>
          </div>
        </div>
      </motion.div>
    </main>
  );
}
