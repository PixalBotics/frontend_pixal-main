'use client';

import React, { useEffect, useRef, useState } from 'react';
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
import AmbientGlow from '@/components/ui/AmbientGlow';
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
      if (!media) return;
      gsap.to(media, {
        yPercent: 14,
        ease: 'none',
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.7,
        },
      });
    },
    { dependencies: [project?._id, reduceMotion, loading], revertOnUpdate: true }
  );

  if (loading) {
    return (
      <main className="min-h-[70vh] overflow-x-clip bg-pb-bg">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="mb-8 h-4 w-40 animate-pulse rounded-full bg-pb-surface" />
          <div className="relative aspect-[16/10] min-h-[220px] w-full animate-pulse overflow-hidden rounded-sm border border-pb-border bg-pb-surface" />
        </div>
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
    <main className="overflow-x-clip bg-pb-bg text-pb-text">
      <header className="sticky top-0 z-30 border-b border-pb-border bg-pb-bg/75 backdrop-blur-xl">
        <div className="mx-auto flex min-w-0 max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:gap-4 sm:px-6 lg:px-8">
          <Link
            href="/projects"
            className="group inline-flex min-w-0 max-w-full shrink items-center gap-2 rounded-full border border-pb-border bg-pb-surface/80 px-2.5 py-1.5 text-xs font-medium text-pb-muted transition-colors hover:border-pb-accent/40 hover:text-pb-text sm:px-3 sm:text-sm"
          >
            <ArrowLeftIcon
              className="transition-transform duration-300 group-hover:-translate-x-0.5"
              size={16}
            />
            All projects
          </Link>
          <span className="hidden text-xs text-pb-muted sm:inline">Case study</span>
        </div>
      </header>

      <section ref={heroRef} className="relative overflow-hidden">
        <AmbientGlow tone="mixed" side="both" />
        <div className="relative mx-auto h-[min(72vh,820px)] min-h-[240px] w-full max-w-[1800px] overflow-hidden sm:min-h-[300px] md:min-h-[380px]">
          <div data-case-media className="absolute inset-0 will-change-transform">
            <Image
              src={imageSrc}
              alt={project.name}
              fill
              priority
              className="object-cover object-center"
              sizes="100vw"
              unoptimized={typeof imageSrc === 'string' && imageSrc.startsWith('http')}
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-pb-bg via-pb-bg/55 to-pb-bg/25" />
          <div className="absolute inset-0 bg-gradient-to-r from-pb-bg/75 via-transparent to-pb-bg/35" />
        </div>

        <div className="relative z-10 mx-auto -mt-24 max-w-4xl px-4 pb-14 text-center sm:-mt-32 sm:pb-16 md:-mt-40 md:pb-20">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease }}
          >
            <p className="text-xs text-pb-accent">Selected work</p>
            <h1 className="mt-3 min-w-0 break-words text-balance font-display text-3xl font-semibold leading-[1.1] tracking-tight text-pb-text sm:mt-4 sm:text-5xl md:text-6xl lg:text-[3.4rem]">
              {project.name}
            </h1>
            <p className="mt-4 text-sm tabular-nums text-pb-muted">
              {formatDate(project.createdAt)}
            </p>
          </motion.div>
        </div>
      </section>

      <div className="relative border-t border-pb-border bg-pb-bg pb-16 pt-8 sm:pb-24 sm:pt-12">
        <AmbientGlow tone="blue" side="left" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 flex-col gap-10 sm:gap-12 lg:grid lg:grid-cols-12 lg:items-start lg:gap-12 xl:gap-16">
            <motion.article
              initial={reduceMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease, delay: 0.08 }}
              className={`relative order-1 min-w-0 w-full max-w-full overflow-hidden rounded-sm border border-pb-border bg-pb-secondary/80 px-5 py-8 backdrop-blur-sm sm:px-8 sm:py-10 md:px-9 md:py-11 ${
                galleryUrls.length > 0
                  ? 'lg:col-span-5'
                  : 'lg:col-span-12 lg:mx-auto lg:max-w-3xl'
              }`}
            >
              <div
                className="pointer-events-none absolute -right-8 -top-8 h-40 w-40 rounded-full bg-[color-mix(in_srgb,var(--pb-accent)_18%,transparent)] blur-3xl"
                aria-hidden
              />
              <div className="relative">
                <p className="text-xs text-pb-accent">About this project</p>
                <h2 className="mt-2 font-display text-xl font-semibold tracking-tight text-pb-text sm:text-2xl">
                  Story and scope
                </h2>
                <div className="mt-4 h-px w-14 bg-pb-accent" />
                {project.description ? (
                  <div
                    className="rich-content project-overview-content mt-6 text-[1.05rem] leading-[1.8] text-pb-muted"
                    dangerouslySetInnerHTML={{ __html: project.description }}
                  />
                ) : (
                  <p className="mt-6 text-pb-muted">No description available.</p>
                )}
              </div>
            </motion.article>

            {galleryUrls.length > 0 ? (
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease, delay: 0.14 }}
                className="order-2 min-w-0 w-full lg:col-span-7"
              >
                <ProjectDetailGallery projectName={project.name} urls={galleryUrls} />
              </motion.div>
            ) : null}
          </div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.4 }}
            className="mt-12 flex justify-center sm:mt-16"
          >
            <Link
              href="/projects"
              className="inline-flex w-full max-w-md items-center justify-center gap-2 rounded-full border border-pb-border bg-pb-surface px-5 py-3 text-sm font-medium text-pb-text transition-colors hover:border-pb-accent/40 sm:w-auto sm:max-w-none sm:px-6"
            >
              <ArrowLeftIcon size={16} />
              Back to all projects
            </Link>
          </motion.div>
        </div>
      </div>
    </main>
  );
}
