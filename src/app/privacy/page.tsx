'use client';

import React from 'react';
import PageHero from '@/components/PageHero';
import { motion } from 'framer-motion';

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        title="Privacy Policy"
        description="We respect your privacy and are committed to protecting your personal data."
        badge="Coming Soon"
        topic="cloud"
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
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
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
              We&apos;re working hard to bring you our comprehensive Privacy Policy. 
              Stay tuned for updates!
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
                  animate={{ width: '75%' }}
                  transition={{ duration: 2, delay: 0.8, ease: "easeOut" }}
                />
              </div>
              <p className="mt-2 text-sm text-pb-muted">75% Complete</p>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
