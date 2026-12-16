'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import {
  FiBookmark,
  FiBriefcase,
  FiCpu,
  FiGrid,
  FiLayers,
  FiMonitor,
  FiShoppingBag,
  FiSmartphone,
  FiSmile,
  FiStar,
  FiUsers,
} from 'react-icons/fi';
import { images } from '@/images';
import Button from './ui/Button';
import Container from './ui/Container';
import FadeIn from './ui/FadeIn';
import AmbientGlow from './ui/AmbientGlow';
import EmptyState from './ui/EmptyState';
import DeviceMock from './projects/DeviceMock';
import { projectsApi, type Project, getProjectDisplayImage } from '@/api';
import { useRefetchOnWindowFocus } from '@/hooks';
import { type PaginationMeta } from '@/lib/pagination';
import { projectPath } from '@/lib/slug';
import { PB_DURATION, PB_EASE } from '@/lib/motion';
import {
  PROJECT_FILTERS,
  inferCategory,
  inferFilterId,
  inferTech,
  projectSummary,
} from '@/lib/projectMeta';
import { ArrowRightIcon } from './ui/Icons';

const HOME_PAGE_SIZE = 6;

const PORTFOLIO_STATS = [
  { value: '50+', label: 'Projects Delivered', Icon: FiBriefcase },
  { value: '30+', label: 'Happy Clients', Icon: FiUsers },
  { value: '10+', label: 'Industries', Icon: FiGrid },
  { value: '98%', label: 'Client Satisfaction', Icon: FiSmile },
] as const;

const FILTER_ICONS: Record<string, React.ComponentType<{ className?: string; size?: number }>> = {
  all: FiLayers,
  web: FiMonitor,
  mobile: FiSmartphone,
  ai: FiCpu,
  crm: FiUsers,
  ecommerce: FiShoppingBag,
};

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string; size?: number }>> = {
  'web apps': FiMonitor,
  'mobile apps': FiSmartphone,
  'ai / ml': FiCpu,
  'crm / ghl': FiUsers,
  'e-commerce': FiShoppingBag,
  saas: FiLayers,
  software: FiGrid,
};

const TECH_COLORS = [
  'bg-[#61dafb]/20 text-[#61dafb]',
  'bg-[#68a063]/20 text-[#68a063]',
  'bg-[#38bdf8]/20 text-[#38bdf8]',
  'bg-[#3178c6]/20 text-[#3178c6]',
  'bg-[#f7df1e]/20 text-[#f7df1e]',
];

function getProjectImage(project: Project, index: number) {
  const url = getProjectDisplayImage(project);
  if (url) return url;
  const fallbacks = [
    '/images/hero/engineering-workspace.jpg',
    '/images/services/ai-operations-dashboard.png',
    '/images/technology/semiconductor-chip.jpg',
    images.robots.solution1,
    images.robots.solution2,
    images.robots.solution3,
  ];
  return fallbacks[index % fallbacks.length];
}

function categoryIcon(category: string) {
  return CATEGORY_ICONS[category.toLowerCase()] ?? FiLayers;
}

function techInitial(tech: string) {
  if (tech.toLowerCase() === 'next.js') return 'N';
  if (tech.toLowerCase() === 'node.js') return 'No';
  if (tech.toLowerCase() === 'typescript') return 'TS';
  return tech.slice(0, 2);
}

