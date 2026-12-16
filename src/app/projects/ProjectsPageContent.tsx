'use client';

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { FiSearch } from 'react-icons/fi';
import { images } from '@/images';
import DeviceMock from '@/components/projects/DeviceMock';
import PageHero from '@/components/PageHero';
import {
  ArrowRightIcon,
  CheckIcon,
  ZapIcon,
} from '@/components/ui/Icons';
import Button from '@/components/ui/Button';
import Container from '@/components/ui/Container';
import EmptyState from '@/components/ui/EmptyState';
import ListPagination from '@/components/ui/ListPagination';
import { projectsApi, type Project, getProjectDisplayImage } from '@/api';
import { useRefetchOnWindowFocus } from '@/hooks';
import { type PaginationMeta } from '@/lib/pagination';
import { projectPath } from '@/lib/slug';
import { PB_DURATION, PB_EASE } from '@/lib/motion';
import {
  PROJECT_FILTERS,
  inferCategory,
  inferFilterId,
  inferHighlights,
  inferTech,
  projectSummary,
} from '@/lib/projectMeta';

const PAGE_SIZE = 8;
const FILTERS = PROJECT_FILTERS;

function getProjectImage(project: Project, index: number) {
  const url = getProjectDisplayImage(project);
  if (url) return url;
  const fallbacks = [
    images.robots.solution1,
    images.robots.solution2,
    images.robots.solution3,
    images.robots.solution4,
    images.robots.unlockPotential,
    images.robots.smartRetail,
  ];
  return fallbacks[index % fallbacks.length];
}

function ProjectsPageInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const pageFromUrl = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);
  const qFromUrl = searchParams.get('q') || '';
  const filterFromUrl = searchParams.get('filter') || 'all';

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [searchInput, setSearchInput] = useState(qFromUrl);
  const [activeFilter, setActiveFilter] = useState(filterFromUrl);
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-80px' });
  const reduceMotion = useReducedMotion();
  const skipScrollRef = useRef(true);

  const setQuery = useCallback(
    (next: { page?: number; q?: string; filter?: string }) => {
      const params = new URLSearchParams(searchParams.toString());
      const page = next.page ?? pageFromUrl;
      const q = next.q ?? qFromUrl;
      const filter = next.filter ?? activeFilter;
      if (page <= 1) params.delete('page');
      else params.set('page', String(page));
      if (!q) params.delete('q');
      else params.set('q', q);
      if (!filter || filter === 'all') params.delete('filter');
      else params.set('filter', filter);
      const qs = params.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams, pageFromUrl, qFromUrl, activeFilter]
  );

  const fetchProjects = useCallback(() => {
    setLoading(true);
    projectsApi
      .getAll({
        page: pageFromUrl,
        limit: PAGE_SIZE,
        sortBy: '-createdAt',
        search: qFromUrl || undefined,
      })
      .then((res) => {
        const list = res.data?.projects ?? [];
        if (list.length === 0 && pageFromUrl > 1) {
          setQuery({ page: 1 });
          return;
        }
        setProjects(list);
        setPagination(res.pagination ?? null);
      })
      .catch(() => {
        setProjects([]);
        setPagination(null);
      })
      .finally(() => setLoading(false));
  }, [pageFromUrl, qFromUrl, setQuery]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  useRefetchOnWindowFocus(fetchProjects);

  useEffect(() => {
    setSearchInput(qFromUrl);
  }, [qFromUrl]);

  useEffect(() => {
    setActiveFilter(filterFromUrl);
  }, [filterFromUrl]);

  useEffect(() => {
    if (skipScrollRef.current) {
      skipScrollRef.current = false;
      return;
    }
    sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [pageFromUrl]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      if (searchInput === qFromUrl) return;
      setQuery({ page: 1, q: searchInput.trim() });
    }, 350);
    return () => window.clearTimeout(t);
  }, [searchInput, qFromUrl, setQuery]);

  const visibleProjects = useMemo(() => {
    if (activeFilter === 'all') return projects;
    return projects.filter((p) => inferFilterId(p) === activeFilter);
  }, [projects, activeFilter]);

  const featured =
    projects.find((p) => p.featured) ?? projects[0];
  const featuredImage = featured ? getProjectImage(featured, 0) : images.robots.solution1;

  return (
    <>
      <PageHero
        title="Projects & Case Studies"
        description="Explore software, AI, and growth products we ship for teams that need reliable delivery — from first prototype to production scale."
        breadcrumb="Projects"
      />

      {/* Featured */}
      {featured && !loading && (
        <section className="relative border-b border-pb-border bg-pb-bg py-12 sm:py-16">
          <Container>
            <div className="overflow-hidden rounded-[1.5rem] border border-pb-border bg-gradient-to-br from-pb-secondary via-[#14141c] to-[#1a1428]">
              <div className="grid gap-8 p-6 lg:grid-cols-[1.05fr_1.15fr_0.9fr] lg:gap-6 lg:p-8">
                <div className="relative min-h-[240px] lg:min-h-[280px]">
                  <DeviceMock imageSrc={featuredImage} name={featured.name} compact />
                </div>

                <div className="flex flex-col justify-center">
                  <span className="inline-flex w-fit rounded-full bg-pb-accent/20 px-3 py-1 text-xs font-medium text-pb-accent">
                    {inferCategory(featured)}
                  </span>
                  <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                    {featured.name}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-pb-muted sm:text-base">
                    {projectSummary(featured, 180)}
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {inferTech(featured).map((tech) => (
                      <span
                        key={tech}
                        className="inline-flex items-center rounded-full border border-pb-border bg-pb-bg/60 px-3 py-1 text-xs text-pb-text"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Link href={projectPath(featured)}>
                      <Button showArrow>View Case Study</Button>
                    </Link>
                    <Link
                      href={featured.liveDemoUrl?.trim() || '/contact'}
                      {...(/^https?:\/\//i.test(featured.liveDemoUrl || '')
                        ? { target: '_blank', rel: 'noopener noreferrer' }
                        : {})}
                    >
                      <Button variant="outline">Live Demo</Button>
                    </Link>
                  </div>
                </div>

                <aside className="rounded-2xl border border-pb-border/80 bg-pb-bg/40 p-5 backdrop-blur-sm">
                  <h3 className="font-display text-lg font-semibold text-white">
                    Project Highlights
                  </h3>
                  <ul className="mt-4 space-y-3">
                    {inferHighlights(featured).map((item) => (
                      <li key={item} className="flex gap-2.5 text-sm text-pb-muted">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-pb-accent text-white">
                          <CheckIcon size={12} />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </aside>
              </div>
            </div>
          </Container>
        </section>
      )}

      {/* All projects */}
      <section
        ref={sectionRef}
        className="relative w-full overflow-hidden border-b border-pb-border bg-pb-bg py-14 sm:py-20"
      >
        <Container className="relative z-10">
          <div className="mb-8 flex flex-col gap-4 lg:mb-10 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                All Projects
              </h2>
              <p className="mt-2 text-sm text-pb-muted">Filter by type or search the portfolio.</p>
            </div>
            <div className="relative w-full max-w-xs">
              <FiSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-pb-muted" />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search projects..."
                className="w-full rounded-full border border-pb-border bg-pb-secondary py-2.5 pl-10 pr-4 text-sm text-pb-text outline-none transition focus:border-pb-accent/50"
                aria-label="Search projects"
              />
            </div>
          </div>

          <div className="mb-8 flex flex-wrap gap-2">
            {FILTERS.map((filter) => {
              const active = activeFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => {
                    setActiveFilter(filter.id);
                    setQuery({ page: 1, filter: filter.id });
                  }}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                    active
                      ? 'bg-pb-accent text-white'
                      : 'border border-pb-border bg-pb-secondary text-pb-muted hover:border-pb-accent/40 hover:text-pb-text'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 text-pb-muted">
              <div className="mb-3 h-10 w-10 animate-spin rounded-full border-2 border-pb-border border-t-pb-accent" />
              <p>Loading projects...</p>
            </div>
          ) : visibleProjects.length === 0 ? (
            <EmptyState message="No projects match these filters." />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {visibleProjects.map((project, index) => {
                  const imageSrc = getProjectImage(project, index);
                  const tech = inferTech(project);
                  return (
                    <motion.article
                      key={project._id}
                      initial={reduceMotion ? false : { opacity: 0, y: 28 }}
                      animate={
                        isInView || reduceMotion
                          ? { opacity: 1, y: 0 }
                          : { opacity: 0, y: 28 }
                      }
                      transition={{
                        duration: 0.55,
                        delay: Math.min(index * 0.05, 0.3),
                        ease: PB_EASE,
                      }}
                      className="group flex flex-col overflow-hidden rounded-2xl border border-pb-border bg-pb-secondary transition hover:border-pb-accent/40"
                    >
                      <Link
                        href={projectPath(project)}
                        className="relative aspect-[16/11] overflow-hidden bg-pb-bg"
                      >
                        <Image
                          src={imageSrc}
                          alt={project.name}
                          fill
                          className="object-cover transition duration-500 group-hover:scale-[1.04]"
                          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
                          priority={index < 4}
                          unoptimized={
                            typeof imageSrc === 'string' && imageSrc.startsWith('http')
                          }
                        />
                        <div
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a0618]/85 via-transparent to-transparent"
                          aria-hidden
                        />
                      </Link>
                      <div className="flex flex-1 flex-col p-4 sm:p-5">
                        <span className="inline-flex w-fit rounded-full bg-pb-accent/15 px-2.5 py-0.5 text-[11px] font-medium text-pb-accent">
                          {inferCategory(project)}
                        </span>
                        <h3 className="mt-3 font-display text-lg font-semibold tracking-tight text-white">
                          <Link
                            href={projectPath(project)}
                            className="transition hover:text-pb-accent"
                          >
                            {project.name}
                          </Link>
                        </h3>
                        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-pb-muted">
                          {projectSummary(project, 110)}
                        </p>
                        <div className="mt-4 flex items-center justify-between gap-3">
                          <div className="flex flex-wrap gap-1.5">
                            {tech.slice(0, 3).map((t) => (
                              <span
                                key={t}
                                className="rounded-full border border-pb-border px-2 py-0.5 text-[10px] text-pb-muted"
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                          <Link
                            href={projectPath(project)}
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-pb-border bg-pb-bg text-pb-text transition group-hover:border-pb-accent group-hover:bg-pb-accent group-hover:text-white"
                            aria-label={`Open ${project.name}`}
                          >
                            <ArrowRightIcon size={16} />
                          </Link>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
              <ListPagination
                meta={pagination}
                onPageChange={(page) => setQuery({ page })}
                isLoading={loading}
              />
            </>
          )}
        </Container>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden border-b border-pb-border bg-pb-bg py-14 sm:py-16">
        <Container>
          <div
            className="relative overflow-hidden rounded-[1.5rem] px-6 py-10 sm:px-10 sm:py-12"
            style={{
              background:
                'linear-gradient(120deg, #1a1030 0%, #2a1460 45%, #3b1d7a 100%)',
            }}
          >
            <div
              className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full opacity-50 blur-3xl"
              style={{
                background: 'radial-gradient(circle, rgba(180,140,255,0.5), transparent 70%)',
              }}
              aria-hidden
            />
            <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-xl">
                <h2 className="flex items-center gap-2 font-display text-2xl font-semibold text-white sm:text-3xl">
                  <ZapIcon className="text-pb-accent" size={28} />
                  Have a Project in Mind?
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-white/75 sm:text-base">
                  Tell us what you&apos;re building. We&apos;ll help you shape the product, pick the
                  stack, and ship with confidence.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link href="/booking">
                  <Button variant="outline">Book a Consultation</Button>
                </Link>
                <Link href="/contact">
                  <Button showArrow>Get a Quote</Button>
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}

function ProjectsPageFallback() {
  return (
    <section className="w-full border-b border-pb-border bg-pb-bg py-24">
      <div className="container mx-auto flex flex-col items-center justify-center px-4 text-pb-muted">
        <div className="mb-3 h-10 w-10 animate-spin rounded-full border-2 border-pb-border border-t-pb-accent" />
        <p>Loading projects...</p>
      </div>
    </section>
  );
}

export default function ProjectsPageContent() {
  return (
    <Suspense fallback={<ProjectsPageFallback />}>
      <ProjectsPageInner />
    </Suspense>
  );
}
