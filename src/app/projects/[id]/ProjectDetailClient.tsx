'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import PageHero from '@/components/PageHero';
import ProjectDetailGallery from '@/components/projects/ProjectDetailGallery';
import DeviceMock from '@/components/projects/DeviceMock';
import { projectsApi, type Project, getProjectDisplayImage } from '@/api';
import { getAssetUrl, getDisplayImageUrl } from '@/api/config';
import EmptyState from '@/components/ui/EmptyState';
import Button from '@/components/ui/Button';
import Container from '@/components/ui/Container';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  ClockIcon,
  SparklesIcon,
  UsersIcon,
  ZapIcon,
} from '@/components/ui/Icons';
import { images } from '@/images';
import {
  extractMetrics,
  inferCategory,
  inferHighlights,
  inferProblems,
  inferTech,
  projectSummary,
  PROJECT_STATUSES,
} from '@/lib/projectMeta';
import { PB_DURATION, PB_EASE } from '@/lib/motion';

type TabId = 'overview' | 'features' | 'tech' | 'process' | 'challenges' | 'results';

const TABS: Array<{ id: TabId; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'features', label: 'Features' },
  { id: 'tech', label: 'Tech Stack' },
  { id: 'process', label: 'Process' },
  { id: 'challenges', label: 'Challenges' },
  { id: 'results', label: 'Results' },
];

const PROCESS_STEPS = [
  { title: 'Discover', body: 'Map goals, users, and constraints with the client team.' },
  { title: 'Design', body: 'Shape UX flows and UI systems that match the product story.' },
  { title: 'Build', body: 'Ship iteratively with clean architecture and solid QA.' },
  { title: 'Launch', body: 'Deploy, measure, and support the product in production.' },
];

function formatDate(s: string) {
  try {
    return new Date(s).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
    });
  } catch {
    return s;
  }
}

function getProjectImage(project: Project) {
  return getProjectDisplayImage(project) || images.robots.solution1;
}

interface Props {
  id: string;
  initialProject: Project | null;
}

