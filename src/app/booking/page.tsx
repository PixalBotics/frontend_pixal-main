'use client';

import React from 'react';
import Script from 'next/script';
import PageHero from '@/components/PageHero';

export default function BookingPage() {

  return (
    <>
      {/* Calendly Widget Script */}
      <Script
        src="https://assets.calendly.com/assets/external/widget.js"
        strategy="lazyOnload"
      />

      <PageHero
        title="Schedule a Meeting"
        description="Book a free consultation with our team to discuss your project and how we can help bring your ideas to life."
        badge="Get Started"
        topic="frontend"
      />

      {/* Calendly Booking Section */}
      <section className="w-full border-b border-pb-border bg-pb-bg py-16 sm:py-20 lg:py-24">
        <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-sm border border-pb-border bg-pb-secondary">
            {/* Calendly Widget Container - Inline */}
            <div 
              className="calendly-inline-widget" 
              data-url="https://calendly.com/pixalbotics/30min" 
              style={{ minWidth: '320px', height: '700px' }}
            />
          </div>

          {/* Additional Info */}
          <div className="mt-8 text-center">
            <p className="text-sm text-pb-muted sm:text-base">
              Can&apos;t find a suitable time? <a href="/contact" className="font-medium text-pb-accent hover:text-[#6849e8]">Contact us directly</a>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
