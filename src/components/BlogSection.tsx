'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  FiBookmark,
  FiCalendar,
  FiClock,
  FiCode,
  FiCpu,
  FiLayers,
  FiShield,
} from 'react-icons/fi';
import Container from './ui/Container';
import FadeIn, { Stagger, StaggerItem } from './ui/FadeIn';
import AmbientGlow from './ui/AmbientGlow';
import EmptyState from './ui/EmptyState';
import { blogsApi, type Blog } from '@/api';
import { getDisplayImageUrl } from '@/api/config';
import { useRefetchOnWindowFocus } from '@/hooks';
import { type PaginationMeta } from '@/lib/pagination';
import { blogPath } from '@/lib/slug';
import { ArrowLeftIcon, ArrowRightIcon } from './ui/Icons';

const HOME_PAGE_SIZE = 3;

const TAG_FALLBACKS = [
  { label: 'Cybersecurity', Icon: FiShield },
  { label: 'AI & Security', Icon: FiCpu },
  { label: 'AI Development', Icon: FiLayers },
] as const;

function getBlogImage(blog: Blog, index: number) {
  const url = getDisplayImageUrl(blog);
  if (url) return url;
  const fallbacks = [
    '/images/hero/engineering-workspace.jpg',
    '/images/services/ai-operations-dashboard.png',
    '/images/technology/semiconductor-chip.jpg',
  ];
  return fallbacks[index % fallbacks.length];
}

function formatDate(s: string) {
  try {
    return new Date(s).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return s;
  }
}

function readMinutes(content?: string) {
  const plain = content ? content.replace(/<[^>]*>/g, ' ') : '';
  const words = plain.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(4, Math.min(18, Math.ceil(words / 200) || 6));
}

function inferTag(name: string, index: number) {
  const n = name.toLowerCase();
  if (/cyber|breach|patch|server|security/.test(n) && !/code|audit/.test(n)) {
    return TAG_FALLBACKS[0];
  }
  if (/audit|generated code|secure code|security/.test(n)) {
    return TAG_FALLBACKS[1];
  }
  if (/ai|llm|chatbot|automation/.test(n)) {
    return TAG_FALLBACKS[2];
  }
  return TAG_FALLBACKS[index % TAG_FALLBACKS.length];
}

function InsightsHeroArt() {
  return (
    <div
      className="pointer-events-none relative mx-auto hidden h-48 w-full max-w-sm lg:mx-0 lg:block lg:h-52"
      aria-hidden
    >
      <div
        className="absolute inset-0 rounded-full opacity-80"
        style={{
          background:
            'radial-gradient(ellipse at 55% 45%, color-mix(in srgb, var(--pb-accent) 45%, transparent) 0%, color-mix(in srgb, var(--pb-accent-blue) 12%, transparent) 42%, transparent 70%)',
        }}
      />
      <div className="absolute left-1/2 top-8 w-[78%] -translate-x-1/2">
        <div className="rounded-[var(--radius-card-inner)] border border-pb-border bg-pb-secondary/90 p-2 shadow-[0_20px_50px_-20px_rgba(118,87,246,0.55)] backdrop-blur-md">
          <div className="relative aspect-[16/10] overflow-hidden rounded-[calc(var(--radius-card-inner)-0.25rem)] bg-pb-bg">
            <div
              className="absolute inset-0 opacity-90"
              style={{
                background:
                  'radial-gradient(circle at 30% 40%, color-mix(in srgb, var(--pb-accent) 50%, transparent), transparent 55%)',
              }}
            />
            <div className="absolute inset-x-4 bottom-4 h-10 rounded-md border border-white/10 bg-white/5" />
          </div>
        </div>
        <div className="mx-auto mt-1 h-2 w-2/5 rounded-b-md bg-white/10" />
        <div className="mx-auto h-1.5 w-3/5 rounded-b-lg bg-white/5" />
      </div>
      <span className="absolute left-2 top-6 flex h-11 w-11 items-center justify-center rounded-xl border border-pb-accent/40 bg-pb-bg/70 text-pb-accent backdrop-blur-md">
        <FiCpu className="h-5 w-5" />
      </span>
      <span className="absolute right-4 top-2 flex h-11 w-11 items-center justify-center rounded-xl border border-pb-blue/40 bg-pb-bg/70 text-pb-blue backdrop-blur-md">
        <FiCode className="h-5 w-5" />
      </span>
      <span className="absolute bottom-2 right-10 flex h-11 w-11 items-center justify-center rounded-xl border border-pb-accent/35 bg-pb-bg/70 text-pb-accent backdrop-blur-md">
        <FiLayers className="h-5 w-5" />
      </span>
    </div>
  );
}

