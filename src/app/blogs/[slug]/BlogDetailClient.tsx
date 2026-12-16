'use client';

import React, { useEffect, useState } from 'react';
import PageHero from '@/components/PageHero';
import Image from 'next/image';
import { blogsApi, type Blog } from '@/api';
import { getDisplayImageUrl, getPdfUrl } from '@/api/config';
import EmptyState from '@/components/ui/EmptyState';
import PdfFlipbook from '@/components/ui/PdfFlipbook';
import Link from 'next/link';
import { SITE_URL } from '@/lib/seo';
import { blogPath } from '@/lib/slug';


/** Each article links to the service hub it belongs to (topic clusters). */
const SERVICE_HUBS: Array<{ path: string; name: string; pitch: string; words: RegExp }> = [
  { path: '/services/crm-gohighlevel', name: 'GoHighLevel & CRM', pitch: 'We set up and manage GoHighLevel and custom CRM systems that turn leads into booked calls.', words: /gohighlevel|\bghl\b|crm|speed to lead|lead follow|pipeline|snapshot/i },
  { path: '/services/digital-marketing', name: 'SEO, Branding & Marketing', pitch: 'We handle SEO, branding and landing pages so the right customers find you.', words: /\bseo\b|branding|logo|marketing|landing page|conversion/i },
  { path: '/services/mobile-app-development', name: 'Mobile App Development', pitch: 'We design and ship cross-platform mobile apps for iOS and Android.', words: /mobile app|react native|flutter|ios|android|app store/i },
  { path: '/services/ai-solutions', name: 'AI Chatbots & Automation', pitch: 'We build AI chatbots, voice agents and workflow automation trained on your own business data.', words: /\bai\b|chatbot|agent|automation|n8n|zapier|rag\b|llm|gpt|whatsapp/i },
  { path: '/services/web-development', name: 'Custom Web Development', pitch: 'We build custom web applications, SaaS products and fast business websites.', words: /web|saas|mvp|next\.js|wordpress|shopify|e-?commerce|software|developer/i },
];

function pickServiceHub(title: string) {
  return SERVICE_HUBS.find((s) => s.words.test(title)) ?? SERVICE_HUBS[SERVICE_HUBS.length - 1];
}

/**
 * SEO clean-up of editor/automation HTML: the page title is already the only
 * <h1>, so headings inside the article are demoted to <h2>, and images that
 * came in without alt text get a descriptive one.
 */
