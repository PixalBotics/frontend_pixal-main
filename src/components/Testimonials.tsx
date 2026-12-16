'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { StarIcon } from './ui/Icons';
import Button from './ui/Button';
import Container from './ui/Container';
import SectionHeading from './ui/SectionHeading';
import FadeIn, { Stagger, StaggerItem } from './ui/FadeIn';
import AmbientGlow from './ui/AmbientGlow';
import EmptyState from './ui/EmptyState';
import { testimonialsApi, type Testimonial } from '@/api';
import { useRefetchOnWindowFocus } from '@/hooks';

export default function Testimonials({
  initialTestimonials = [],
}: {
  initialTestimonials?: Testimonial[];
}) {
  const [currentPage, setCurrentPage] = useState(0);
  const [testimonials, setTestimonials] = useState<Testimonial[]>(initialTestimonials);
  const [loading, setLoading] = useState(initialTestimonials.length === 0);
  const hasDataRef = useRef(initialTestimonials.length > 0);
  const testimonialsPerPage = 6;

  const fetchTestimonials = useCallback(() => {
    if (!hasDataRef.current) setLoading(true);
    testimonialsApi
      .getAll()
      .then((res) => setTestimonials(res.data?.testimonials ?? []))
      .catch(() => setTestimonials([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => fetchTestimonials());
  }, [fetchTestimonials]);

  useRefetchOnWindowFocus(fetchTestimonials);

  const totalPages = Math.max(1, Math.ceil(testimonials.length / testimonialsPerPage));
  const startIndex = currentPage * testimonialsPerPage;
  const currentTestimonials = testimonials.slice(startIndex, startIndex + testimonialsPerPage);

  return (
    <section className="relative overflow-hidden border-b border-pb-border bg-pb-secondary py-16 sm:py-20 lg:py-24">
      <AmbientGlow tone="blue" side="right" />
      <Container className="relative z-10">
        <FadeIn>
          <SectionHeading
            eyebrow="09 / Testimonials"
            title="What our clients say."
            description="Authentic feedback from teams who partnered with Pixalbotics on software, AI, and growth systems."
          />
        </FadeIn>

        {loading ? (
          <div className="mt-12 flex flex-col items-center justify-center py-16 text-pb-muted">
            <div className="mb-3 h-10 w-10 animate-spin rounded-full border-2 border-pb-border border-t-pb-accent" />
            <p>Loading testimonials...</p>
          </div>
        ) : testimonials.length === 0 ? (
          <div className="mt-12">
            <EmptyState message="No testimonials yet." />
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <Stagger
                className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
                stagger={0.06}
              >
                {currentTestimonials.map((testimonial) => {
                  const stars = testimonial.stars ?? testimonial.rating ?? 5;
                  const name = testimonial.clientName ?? testimonial.name ?? '';
                  const text = testimonial.reviewText ?? testimonial.content ?? '';

                  return (
                    <StaggerItem key={testimonial._id}>
                      <blockquote className="flex h-full flex-col rounded-sm border border-pb-border bg-pb-bg p-6 sm:p-7">
                        <div className="mb-4 flex gap-1" aria-label={`${stars} out of 5 stars`}>
                          {[...Array(stars)].map((_, i) => (
                            <StarIcon key={i} className="h-4 w-4 text-pb-accent" size={16} />
                          ))}
                        </div>
                        <p className="flex-1 text-sm leading-relaxed text-pb-muted sm:text-base">
                          &ldquo;{text}&rdquo;
                        </p>
                        <footer className="mt-6 border-t border-pb-border pt-4">
                          <cite className="not-italic font-medium text-pb-text">{name}</cite>
                        </footer>
                      </blockquote>
                    </StaggerItem>
                  );
                })}
              </Stagger>
            </motion.div>
          </AnimatePresence>
        )}

        {!loading && testimonials.length > testimonialsPerPage && (
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setCurrentPage((prev) => (prev - 1 + totalPages) % totalPages)}
            >
              Previous
            </Button>
            <p className="text-sm text-pb-muted">
              Page {currentPage + 1} of {totalPages}
            </p>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setCurrentPage((prev) => (prev + 1) % totalPages)}
            >
              Next
            </Button>
          </div>
        )}
      </Container>
    </section>
  );
}
