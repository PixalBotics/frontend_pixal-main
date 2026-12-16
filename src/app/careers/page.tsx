'use client';

import React from 'react';
import PageHero from '@/components/PageHero';
import { motion } from 'framer-motion';

export default function CareersPage() {
  return (
    <>
      <PageHero
        title="Careers"
        description="Join our team and be part of the future of AI and technology innovation."
        badge="Coming Soon"
        topic="mobile"
      />
      
      {/* Coming Soon Section */}
      <section className="w-full border-b border-pb-border bg-pb-bg py-16 sm:py-20 lg:py-24">
        <div className="container mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            {/* Coming Soon Icon */}
            <motion.div
              className="relative mb-8"
              animate={{
                scale: [1, 1.05, 1],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-sm border border-pb-border bg-pb-secondary sm:h-32 sm:w-32 lg:h-40 lg:w-40">
                <svg className="h-12 w-12 text-pb-accent sm:h-16 sm:w-16 lg:h-20 lg:w-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
            </motion.div>

            {/* Coming Soon Text */}
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="mb-6 font-display text-3xl font-semibold text-pb-text sm:text-4xl lg:text-5xl"
            >
              Coming Soon
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="mx-auto mb-8 max-w-2xl text-lg leading-relaxed text-pb-muted sm:text-xl lg:text-2xl"
            >
              We&apos;re building an amazing careers page. 
              Stay tuned for exciting opportunities!
            </motion.p>

            {/* Animated Progress Bar */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="mx-auto max-w-md"
            >
              <div className="h-2 w-full overflow-hidden rounded-full bg-pb-surface">
                <motion.div
                  className="h-full rounded-full bg-pb-accent"
                  initial={{ width: '0%' }}
                  animate={{ width: '80%' }}
                  transition={{ duration: 2, delay: 0.8, ease: "easeOut" }}
                />
              </div>
              <p className="mt-2 text-sm text-pb-muted">80% Complete</p>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
