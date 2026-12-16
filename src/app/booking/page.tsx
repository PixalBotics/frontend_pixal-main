'use client';

import React from 'react';
import Link from 'next/link';
import PageHero from '@/components/PageHero';
import BookingScheduler from '@/components/BookingScheduler';

export default function BookingPage() {
  return (
    <>
      <PageHero
        title="Schedule a Meeting"
        description="Book a free consultation with our team to discuss your project and how we can help bring your ideas to life."
        badge="Get Started"
        topic="frontend"
      />

      <section className="w-full border-b border-pb-border bg-pb-bg py-16 sm:py-20 lg:py-24">
        <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <BookingScheduler />

          <div className="mt-8 text-center">
            <p className="text-sm text-pb-muted sm:text-base">
              Can&apos;t find a suitable time?{' '}
              <Link
                href="/contact"
                className="font-medium text-pb-accent hover:text-[#6849e8]"
              >
                Contact us directly
              </Link>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
