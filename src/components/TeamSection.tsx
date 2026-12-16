'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'framer-motion';
import { useRef } from 'react';
import { LinkedinIcon, InstagramIcon, MailIcon } from './ui/Icons';
import { teamApi, type TeamMember } from '@/api';
import { getDisplayImageUrl } from '@/api/config';
import EmptyState from './ui/EmptyState';
import { useRefetchOnWindowFocus } from '@/hooks';

function getMemberImage(member: TeamMember) {
  const url = getDisplayImageUrl(member);
  return url || null;
}

/** Role display order: CEO → Co-founder/Founder → CTO → Team Lead → others */
function getRoleSortOrder(member: TeamMember): number {
  const rawRole = (member.role || member.position || '').toLowerCase().trim();
  const normalizedRole = rawRole.replace(/[\s_-]+/g, '');
  if (normalizedRole.includes('ceo')) return 0;
  if (normalizedRole.includes('cofounder') || normalizedRole.includes('founder')) return 1;
  if (normalizedRole.includes('cto')) return 2;
  if (normalizedRole.includes('teamlead')) return 3;
  return 4;
}

function sortTeamByRole(members: TeamMember[]): TeamMember[] {
  return [...members].sort((a, b) => getRoleSortOrder(a) - getRoleSortOrder(b));
}

