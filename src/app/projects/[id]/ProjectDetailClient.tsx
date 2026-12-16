'use client';

import React, { useEffect, useState } from 'react';
import PageHero from '@/components/PageHero';
import ProjectDetailGallery from '@/components/projects/ProjectDetailGallery';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { projectsApi, type Project, getProjectDisplayImage } from '@/api';
import { getAssetUrl, getDisplayImageUrl } from '@/api/config';
import EmptyState from '@/components/ui/EmptyState';
import Button from '@/components/ui/Button';
import { ArrowLeftIcon } from '@/components/ui/Icons';
import { images } from '@/images';

function formatDate(s: string) {
  try {
    return new Date(s).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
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

export default function ProjectDetailClient({ id, initialProject }: Props) {
  const [project, setProject] = useState<Project | null>(initialProject);
  const [loading, setLoading] = useState(!initialProject);
  const [notFound, setNotFound] = useState(false);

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

  if (loading) {
    return (
      <main className="min-h-[70vh] overflow-x-hidden bg-pb-bg">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="mb-8 h-4 w-40 animate-pulse rounded-full bg-pb-surface" />
          <div className="relative overflow-hidden rounded-sm border border-pb-border bg-pb-secondary">
            <div className="aspect-[16/10] min-h-[220px] w-full animate-pulse bg-pb-surface" />
          </div>
          <div className="mx-auto mt-14 max-w-3xl space-y-3">
            <div className="h-5 w-48 animate-pulse rounded bg-pb-surface" />
            <div className="h-4 w-full animate-pulse rounded bg-pb-secondary" />
            <div className="h-4 w-full animate-pulse rounded bg-pb-secondary" />
          </div>
        </div>
      </main>
    );
  }

  if (notFound || !project) {
    return (
      <>
        <PageHero title="Project Not Found" description="The project you are looking for does not exist." badge="Project" topic="backend" />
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
    <main className="overflow-x-hidden bg-pb-bg text-pb-text">
      <header className="sticky top-0 z-30 border-b border-pb-border bg-pb-bg/80 backdrop-blur-xl">
        <div className="mx-auto flex min-w-0 max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:gap-4 sm:px-6 lg:px-8">
          <Link
            href="/projects"
            className="group inline-flex min-w-0 max-w-full shrink items-center gap-2 rounded-full border border-pb-border bg-pb-surface px-2.5 py-1.5 text-xs font-medium text-pb-muted transition hover:border-pb-accent/40 hover:text-pb-text sm:px-3 sm:text-sm"
          >
            <ArrowLeftIcon className="transition-transform group-hover:-translate-x-0.5" size={16} />
            All projects
          </Link>
          <span className="hidden font-mono text-xs font-medium uppercase tracking-[0.2em] text-pb-muted sm:inline">Case study</span>
        </div>
      </header>

      <section className="relative">
        <div className="relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen max-w-[100vw]">
          <div className="relative mx-auto h-[min(70vh,880px)] min-h-[220px] w-full max-w-[1800px] sm:h-[min(78vh,880px)] sm:min-h-[280px] md:min-h-[360px]">
            <Image
              src={imageSrc}
              alt={project.name}
              fill
              priority
              className="object-cover object-center"
              sizes="100vw"
              unoptimized={typeof imageSrc === 'string' && imageSrc.startsWith('http')}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-pb-bg via-pb-bg/50 to-pb-bg/30" />
            <div className="absolute inset-0 bg-gradient-to-r from-pb-bg/80 via-transparent to-pb-bg/40" />
          </div>
        </div>
        <div className="relative z-10 mx-auto -mt-20 max-w-4xl px-4 pb-12 text-center sm:-mt-32 sm:pb-16 md:-mt-40 md:pb-20 lg:pb-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
          >
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.4em] text-pb-accent">Selected work</p>
            <h1 className="mt-3 break-words text-balance font-display text-2xl font-semibold leading-[1.15] tracking-tight text-pb-text sm:mt-4 sm:text-4xl md:text-5xl lg:text-6xl xl:text-[3.5rem]">
              {project.name}
            </h1>
            <p className="mt-4 text-sm tabular-nums text-pb-muted">{formatDate(project.createdAt)}</p>
          </motion.div>
        </div>
      </section>

      <div className="relative border-t border-pb-border bg-pb-bg pb-14 pt-5 sm:pb-20 sm:pt-8 md:pb-28 md:pt-10">
        <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 flex-col gap-10 sm:gap-12 lg:grid lg:grid-cols-12 lg:items-start lg:gap-12 xl:gap-16">
            <motion.article
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
              className={`project-overview-article relative order-1 min-w-0 w-full max-w-full overflow-hidden rounded-sm border border-pb-border bg-pb-secondary px-4 py-7 sm:px-8 sm:py-10 md:px-9 md:py-11 ${
                galleryUrls.length > 0 ? 'lg:col-span-5' : 'lg:col-span-12 lg:mx-auto lg:max-w-3xl'
              }`}
            >
              <div className="relative">
                <div className="mb-7 flex flex-wrap items-start justify-between gap-4 border-b border-pb-border pb-6">
                  <div className="flex min-w-0 flex-1 items-start gap-3 sm:gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-sm border border-pb-border bg-pb-surface text-pb-accent">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                        <path d="M8 7h8M8 11h6" />
                      </svg>
                    </div>
                    <div className="min-w-0">
                      <p className="inline-flex items-center rounded-full border border-pb-border bg-pb-surface px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.22em] text-pb-accent">
                        Overview
                      </p>
                      <h2 className="mt-3 font-display text-lg font-semibold tracking-tight text-pb-text sm:text-xl md:text-2xl">About this project</h2>
                      <p className="mt-2 max-w-full text-sm leading-relaxed text-pb-muted sm:max-w-sm">Story, scope, and what we shipped.</p>
                    </div>
                  </div>
                </div>
                {project.description ? (
                  <div
                    className="rich-content project-overview-content text-[1.0625rem] leading-[1.82] text-pb-muted sm:text-[1.07rem]"
                    dangerouslySetInnerHTML={{ __html: project.description }}
                  />
                ) : (
                  <p className="text-pb-muted">No description available.</p>
                )}
              </div>
            </motion.article>

            {galleryUrls.length > 0 ? (
              <div className="order-2 min-w-0 w-full lg:col-span-7">
                <ProjectDetailGallery projectName={project.name} urls={galleryUrls} />
              </div>
            ) : null}
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15, duration: 0.45 }}
            className="mt-10 flex justify-center px-1 sm:mt-14 md:mt-16"
          >
            <Link
              href="/projects"
              className="inline-flex w-full max-w-md items-center justify-center gap-2 rounded-full border border-pb-border bg-pb-surface px-5 py-3 text-sm font-medium text-pb-text transition hover:border-pb-accent/40 sm:w-auto sm:max-w-none sm:px-6"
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
