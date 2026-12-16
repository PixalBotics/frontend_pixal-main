'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useInView } from 'framer-motion';
import { images } from '@/images';
import Button from './ui/Button';
import Container from './ui/Container';
import SectionHeading from './ui/SectionHeading';
import FadeIn from './ui/FadeIn';
import AmbientGlow from './ui/AmbientGlow';
import EmptyState from './ui/EmptyState';
import ListPagination from './ui/ListPagination';
import { projectsApi, type Project, getProjectDisplayImage } from '@/api';
import { useRefetchOnWindowFocus } from '@/hooks';
import { type PaginationMeta } from '@/lib/pagination';
import ProjectFlipCard, { projectDescriptionPreview } from './ProjectFlipCard';
import { RocketIcon, SparklesIcon, ZapIcon } from './ui/Icons';

const HOME_PAGE_SIZE = 6;
const ICONS = [RocketIcon, SparklesIcon, ZapIcon];

function getProjectImage(project: Project, index: number) {
  const url = getProjectDisplayImage(project);
  if (url) return url;
  const fallbacks = [
    '/images/hero/engineering-workspace.jpg',
    '/images/services/ai-operations-dashboard.png',
    '/images/technology/semiconductor-chip.jpg',
    images.robots.solution1,
    images.robots.solution2,
    images.robots.solution3,
  ];
  return fallbacks[index % fallbacks.length];
}

export default function Projects({ initialProjects = [] }: { initialProjects?: Project[] }) {
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [loading, setLoading] = useState(initialProjects.length === 0);
  const hasDataRef = useRef(initialProjects.length > 0);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-80px' });

  const fetchProjects = useCallback(() => {
    if (!hasDataRef.current) setLoading(true);
    projectsApi
      .getAll({ page, limit: HOME_PAGE_SIZE, sortBy: '-createdAt' })
      .then((res) => {
        const list = res.data?.projects ?? [];
        if (list.length === 0 && page > 1) {
          setPage(1);
          return;
        }
        setProjects(list);
        setPagination(res.pagination ?? null);
      })
      .catch(() => {
        setProjects([]);
        setPagination(null);
      })
      .finally(() => setLoading(false));
  }, [page]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  useRefetchOnWindowFocus(fetchProjects);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden border-b border-pb-border bg-pb-bg py-16 sm:py-20 lg:py-24"
    >
      <AmbientGlow tone="accent" side="both" />
      <Container className="relative z-10">
        <FadeIn>
          <SectionHeading
            eyebrow="07 / Projects"
            title="Featured work from the Pixalbotics portfolio."
            description="Real products and platforms engineered for clients — screenshots and case studies from live delivery."
          />
        </FadeIn>

        {loading ? (
          <div className="mt-12 flex flex-col items-center justify-center py-16 text-pb-muted">
            <div className="mb-3 h-10 w-10 animate-spin rounded-full border-2 border-pb-border border-t-pb-accent" />
            <p>Loading projects...</p>
          </div>
        ) : projects.length === 0 ? (
          <div className="mt-12">
            <EmptyState message="No projects yet." />
          </div>
        ) : (
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {projects.map((project, index) => {
              const Icon = ICONS[index % ICONS.length];
              const imageSrc = getProjectImage(project, index);
              return (
                <ProjectFlipCard
                  key={project._id}
                  project={project}
                  imageSrc={imageSrc}
                  index={index}
                  isInView={isInView}
                  Icon={Icon}
                  descriptionPreview={projectDescriptionPreview(project.description)}
                  imagePriority={index < 3}
                />
              );
            })}
          </div>
        )}

        <ListPagination meta={pagination} onPageChange={setPage} isLoading={loading} />

        <div className="mt-12 text-center">
          <Link href="/projects">
            <Button size="lg" showArrow>
              View All Projects
            </Button>
          </Link>
        </div>
      </Container>
    </section>
  );
}
