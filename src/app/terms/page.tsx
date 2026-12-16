'use client';

import React from 'react';
import PageHero from '@/components/PageHero';
import { motion } from 'framer-motion';

export default function TermsPage() {
  return (
    <>
      <PageHero
        title="Terms of Service"
        description="Please read our terms and conditions carefully before using our services."
        badge="Coming Soon"
        topic="backend"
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
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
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
              We&apos;re preparing our Terms of Service page. 
              Check back soon for complete details!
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
                  animate={{ width: '70%' }}
                  transition={{ duration: 2, delay: 0.8, ease: "easeOut" }}
                />
              </div>
              <p className="mt-2 text-sm text-pb-muted">70% Complete</p>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