export default function TeamSection() {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const membersPerPage = 10;
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  const fetchTeam = useCallback((page = currentPage + 1) => {
    setLoading(true);
    teamApi.getAll({ page, limit: membersPerPage })
      .then((res) => {
        setTeamMembers(res.data?.team ?? []);
        setTotalPages(Math.max(1, res.pagination?.totalPages ?? 1));
      })
      .catch(() => setTeamMembers([]))
      .finally(() => setLoading(false));
  }, [currentPage]);

  useEffect(() => {
    // Defer to avoid synchronous setState during effect execution (eslint rule)
    void Promise.resolve().then(() => fetchTeam(currentPage + 1));
  }, [fetchTeam, currentPage]);

  useRefetchOnWindowFocus(fetchTeam);

  const currentMembers = useMemo(() => sortTeamByRole(teamMembers), [teamMembers]);
  const activePage = Math.min(currentPage, totalPages - 1);

  const handleNext = () => {
    setCurrentPage((prev) => (prev + 1) % totalPages);
  };

  const handlePrevious = () => {
    setCurrentPage((prev) => (prev - 1 + totalPages) % totalPages);
  };

  return (
    <section className="relative w-full overflow-hidden border-b border-pb-border bg-pb-bg py-16 sm:py-20 lg:py-24" ref={ref}>
      <div className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="mb-12 text-center lg:mb-16"
        >
          <p className="mb-4 font-mono text-xs uppercase tracking-[0.22em] text-pb-accent">
            Our Team
          </p>
          <h2 className="font-display text-4xl font-semibold tracking-tight text-pb-text sm:text-5xl lg:text-6xl">
            Meet Our Amazing Team
          </h2>
          <p className="mx-auto mt-6 max-w-3xl text-lg leading-relaxed text-pb-muted sm:text-xl">
            Passionate experts dedicated to delivering exceptional AI and technology solutions
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {loading ? (
            <div className="col-span-full flex flex-col items-center justify-center py-16 text-pb-muted">
              <div className="mb-3 h-10 w-10 animate-spin rounded-full border-2 border-pb-border border-t-pb-accent" />
              <p>Loading team...</p>
            </div>
          ) : teamMembers.length === 0 ? (
            <div className="col-span-full">
              <EmptyState message="No team members yet." />
            </div>
          ) : (
            currentMembers.map((member, index) => {
              const imgUrl = getMemberImage(member);
              return (
                <motion.div
                  key={member._id}
                  initial={{ opacity: 0, y: 50 }}
                  animate={isInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  whileHover={{ y: -4 }}
                  className="group relative"
                >
                  <div className="relative flex h-full flex-col overflow-hidden rounded-sm border border-pb-border bg-pb-secondary p-6 transition-colors hover:border-pb-accent/40 sm:p-8">
                    <div className="relative mb-6">
                      <div className="relative mx-auto h-28 w-28 overflow-hidden rounded-full border border-pb-border bg-pb-surface sm:h-32 sm:w-32">
                        <motion.div className="relative h-full w-full overflow-hidden" whileHover={{ scale: 1.03 }} transition={{ duration: 0.3 }}>
                          {imgUrl ? (
                            <img src={imgUrl} alt={member.name} className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center bg-pb-surface">
                              <span className="font-display text-3xl font-semibold text-pb-muted sm:text-4xl">
                                {member.name.split(' ').map(n => n[0]).join('')}
                              </span>
                            </div>
                          )}
                        </motion.div>
                      </div>
                    </div>
                    <div className="mb-6 flex-grow text-center">
                      <h3 className="mb-2 font-display text-xl font-semibold text-pb-text sm:text-2xl">{member.name}</h3>
                      {(member.role || member.position) && (
                        <div className="mb-4 inline-block rounded-full border border-pb-border bg-pb-surface px-4 py-1.5 text-xs font-medium text-pb-accent sm:text-sm">
                          {member.role || member.position}
                        </div>
                      )}
                      {member.bio ? (
                        <div
                          className="rich-content text-left text-sm text-pb-muted sm:text-base"
                          dangerouslySetInnerHTML={{ __html: member.bio }}
                        />
                      ) : (
                        <p className="text-pb-muted leading-relaxed">—</p>
                      )}
                    </div>
                    <div className="flex items-center justify-center gap-3 border-t border-pb-border pt-5">
                      <motion.a href="mailto:info@pixalbotic.com" whileHover={{ scale: 1.05, y: -1 }} whileTap={{ scale: 0.95 }} className="flex h-9 w-9 items-center justify-center rounded-lg border border-pb-border bg-pb-surface text-pb-muted transition-colors hover:border-pb-accent/40 hover:text-pb-accent" aria-label="Email">
                        <MailIcon size={18} />
                      </motion.a>
                      <motion.a href="https://www.instagram.com/Pixal_Botics" target="_blank" rel="noopener noreferrer" whileHover={{ scale: 1.05, y: -1 }} whileTap={{ scale: 0.95 }} className="flex h-9 w-9 items-center justify-center rounded-lg border border-pb-border bg-pb-surface text-pb-muted transition-colors hover:border-pb-accent/40 hover:text-pb-accent" aria-label="Instagram">
                        <InstagramIcon size={18} />
                      </motion.a>
                      <motion.a href="https://www.linkedin.com/company/pixalbotics" target="_blank" rel="noopener noreferrer" whileHover={{ scale: 1.05, y: -1 }} whileTap={{ scale: 0.95 }} className="flex h-9 w-9 items-center justify-center rounded-lg border border-pb-border bg-pb-surface text-pb-muted transition-colors hover:border-pb-accent/40 hover:text-pb-accent" aria-label="LinkedIn">
                        <LinkedinIcon size={18} />
                      </motion.a>
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>

        {!loading && teamMembers.length > 0 && totalPages > 1 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-10 flex items-center justify-center gap-4"
          >
            <button
              type="button"
              onClick={handlePrevious}
              className="rounded-full border border-pb-border bg-pb-surface px-4 py-2 text-sm font-medium text-pb-text transition-colors hover:border-pb-accent/40"
              aria-label="Previous page"
            >
              Previous
            </button>

            <div className="flex items-center gap-2">
              {Array.from({ length: totalPages }).map((_, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setCurrentPage(index)}
                  className={`h-2 rounded-full transition-all ${
                    index === activePage ? 'w-8 bg-pb-accent' : 'w-2 bg-pb-border hover:bg-pb-muted'
                  }`}
                  aria-label={`Go to page ${index + 1}`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={handleNext}
              className="rounded-full border border-pb-border bg-pb-surface px-4 py-2 text-sm font-medium text-pb-text transition-colors hover:border-pb-accent/40"
              aria-label="Next page"
            >
              Next
            </button>
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mt-16 text-center lg:mt-20"
        >
          <div className="mx-auto max-w-4xl rounded-sm border border-pb-border bg-pb-secondary p-8 sm:p-12 lg:p-16">
            <h3 className="mb-4 font-display text-2xl font-semibold text-pb-text sm:text-3xl lg:text-4xl">
              Join Our Team
            </h3>
            <p className="mb-8 text-lg leading-relaxed text-pb-muted sm:text-xl">
              We&apos;re always looking for talented individuals to join our growing team. If you&apos;re passionate about AI, technology, and innovation, we&apos;d love to hear from you.
            </p>
            <motion.a
              href="/contact"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="inline-block rounded-full bg-pb-accent px-8 py-4 font-medium text-white transition-colors hover:bg-[#6849e8]"
            >
              View Open Positions
            </motion.a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