function prepareContent(html: string, title: string): string {
  const safeTitle = title.replace(/"/g, '&quot;');
  return html
    .replace(/<h1(\s[^>]*)?>/gi, (_m, attrs = '') => `<h2${attrs}>`)
    .replace(/<\/h1>/gi, '</h2>')
    .replace(/<img\b([^>]*)>/gi, (m, attrs: string) => {
      if (/\balt\s*=\s*"[^"]+"/i.test(attrs)) return m;
      const cleaned = attrs.replace(/\balt\s*=\s*(""|'')/i, '');
      return `<img alt="${safeTitle}"${cleaned}>`;
    });
}

function formatDate(s: string) {
  try {
    return new Date(s).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  } catch {
    return s;
  }
}

interface Props {
  slug: string;
  initialBlog: Blog | null;
}

export default function BlogDetailClient({ slug, initialBlog }: Props) {
  const [blog, setBlog] = useState<Blog | null>(initialBlog);
  const [loading, setLoading] = useState(!initialBlog);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (initialBlog) return;
    blogsApi.getById(slug)
      .then((res) => {
        setBlog(res.data?.blog ?? null);
        setNotFound(!res.data?.blog);
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [slug, initialBlog]);

  if (loading) {
    return (
      <>
        <PageHero title="Loading..." description="" badge="Blog" topic="frontend" />
        <section className="w-full border-b border-pb-border bg-pb-bg py-16">
          <div className="container mx-auto px-4 text-center text-pb-muted">Loading...</div>
        </section>
      </>
    );
  }

  if (notFound || !blog) {
    return (
      <>
        <PageHero title="Blog Not Found" description="The blog post you are looking for does not exist." badge="Blog" topic="frontend" />
        <section className="w-full border-b border-pb-border bg-pb-bg py-16">
          <div className="container mx-auto px-4">
            <EmptyState message="No data. This blog does not exist or was removed." showSubtitle={false} />
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHero title={blog.name} description={formatDate(blog.createdAt)} badge="Blog" topic="frontend" />
      <section className="w-full border-b border-pb-border bg-pb-bg py-16 sm:py-20 lg:py-24">
        <div className="container mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/blogs"
            className="mb-8 inline-flex items-center rounded-full border border-pb-border bg-pb-surface px-4 py-2 text-sm font-medium text-pb-muted transition hover:border-pb-accent/40 hover:text-pb-text"
          >
            ← Back to Blogs
          </Link>
          <div className="mb-8 flex flex-col items-start justify-between gap-4 border-b border-pb-border pb-6 sm:flex-row sm:items-center">
            <p className="text-sm text-pb-muted">By the Pixalbotics Team · {formatDate(blog.createdAt)}</p>
            <div className="rounded-full border border-pb-border bg-pb-surface px-4 py-2 text-sm font-medium text-pb-accent">
              Blog
            </div>
          </div>
          {getDisplayImageUrl(blog) && (
            <div className="relative mb-8 aspect-video w-full overflow-hidden rounded-sm border border-pb-border bg-pb-secondary">
              <Image src={getDisplayImageUrl(blog)} alt={blog.name} fill className="object-cover" unoptimized />
            </div>
          )}
          <div className="prose prose-invert prose-lg max-w-none rounded-sm border border-pb-border bg-pb-secondary p-5 sm:p-7">
            <div
              className="space-y-6 text-base leading-relaxed text-pb-muted sm:text-lg prose-headings:font-display prose-headings:font-semibold prose-headings:text-pb-text prose-p:my-2 prose-a:text-pb-accent prose-strong:text-pb-text prose-ul:my-2 prose-ol:my-2"
              dangerouslySetInnerHTML={{ __html: blog.content ? prepareContent(blog.content, blog.name) : '<p>No content.</p>' }}
            />
          </div>
          {(() => {
            const hub = pickServiceHub(blog.name);
            return (
              <aside className="mt-10 rounded-sm border border-pb-border bg-pb-secondary p-6 sm:p-8">
                <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-pb-accent">Need help with this?</p>
                <h2 className="mt-2 font-display text-2xl font-semibold text-pb-text">{hub.name} by Pixalbotics</h2>
                <p className="mt-2 text-pb-muted">{hub.pitch}</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Link href={hub.path} className="rounded-full bg-pb-accent px-5 py-2.5 font-medium text-white transition hover:bg-[#6849e8]">
                    Explore {hub.name}
                  </Link>
                  <Link href="/booking" className="rounded-full border border-pb-border bg-pb-surface px-5 py-2.5 font-medium text-pb-text transition hover:border-pb-accent/40">
                    Book a free consultation
                  </Link>
                </div>
              </aside>
            );
          })()}
          {getPdfUrl(blog) && (
            <div className="mt-10">
              <h3 className="mb-4 font-display text-xl font-semibold text-pb-text">Read as flipbook</h3>
              <PdfFlipbook pdfUrl={getPdfUrl(blog)} className="mt-2" />
            </div>
          )}
          <div className="mt-12 border-t border-pb-border pt-8">
            <h3 className="mb-4 font-display text-xl font-semibold text-pb-text">Share this article</h3>
            <div className="flex flex-wrap gap-3">
              <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(blog.name)}&url=${encodeURIComponent(`${SITE_URL}${blogPath(blog)}`)}`} target="_blank" rel="noopener noreferrer" className="rounded-full bg-pb-accent px-5 py-2.5 font-medium text-white transition hover:bg-[#6849e8]">
                Twitter
              </a>
              <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(`${SITE_URL}${blogPath(blog)}`)}`} target="_blank" rel="noopener noreferrer" className="rounded-full border border-pb-border bg-pb-surface px-5 py-2.5 font-medium text-pb-text transition hover:border-pb-accent/40">
                LinkedIn
              </a>
              <button type="button" onClick={() => { if (typeof navigator !== 'undefined' && navigator.clipboard) navigator.clipboard.writeText(typeof window !== 'undefined' ? window.location.href : ''); }} className="rounded-full border border-pb-border bg-pb-surface px-5 py-2.5 font-medium text-pb-text transition hover:border-pb-accent/40">
                Copy Link
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