export default function ProjectDetailClient({ id, initialProject }: Props) {
  const [project, setProject] = useState<Project | null>(initialProject);
  const [loading, setLoading] = useState(!initialProject);
  const [notFound, setNotFound] = useState(false);
  const [slide, setSlide] = useState(0);
  const [tab, setTab] = useState<TabId>('overview');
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

  const slides = useMemo(() => {
    if (!project) return [] as string[];
    const cover = getProjectImage(project);
    const coverOnlyUrl = getDisplayImageUrl(project);
    const gallery = (project.images ?? [])
      .map((p) => getAssetUrl(p))
      .filter(Boolean)
      .filter((url) => !coverOnlyUrl || url !== coverOnlyUrl);
    return [cover, ...gallery].filter(Boolean);
  }, [project]);

  useEffect(() => {
    setSlide(0);
  }, [project?._id]);

  if (loading) {
    return (
      <>
        <PageHero title="Loading..." description="" breadcrumb="Projects" />
        <main className="min-h-[50vh] overflow-x-clip bg-pb-bg">
          <div className="mx-auto max-w-7xl px-4 py-8">
            <div className="h-[320px] animate-pulse rounded-[1.5rem] bg-pb-surface" />
          </div>
        </main>
      </>
    );
  }

  if (notFound || !project) {
    return (
      <>
        <PageHero
          title="Project Not Found"
          description="The project you are looking for does not exist."
          badge="Project"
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

  const dek = projectSummary(project, 180);
  const category = inferCategory(project);
  const tech = inferTech(project);
  const features = inferHighlights(project);
  const problems = inferProblems(project);
  const metrics = extractMetrics(project);
  const processSteps = project.processSteps?.length
    ? project.processSteps
    : PROCESS_STEPS;
  const statusLabel =
    PROJECT_STATUSES.find((s) => s.value === project.status)?.label ?? 'Delivered';
  const demoHref = project.liveDemoUrl?.trim() || '/contact';
  const siteHref = project.websiteUrl?.trim() || '/booking';
  const demoExternal = /^https?:\/\//i.test(demoHref);
  const siteExternal = /^https?:\/\//i.test(siteHref);
  const activeSrc = slides[slide] ?? getProjectImage(project);
  const galleryUrls = slides.slice(1);

  const go = (dir: -1 | 1) => {
    if (slides.length < 2) return;
    setSlide((s) => (s + dir + slides.length) % slides.length);
  };

  const resultCards =
    metrics.length > 0
      ? metrics
      : [
          { value: 'Shipped', label: 'Production delivery' },
          { value: formatDate(project.createdAt), label: 'Case study dated' },
          { value: category, label: 'Product focus' },
        ];

  return (
    <>
      <PageHero
        title={project.name}
        description={dek || undefined}
        breadcrumb={project.name}
      />
      <main className="overflow-x-clip bg-pb-bg text-pb-text">
      <Container className="pb-8 pt-2 sm:pb-12 sm:pt-4">
        {/* Showcase */}
        <motion.section
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: PB_DURATION.slow, ease: PB_EASE }}
          className="grid min-w-0 gap-8 overflow-hidden rounded-[var(--radius-card)] border border-pb-border bg-pb-secondary/60 p-5 sm:p-7 lg:grid-cols-[1.15fr_0.95fr] lg:gap-10"
        >
          <div className="relative min-w-0">
            <div className="relative overflow-hidden rounded-[var(--radius-card-inner)] border border-pb-border bg-pb-bg p-4 sm:p-6">
              <DeviceMock imageSrc={activeSrc} name={project.name} />
              {slides.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => go(-1)}
                    className="absolute left-3 top-1/2 z-30 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur-sm transition hover:bg-black/70"
                    aria-label="Previous image"
                  >
                    <ArrowLeftIcon size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => go(1)}
                    className="absolute right-3 top-1/2 z-30 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur-sm transition hover:bg-black/70"
                    aria-label="Next image"
                  >
                    <ArrowRightIcon size={16} />
                  </button>
                </>
              )}
            </div>
            {slides.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                {slides.map((src, i) => (
                  <button
                    key={`${src}-${i}`}
                    type="button"
                    onClick={() => setSlide(i)}
                    className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border transition ${
                      i === slide
                        ? 'border-pb-accent ring-1 ring-pb-accent/50'
                        : 'border-pb-border opacity-70 hover:opacity-100'
                    }`}
                    aria-label={`Show image ${i + 1}`}
                  >
                    <Image
                      src={src}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="80px"
                      unoptimized={src.startsWith('http')}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex min-w-0 flex-col justify-center">
            <span className="inline-flex max-w-full w-fit truncate rounded-full bg-pb-accent/20 px-3 py-1 text-xs font-medium text-pb-accent">
              {category}
            </span>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href={demoHref}
                {...(demoExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                <Button showArrow>Live Demo</Button>
              </Link>
              <Link
                href={siteHref}
                {...(siteExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                <Button variant="outline">Visit Website</Button>
              </Link>
            </div>

            <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                {
                  label: 'Client',
                  value: project.client?.trim() || 'Confidential',
                  Icon: UsersIcon,
                },
                {
                  label: 'Duration',
                  value: project.duration?.trim() || 'Custom',
                  Icon: ClockIcon,
                },
                {
                  label: 'Team Size',
                  value: project.teamSize?.trim() || 'Dedicated',
                  Icon: SparklesIcon,
                },
                {
                  label: 'Status',
                  value: statusLabel,
                  Icon: CheckIcon,
                  ok: project.status !== 'planned',
                },
              ].map(({ label, value, Icon, ok }) => (
                <div
                  key={label}
                  className="min-w-0 rounded-xl border border-pb-border bg-pb-bg/50 px-3 py-3"
                >
                  <dt className="flex items-center gap-1.5 text-[11px] text-pb-muted">
                    <Icon size={12} className={`shrink-0 ${ok ? 'text-emerald-400' : 'text-pb-accent'}`} />
                    {label}
                  </dt>
                  <dd
                    className={`mt-1 break-words text-sm font-medium ${
                      ok ? 'text-emerald-400' : 'text-pb-text'
                    }`}
                    style={{ overflowWrap: 'anywhere' }}
                    title={value}
                  >
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </motion.section>

        {/* Tabs */}
        <div className="mt-8 overflow-x-auto">
          <div
            role="tablist"
            aria-label="Project sections"
            className="inline-flex min-w-full gap-1 rounded-2xl border border-pb-border bg-pb-secondary p-1 sm:min-w-0"
          >
            {TABS.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(t.id)}
                  className={`whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-medium transition sm:px-4 ${
                    active
                      ? 'bg-pb-accent text-white'
                      : 'text-pb-muted hover:text-pb-text'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab panels */}
        <section className="mt-8 grid min-w-0 gap-8 lg:grid-cols-[1.2fr_0.9fr]">
          <div className="min-w-0 space-y-6">
            {tab === 'overview' && (
              <>
                <article className="min-w-0 overflow-hidden rounded-[var(--radius-card)] border border-pb-border bg-pb-secondary/50 p-5 sm:p-6">
                  <h2 className="font-display text-xl font-semibold text-white">Project Overview</h2>
                  {project.description ? (
                    <div
                      className="project-overview-content rich-content mt-4 min-w-0 text-base leading-relaxed text-pb-muted"
                      dangerouslySetInnerHTML={{ __html: project.description }}
                    />
                  ) : (
                    <p className="mt-4 text-pb-muted">No description available.</p>
                  )}
                </article>
                <article className="min-w-0 overflow-hidden rounded-[var(--radius-card)] border border-pb-border bg-pb-secondary/50 p-5 sm:p-6">
                  <h2 className="font-display text-xl font-semibold text-white">The Problem</h2>
                  <ul className="mt-4 space-y-2">
                    {problems.map((p) => (
                      <li key={p} className="flex min-w-0 gap-2 break-words text-sm text-pb-muted">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-pb-accent" />
                        <span className="min-w-0" style={{ overflowWrap: 'anywhere' }}>{p}</span>
                      </li>
                    ))}
                  </ul>
                </article>
                <article className="min-w-0 overflow-hidden rounded-[var(--radius-card)] border border-pb-accent/30 bg-pb-accent/10 p-5 sm:p-6">
                  <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-white">
                    <ZapIcon size={20} className="shrink-0 text-pb-accent" />
                    Our Solution
                  </h2>
                  <p
                    className="mt-3 break-words text-sm leading-relaxed text-pb-muted sm:text-base"
                    style={{ overflowWrap: 'anywhere' }}
                  >
                    {project.solution?.trim() ||
                      `We engineered ${project.name} as a focused product experience — clear UX, solid architecture, and delivery that holds up in production.`}
                  </p>
                </article>
              </>
            )}

            {tab === 'features' && (
              <article className="min-w-0 overflow-hidden rounded-[var(--radius-card)] border border-pb-border bg-pb-secondary/50 p-5 sm:p-6">
                <h2 className="font-display text-xl font-semibold text-white">Key Features</h2>
                <ul className="mt-5 space-y-3">
                  {features.map((f) => (
                    <li key={f} className="flex min-w-0 gap-3 break-words text-sm text-pb-muted sm:text-base">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-pb-accent text-white">
                        <CheckIcon size={12} />
                      </span>
                      <span className="min-w-0" style={{ overflowWrap: 'anywhere' }}>{f}</span>
                    </li>
                  ))}
                </ul>
              </article>
            )}

            {tab === 'tech' && (
              <article className="min-w-0 overflow-hidden rounded-[var(--radius-card)] border border-pb-border bg-pb-secondary/50 p-5 sm:p-6">
                <h2 className="font-display text-xl font-semibold text-white">Technology Stack</h2>
                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {tech.map((t) => (
                    <div
                      key={t}
                      className="flex min-w-0 flex-col items-center gap-2 rounded-xl border border-pb-border bg-pb-bg/60 px-3 py-4 text-center"
                    >
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-pb-accent/15 font-display text-sm font-semibold text-pb-accent">
                        {t.slice(0, 2)}
                      </span>
                      <span className="w-full break-words text-sm text-pb-text" style={{ overflowWrap: 'anywhere' }}>
                        {t}
                      </span>
                    </div>
                  ))}
                </div>
              </article>
            )}

            {tab === 'process' && (
              <article className="min-w-0 overflow-hidden rounded-[var(--radius-card)] border border-pb-border bg-pb-secondary/50 p-5 sm:p-6">
                <h2 className="font-display text-xl font-semibold text-white">Delivery Process</h2>
                <ol className="mt-5 space-y-4">
                  {processSteps.map((step, i) => (
                    <li key={`${step.title}-${i}`} className="flex min-w-0 gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-pb-accent text-sm font-semibold text-white">
                        {i + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="break-words font-medium text-white">{step.title}</p>
                        <p className="mt-1 break-words text-sm text-pb-muted" style={{ overflowWrap: 'anywhere' }}>
                          {step.body}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </article>
            )}

            {tab === 'challenges' && (
              <article className="min-w-0 overflow-hidden rounded-[var(--radius-card)] border border-pb-border bg-pb-secondary/50 p-5 sm:p-6">
                <h2 className="font-display text-xl font-semibold text-white">Challenges</h2>
                <ul className="mt-5 space-y-3">
                  {problems.map((p) => (
                    <li
                      key={p}
                      className="break-words rounded-xl border border-pb-border bg-pb-bg/40 px-4 py-3 text-sm text-pb-muted"
                      style={{ overflowWrap: 'anywhere' }}
                    >
                      {p}
                    </li>
                  ))}
                </ul>
              </article>
            )}

            {tab === 'results' && (
              <article className="min-w-0 overflow-hidden rounded-[var(--radius-card)] border border-pb-border bg-pb-secondary/50 p-5 sm:p-6">
                <h2 className="font-display text-xl font-semibold text-white">Results</h2>
                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  {resultCards.map((r) => (
                    <div
                      key={`${r.value}-${r.label}`}
                      className="min-w-0 rounded-xl border border-pb-border bg-pb-bg/50 p-4"
                    >
                      <p
                        className="break-words font-display text-2xl font-semibold text-pb-accent"
                        style={{ overflowWrap: 'anywhere' }}
                      >
                        {r.value}
                      </p>
                      <p className="mt-1 break-words text-sm text-pb-muted">{r.label}</p>
                    </div>
                  ))}
                </div>
              </article>
            )}
          </div>

          {/* Sticky side panel mirrors mock right column */}
          <aside className="min-w-0 space-y-6 lg:sticky lg:top-24 lg:self-start">
            <div className="min-w-0 overflow-hidden rounded-[var(--radius-card)] border border-pb-border bg-pb-secondary/50 p-5 sm:p-6">
              <h2 className="font-display text-lg font-semibold text-white">Key Features</h2>
              <ul className="mt-4 space-y-3">
                {features.slice(0, 5).map((f) => (
                  <li key={f} className="flex min-w-0 gap-2.5 text-sm text-pb-muted">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-pb-accent text-white">
                      <CheckIcon size={12} />
                    </span>
                    <span className="min-w-0 break-words" style={{ overflowWrap: 'anywhere' }}>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="min-w-0 overflow-hidden rounded-[var(--radius-card)] border border-pb-border bg-pb-secondary/50 p-5 sm:p-6">
              <h2 className="font-display text-lg font-semibold text-white">Technology Stack</h2>
              <div className="mt-4 grid grid-cols-2 gap-2">
                {tech.map((t) => (
                  <div
                    key={t}
                    className="min-w-0 break-words rounded-lg border border-pb-border bg-pb-bg/50 px-3 py-2 text-center text-xs text-pb-text"
                    style={{ overflowWrap: 'anywhere' }}
                  >
                    {t}
                  </div>
                ))}
              </div>
            </div>
            <div className="min-w-0 overflow-hidden rounded-[var(--radius-card)] border border-pb-border bg-pb-secondary/50 p-5 sm:p-6">
              <h2 className="font-display text-lg font-semibold text-white">Results</h2>
              <div className="mt-4 space-y-2">
                {resultCards.map((r) => (
                  <div
                    key={`side-${r.value}-${r.label}`}
                    className="flex min-w-0 items-start justify-between gap-3 rounded-lg border border-pb-border bg-pb-bg/40 px-3 py-2"
                  >
                    <span className="min-w-0 break-words text-xs text-pb-muted">{r.label}</span>
                    <span
                      className="max-w-[55%] shrink-0 break-words text-right text-sm font-semibold text-pb-accent"
                      style={{ overflowWrap: 'anywhere' }}
                    >
                      {r.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </section>

        {galleryUrls.length > 0 && (
          <section className="mt-14">
            <h2 className="font-display text-2xl font-semibold text-white">Gallery</h2>
            <div className="mt-6">
              <ProjectDetailGallery projectName={project.name} urls={galleryUrls} />
            </div>
          </section>
        )}

        <div className="mt-14 flex min-w-0 flex-col gap-4 overflow-hidden rounded-[var(--radius-card)] border border-pb-border bg-pb-secondary/40 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h2 className="break-words font-display text-xl font-semibold text-white" style={{ overflowWrap: 'anywhere' }}>
              Build something like {project.name}
            </h2>
            <p className="mt-1 text-sm text-pb-muted">Tell us your goals — we&apos;ll shape the delivery plan.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/contact">
              <Button showArrow>Contact</Button>
            </Link>
            <Link href="/projects">
              <Button variant="outline">
                <ArrowLeftIcon size={16} />
                All projects
              </Button>
            </Link>
          </div>
        </div>
      </Container>
    </main>
    </>
  );
}
