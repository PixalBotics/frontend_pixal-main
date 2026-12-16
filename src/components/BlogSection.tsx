'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Button from './ui/Button';
import Container from './ui/Container';
import SectionHeading from './ui/SectionHeading';
import FadeIn, { Stagger, StaggerItem } from './ui/FadeIn';
import AmbientGlow from './ui/AmbientGlow';
import EmptyState from './ui/EmptyState';
import ListPagination from './ui/ListPagination';
import { blogsApi, type Blog } from '@/api';
import { getDisplayImageUrl } from '@/api/config';
import { useRefetchOnWindowFocus } from '@/hooks';
import { type PaginationMeta } from '@/lib/pagination';
import { blogPath } from '@/lib/slug';
import { ArrowRightIcon } from './ui/Icons';

const HOME_PAGE_SIZE = 3;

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
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return s;
  }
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

  return (
    <section className="relative overflow-hidden border-b border-pb-border bg-pb-bg py-16 sm:py-20 lg:py-24">
      <AmbientGlow tone="accent" side="left" />
      <Container className="relative z-10">
        <FadeIn>
          <SectionHeading
            eyebrow="10 / Insights"
            title="Latest thinking on software, AI, and digital products."
            description="Editorial notes from the Pixalbotics team on engineering practice, automation, and product delivery."
          />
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
          <Stagger className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3" stagger={0.07}>
            {blogs.map((blog, index) => {
              const imageSrc = getBlogImage(blog, index);
              const plain = blog.content ? blog.content.replace(/<[^>]*>/g, '') : '';
              const excerpt = plain
                ? plain.slice(0, 140) + (plain.length > 140 ? '...' : '')
                : 'No excerpt.';

              return (
                <StaggerItem key={blog._id}>
                  <article className="group flex h-full flex-col overflow-hidden rounded-sm border border-pb-border bg-pb-secondary transition-colors hover:border-pb-accent/40">
                    <div className="relative aspect-[16/10] overflow-hidden border-b border-pb-border bg-pb-bg">
                      <Image
                        src={imageSrc}
                        alt={blog.name}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        priority={index === 0}
                        unoptimized={typeof imageSrc === 'string' && imageSrc.startsWith('http')}
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <time className="font-mono text-[11px] uppercase tracking-[0.16em] text-pb-muted">
                        {formatDate(blog.createdAt)}
                      </time>
                      <h3 className="mt-3 font-display text-xl font-semibold text-pb-text">
                        {blog.name}
                      </h3>
                      <p className="mt-3 flex-1 text-sm leading-relaxed text-pb-muted">{excerpt}</p>
                      <Link
                        href={blogPath(blog)}
                        className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-pb-accent"
                      >
                        Read article
                        <ArrowRightIcon className="h-4 w-4" />
                        <span className="sr-only">: {blog.name}</span>
                      </Link>
                    </div>
                  </article>
                </StaggerItem>
              );
            })}
          </Stagger>
        )}

        <ListPagination meta={pagination} onPageChange={setPage} isLoading={loading} />

        <div className="mt-12 text-center">
          <Link href="/blogs">
            <Button size="lg" showArrow>
              View All Insights
            </Button>
          </Link>
        </div>
      </Container>
    </section>
  );
}
