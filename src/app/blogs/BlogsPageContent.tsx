'use client';

import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import PageHero from '@/components/PageHero';
import { motion } from 'framer-motion';
import { useInView } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { images } from '@/images';
import { ArrowRightIcon } from '@/components/ui/Icons';
import { blogsApi, type Blog } from '@/api';
import { getDisplayImageUrl } from '@/api/config';
import EmptyState from '@/components/ui/EmptyState';
import ListPagination from '@/components/ui/ListPagination';
import { useRefetchOnWindowFocus } from '@/hooks';
import { SEO_BLOG_POSTS } from '@/lib/seo';
import { type PaginationMeta } from '@/lib/pagination';
import { blogPath } from '@/lib/slug';

const PAGE_SIZE = 9;

function getBlogImage(blog: Blog, index: number) {
  const url = getDisplayImageUrl(blog);
  if (url) return url;
  const fallbacks = [
    images.robots.heroMain,
    images.robots.solution1,
    images.robots.solution2,
    images.robots.solution3,
    images.robots.solution4,
    images.robots.empoweringTop,
  ];
  return fallbacks[index % fallbacks.length];
}

function formatDate(s: string) {
  try {
    return new Date(s).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  } catch {
    return s;
  }
}

function BlogsPageInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const pageFromUrl = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);

  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });
  const skipScrollRef = useRef(true);

  const setPage = useCallback(
    (next: number) => {
      const p = Math.max(1, next);
      const params = new URLSearchParams(searchParams.toString());
      if (p <= 1) params.delete('page');
      else params.set('page', String(p));
      const q = params.toString();
      router.push(q ? `${pathname}?${q}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  const fetchBlogs = useCallback(() => {
    setLoading(true);
    blogsApi
      .getAll({ page: pageFromUrl, limit: PAGE_SIZE, sortBy: '-createdAt' })
      .then((res) => {
        const list = res.data?.blogs ?? [];
        if (list.length === 0 && pageFromUrl > 1) {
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
  }, [pageFromUrl, setPage]);

  useEffect(() => {
    fetchBlogs();
  }, [fetchBlogs]);

  useRefetchOnWindowFocus(fetchBlogs);

  useEffect(() => {
    if (skipScrollRef.current) {
      skipScrollRef.current = false;
      return;
    }
    sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [pageFromUrl]);

  return (
    <>
      <PageHero
        title="Our Blog"
        description="Stay updated with the latest trends, insights, and best practices in AI, technology, and software development"
        badge="Latest Updates"
        topic="frontend"
      />
      <section
        ref={sectionRef}
        className="relative w-full overflow-hidden border-b border-pb-border bg-pb-bg py-16 sm:py-20 lg:py-24"
      >
        <div className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-12">
            <h2 className="mb-4 font-display text-2xl font-semibold text-pb-text sm:text-3xl">Featured SEO Guides</h2>
            <div className="grid gap-4 md:grid-cols-3">
              {SEO_BLOG_POSTS.map((post) => (
                <Link
                  key={post.slug}
                  href={`/blogs/${post.slug}`}
                  className="rounded-sm border border-pb-border bg-pb-secondary p-5 transition-colors hover:border-pb-accent/40"
                >
                  <h3 className="mb-2 font-display text-lg font-semibold text-pb-text">{post.title}</h3>
                  <p className="text-sm text-pb-muted">{post.description}</p>
                </Link>
              ))}
            </div>
          </div>
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 text-pb-muted">
              <div className="mb-3 h-10 w-10 animate-spin rounded-full border-2 border-pb-border border-t-pb-accent" />
              <p>Loading blogs...</p>
            </div>
          ) : blogs.length === 0 ? (
            <EmptyState message="No blogs yet." />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
                {blogs.map((blog, index) => {
                  const imageSrc = getBlogImage(blog, index);
                  const plain = blog.content ? blog.content.replace(/<[^>]*>/g, '') : '';
                  const excerpt = plain
                    ? plain.slice(0, 120) + (plain.length > 120 ? '...' : '')
                    : 'No excerpt.';
                  return (
                    <motion.div
                      key={blog._id}
                      initial={{ opacity: 0, y: 50 }}
                      animate={isInView ? { opacity: 1, y: 0 } : {}}
                      transition={{ duration: 0.6, delay: index * 0.1 }}
                      whileHover={{ y: -4 }}
                      className="group relative"
                    >
                      <article className="relative flex h-full flex-col overflow-hidden rounded-sm border border-pb-border bg-pb-secondary transition-colors hover:border-pb-accent/40">
                        <div className="relative aspect-[16/10] overflow-hidden border-b border-pb-border bg-pb-bg">
                          <Image
                            src={imageSrc}
                            alt={blog.name}
                            fill
                            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                            priority={index === 0}
                            unoptimized={typeof imageSrc === 'string' && imageSrc.startsWith('http')}
                          />
                        </div>
                        <div className="flex flex-grow flex-col p-6">
                          <time className="font-mono text-[11px] uppercase tracking-[0.16em] text-pb-muted">
                            {formatDate(blog.createdAt)}
                          </time>
                          <h3 className="mt-3 font-display text-xl font-semibold leading-tight text-pb-text sm:text-2xl">
                            {blog.name}
                          </h3>
                          <p className="mt-3 flex-grow text-sm leading-relaxed text-pb-muted sm:text-base">
                            {excerpt}
                          </p>
                          <Link
                            href={blogPath(blog)}
                            className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-pb-accent"
                          >
                            Read More
                            <ArrowRightIcon size={16} />
                            <span className="sr-only">: {blog.name}</span>
                          </Link>
                        </div>
                      </article>
                    </motion.div>
                  );
                })}
              </div>
              <ListPagination
                meta={pagination}
                onPageChange={setPage}
                isLoading={loading}
              />
            </>
          )}
        </div>
      </section>
    </>
  );
}

function BlogsPageFallback() {
  return (
    <>
      <PageHero
        title="Our Blog"
        description="Stay updated with the latest trends, insights, and best practices in AI, technology, and software development"
        badge="Latest Updates"
        topic="frontend"
      />
      <section className="w-full border-b border-pb-border bg-pb-bg py-16 sm:py-20">
        <div className="container mx-auto flex flex-col items-center justify-center px-4 py-16 text-pb-muted">
          <div className="mb-3 h-10 w-10 animate-spin rounded-full border-2 border-pb-border border-t-pb-accent" />
          <p>Loading blogs...</p>
        </div>
      </section>
    </>
  );
}

export default function BlogsPageContent() {
  return (
    <Suspense fallback={<BlogsPageFallback />}>
      <BlogsPageInner />
    </Suspense>
  );
}