export default function BlogSection({ initialBlogs = [] }: { initialBlogs?: Blog[] }) {
  const [blogs, setBlogs] = useState<Blog[]>(initialBlogs);
  const [loading, setLoading] = useState(initialBlogs.length === 0);
  const hasDataRef = useRef(initialBlogs.length > 0);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);

  const fetchBlogs = useCallback(() => {
    if (!hasDataRef.current) setLoading(true);
    blogsApi
      .getAll({ page, limit: HOME_PAGE_SIZE, sortBy: '-createdAt' })
      .then((res) => {
        const list = res.data?.blogs ?? [];
        if (list.length === 0 && page > 1) {
          setPage(1);
          return;
        }
        setBlogs(list);
        setPagination(res.pagination ?? null);
      })
      .catch(() => {
        setBlogs([]);
        setPagination(null);
      })
      .finally(() => setLoading(false));
  }, [page]);

  useEffect(() => {
    fetchBlogs();
  }, [fetchBlogs]);

  useRefetchOnWindowFocus(fetchBlogs);

  const totalPages = pagination?.totalPages ?? 1;
  const total = pagination?.total ?? blogs.length;
  const start = pagination ? (pagination.page - 1) * pagination.limit + 1 : 1;
  const end = pagination
    ? Math.min(pagination.page * pagination.limit, Math.max(0, total))
    : blogs.length;

  return (
    <section className="pb-section relative overflow-hidden border-b border-pb-border bg-pb-bg">
      <AmbientGlow tone="accent" side="right" />

      <Container className="relative z-10">
        <FadeIn>
          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-12">
            <div>
              <p className="pb-section-label">Our insights</p>
              <h2
                className="max-w-2xl font-display font-semibold leading-[1.12] tracking-[-0.03em] text-white"
                style={{ fontSize: 'var(--text-h2)' }}
              >
                Latest thinking on software, AI, and{' '}
                <span className="text-pb-accent">digital products.</span>
              </h2>
              <p
                className="mt-5 max-w-xl leading-relaxed text-pb-muted"
                style={{ fontSize: 'var(--text-lead)' }}
              >
                Curated ideas from the Pixalbotics team on engineering practices,
                AI innovation, automation, and product delivery.
              </p>
            </div>
            <InsightsHeroArt />
          </div>
        </FadeIn>

        {loading ? (
          <div className="mt-12 flex flex-col items-center justify-center py-16 text-pb-muted">
            <div className="mb-3 h-10 w-10 animate-spin rounded-full border-2 border-pb-border border-t-pb-accent" />
            <p>Loading insights...</p>
          </div>
        ) : blogs.length === 0 ? (
          <div className="mt-12">
            <EmptyState message="No blogs yet." />
          </div>
        ) : (
          <Stagger
            className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7"
            stagger={0.07}
          >
            {blogs.map((blog, index) => {
              const imageSrc = getBlogImage(blog, index);
              const plain = blog.content ? blog.content.replace(/<[^>]*>/g, '') : '';
              const excerpt = plain
                ? plain.slice(0, 140) + (plain.length > 140 ? '...' : '')
                : 'No excerpt.';
              const tag = inferTag(blog.name, index);
              const TagIcon = tag.Icon;
              const mins = readMinutes(blog.content);

              return (
                <StaggerItem key={blog._id}>
                  <article className="pb-card group flex h-full flex-col overflow-hidden">
                    <div className="relative aspect-[16/10] overflow-hidden bg-pb-bg">
                      <Image
                        src={imageSrc}
                        alt={blog.name}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        priority={index === 0}
                        unoptimized={
                          typeof imageSrc === 'string' && imageSrc.startsWith('http')
                        }
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-pb-bg/80 via-transparent to-transparent" />
                      <span className="absolute left-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full border border-pb-accent/35 bg-pb-bg/75 px-2.5 py-1 text-[11px] font-medium text-pb-accent backdrop-blur-md">
                        <TagIcon className="h-3 w-3" aria-hidden />
                        {tag.label}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-5 sm:p-6">
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-pb-muted">
                        <span className="inline-flex items-center gap-1.5">
                          <FiCalendar className="h-3.5 w-3.5 text-pb-accent" aria-hidden />
                          {formatDate(blog.createdAt)}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <FiClock className="h-3.5 w-3.5 text-pb-accent" aria-hidden />
                          {mins} min read
                        </span>
                      </div>

                      <h3
                        className="mt-3 font-display font-semibold leading-snug tracking-tight text-white"
                        style={{ fontSize: 'var(--text-h3)' }}
                      >
                        <Link
                          href={blogPath(blog)}
                          className="transition hover:text-pb-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pb-accent/60"
                        >
                          {blog.name}
                        </Link>
                      </h3>
                      <p className="mt-2.5 flex-1 leading-relaxed text-pb-muted">{excerpt}</p>

                      <div className="mt-5 flex items-center justify-between gap-3 border-t border-pb-border pt-4">
                        <Link
                          href={blogPath(blog)}
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-pb-accent transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pb-accent/60"
                        >
                          Read article
                          <ArrowRightIcon className="h-4 w-4" />
                          <span className="sr-only">: {blog.name}</span>
                        </Link>
                        <span
                          className="flex h-9 w-9 items-center justify-center rounded-full border border-pb-border bg-pb-bg/40 text-pb-muted"
                          aria-hidden
                        >
                          <FiBookmark className="h-4 w-4" />
                        </span>
                      </div>
                    </div>
                  </article>
                </StaggerItem>
              );
            })}
          </Stagger>
        )}

        <div className="mt-12 flex flex-col items-center gap-6 border-t border-pb-border pt-8 lg:flex-row lg:justify-between">
          <p className="order-2 text-sm text-pb-muted lg:order-1 lg:min-w-[10rem]">
            {pagination && totalPages > 1 ? (
              <>
                <span className="font-medium text-pb-text">
                  Page {pagination.page} of {totalPages}
                </span>
                {total > 0 ? (
                  <span className="ml-1.5">
                    ({start}–{end} of {total})
                  </span>
                ) : null}
              </>
            ) : (
              <span className="invisible select-none">Page</span>
            )}
          </p>

          <div className="order-1 lg:order-2">
            <Link
              href="/blogs"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-pb-accent px-8 text-sm font-semibold text-white transition hover:bg-[#6849e8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pb-accent/60"
            >
              View all insights
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>

          <div className="order-3 flex items-center gap-2 lg:min-w-[10rem] lg:justify-end">
            {pagination && totalPages > 1 ? (
              <>
                <button
                  type="button"
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={loading || page <= 1}
                  aria-label="Previous page"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-pb-accent/40 bg-pb-secondary text-white transition hover:border-pb-accent hover:bg-pb-accent/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pb-accent/60 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowLeftIcon className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPage(Math.min(totalPages, page + 1))}
                  disabled={loading || page >= totalPages}
                  aria-label="Next page"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-pb-accent/40 bg-pb-secondary text-white transition hover:border-pb-accent hover:bg-pb-accent/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pb-accent/60 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowRightIcon className="h-4 w-4" />
                </button>
              </>
            ) : null}
          </div>
        </div>
      </Container>
    </section>
  );
}