export default function Projects({ initialProjects = [] }: { initialProjects?: Project[] }) {
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [loading, setLoading] = useState(initialProjects.length === 0);
  const hasDataRef = useRef(initialProjects.length > 0);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [activeFilter, setActiveFilter] = useState('all');
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-80px' });
  const reduceMotion = useReducedMotion();

  const fetchProjects = useCallback(() => {
    if (!hasDataRef.current) setLoading(true);
    projectsApi
      .getAll({ page, limit: HOME_PAGE_SIZE, sortBy: '-createdAt' })
      .then((res) => {
        const list = res.data?.projects ?? [];
        if (list.length === 0 && page > 1) {
          setPage(1);
          return;
        }
        setProjects(list);
        setPagination(res.pagination ?? null);
        hasDataRef.current = true;
      })
      .catch(() => {
        setProjects([]);
        setPagination(null);
      })
      .finally(() => setLoading(false));
  }, [page]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  useRefetchOnWindowFocus(fetchProjects);

  const visibleProjects = useMemo(() => {
    if (activeFilter === 'all') return projects;
    return projects.filter((p) => inferFilterId(p) === activeFilter);
  }, [projects, activeFilter]);

  return (
    <section
      ref={sectionRef}
      className="pb-section relative overflow-hidden border-b border-pb-border bg-pb-bg"
    >
      <AmbientGlow tone="mixed" side="both" />
      <Container className="relative z-10">
        <FadeIn>
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
            <div className="max-w-2xl min-w-0">
              <p className="pb-section-label">Portfolio</p>
              <h2
                className="font-display min-w-0 font-semibold leading-[1.08] tracking-[-0.035em] text-white"
                style={{ fontSize: 'var(--text-h2)' }}
              >
                Featured Work from the{' '}
                <span className="text-pb-accent">Pixalbotics</span> Portfolio
              </h2>
              <p
                className="mt-5 max-w-xl leading-relaxed text-pb-muted"
                style={{ fontSize: 'var(--text-lead)' }}
              >
                Real products and platforms engineered for clients — screenshots and case studies
                from live delivery.
              </p>
            </div>

            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:max-w-md lg:gap-2.5">
              {PORTFOLIO_STATS.map(({ value, label, Icon }) => (
                <li
                  key={label}
                  className="flex items-center gap-2.5 rounded-xl border border-pb-border/80 bg-pb-secondary/50 px-3 py-2.5 backdrop-blur-sm"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-pb-accent/35 bg-pb-accent/10 text-pb-accent">
                    <Icon size={16} aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-sm font-semibold text-white sm:text-base">
                      {value}
                    </p>
                    <p className="truncate text-[11px] leading-tight text-pb-muted">{label}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </FadeIn>

        <div className="mt-10 flex flex-wrap gap-2 sm:mt-12">
          {PROJECT_FILTERS.map((filter) => {
            const active = activeFilter === filter.id;
            const Icon = FILTER_ICONS[filter.id] ?? FiLayers;
            return (
              <button
                key={filter.id}
                type="button"
                onClick={() => {
                  setActiveFilter(filter.id);
                  setPage(1);
                }}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
                  active
                    ? 'bg-gradient-to-r from-pb-accent to-pb-blue text-white shadow-[0_10px_30px_-12px_rgba(118,87,246,0.7)]'
                    : 'border border-pb-border bg-transparent text-pb-text hover:border-pb-accent/40'
                }`}
              >
                <Icon size={14} aria-hidden />
                {filter.label}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="mt-12 flex flex-col items-center justify-center py-16 text-pb-muted">
            <div className="mb-3 h-10 w-10 animate-spin rounded-full border-2 border-pb-border border-t-pb-accent" />
            <p>Loading projects...</p>
          </div>
        ) : visibleProjects.length === 0 ? (
          <div className="mt-12">
            <EmptyState message="No projects match this filter." />
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
            {visibleProjects.map((project, index) => {
              const imageSrc = getProjectImage(project, index);
              const category = inferCategory(project);
              const CatIcon = categoryIcon(category);
              const tech = inferTech(project);
              const shown = tech.slice(0, 4);
              const extra = Math.max(0, tech.length - shown.length);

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
                    duration: PB_DURATION.base,
                    delay: Math.min(index * 0.06, 0.3),
                    ease: PB_EASE,
                  }}
                  className="pb-card group flex flex-col overflow-hidden"
                >
                  <div className="relative aspect-[16/11] overflow-hidden bg-[#0a0a10] px-4 pb-2 pt-5 sm:px-5">
                    {project.featured ? (
                      <span className="absolute left-4 top-4 z-20 inline-flex items-center gap-1 rounded-full border border-pb-accent/40 bg-pb-bg/70 px-2.5 py-1 text-[11px] font-medium text-pb-accent backdrop-blur-md">
                        <FiStar size={11} aria-hidden />
                        Featured
                      </span>
                    ) : null}
                    <span
                      className="absolute right-4 top-4 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-pb-bg/55 text-pb-muted backdrop-blur-md"
                      aria-hidden
                    >
                      <FiBookmark size={14} />
                    </span>
                    <DeviceMock
                      imageSrc={imageSrc}
                      name={project.name}
                      compact
                      className="h-full min-h-[180px]"
                    />
                  </div>

                  <div className="flex flex-1 flex-col gap-4 p-5 sm:p-6">
                    <div className="flex gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-pb-accent/30 bg-pb-accent/15 text-pb-accent">
                        <CatIcon size={18} aria-hidden />
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-display text-lg font-semibold tracking-tight text-white">
                          <Link
                            href={projectPath(project)}
                            className="transition hover:text-pb-accent"
                          >
                            {project.name}
                          </Link>
                        </h3>
                        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-pb-muted">
                          {projectSummary(project, 100)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-auto flex items-center justify-between gap-3 pt-1">
                      <div className="flex items-center">
                        {shown.map((t, i) => (
                          <span
                            key={t}
                            title={t}
                            className={`-ml-1.5 flex h-7 w-7 items-center justify-center rounded-full border border-pb-bg text-[9px] font-semibold first:ml-0 ${TECH_COLORS[i % TECH_COLORS.length]}`}
                          >
                            {techInitial(t)}
                          </span>
                        ))}
                        {extra > 0 ? (
                          <span className="-ml-1.5 flex h-7 w-7 items-center justify-center rounded-full border border-pb-border bg-pb-bg text-[10px] font-medium text-pb-muted">
                            +{extra}
                          </span>
                        ) : null}
                      </div>

                      <Link
                        href={projectPath(project)}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-pb-accent/45 px-3.5 py-1.5 text-xs font-medium text-pb-accent transition hover:bg-pb-accent/15"
                      >
                        View Case Study
                        <ArrowRightIcon size={12} />
                      </Link>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}

        <nav
          className="mt-10 flex flex-col items-center gap-4 border-t border-pb-border pt-8 sm:mt-12 lg:grid lg:grid-cols-3 lg:items-center lg:gap-4"
          aria-label="Pagination"
        >
          <p className="text-sm text-pb-muted lg:justify-self-start">
            {pagination ? (
              <>
                <span className="font-medium text-pb-text">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                {pagination.total > 0 ? (
                  <span className="ml-2">
                    (
                    {(pagination.page - 1) * pagination.limit + 1}–
                    {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
                    {pagination.total})
                  </span>
                ) : null}
              </>
            ) : (
              <span className="invisible">Page</span>
            )}
          </p>

          <div className="lg:justify-self-center">
            <Link href="/projects">
              <Button size="lg" showArrow>
                View All Projects
              </Button>
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 lg:justify-self-end">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={loading || !pagination || pagination.page <= 1}
              className="min-w-[5rem] rounded-full border border-pb-border bg-pb-surface px-4 py-2 text-sm font-medium text-pb-text transition hover:border-pb-accent/40 disabled:cursor-not-allowed disabled:opacity-45"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() =>
                setPage((p) =>
                  pagination ? Math.min(pagination.totalPages, p + 1) : p + 1
                )
              }
              disabled={
                loading || !pagination || pagination.page >= pagination.totalPages
              }
              className="min-w-[5rem] rounded-full border border-pb-border bg-pb-surface px-4 py-2 text-sm font-medium text-pb-text transition hover:border-pb-accent/40 disabled:cursor-not-allowed disabled:opacity-45"
            >
              Next
            </button>
          </div>
        </nav>
      </Container>
    </section>
  );
}
