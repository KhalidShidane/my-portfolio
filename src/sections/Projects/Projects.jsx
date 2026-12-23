import { useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import {
  AsyncState,
  Reveal,
  SampleDataNotice,
  SectionHeading,
  SkeletonGrid,
} from '@/components/common';
import { Section } from '@/components/layout';
import { sectionIntros } from '@/data/portfolioData';
import { useApiResource } from '@/hooks';
import { EASE } from '@/animations';
import { portfolioApi } from '@/services/portfolioApi';
import { cn } from '@/utils';
import ProjectCard from './ProjectCard';

const ALL = 'All';

function ProjectFilters({ categories, active, onChange }) {
  return (
    <div role="group" aria-label="Filter projects by category" className="flex flex-wrap gap-2">
      {categories.map((category) => {
        const isActive = category === active;
        return (
          <button
            key={category}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(category)}
            className={cn(
              'relative rounded-full border px-5 py-2 text-sm transition-colors duration-300',
              isActive
                ? 'border-transparent text-white'
                : 'border-line-strong text-muted hover:border-line-accent hover:text-heading',
            )}
          >
            {isActive && (
              <motion.span
                layoutId="project-filter-pill"
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-accent-solid shadow-glow"
                transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              />
            )}
            <span className="relative">{category}</span>
          </button>
        );
      })}
    </div>
  );
}

function ProjectGrid({ projects }) {
  const [active, setActive] = useState(ALL);
  // Layout animations measure every card; only enable them once filtering is used.
  const [animateLayout, setAnimateLayout] = useState(false);
  const changeFilter = (category) => {
    setAnimateLayout(true);
    setActive(category);
  };
  const categories = useMemo(() => [ALL, ...new Set(projects.map((p) => p.category))], [projects]);
  const current = categories.includes(active) ? active : ALL;
  const visible = current === ALL ? projects : projects.filter((p) => p.category === current);

  return (
    <>
      <SampleDataNotice items={projects} className="mb-8" />
      <Reveal className="mb-10 flex flex-wrap items-center justify-between gap-4">
        <ProjectFilters categories={categories} active={current} onChange={changeFilter} />
        <p className="font-mono text-xs text-subtle" aria-live="polite">
          Showing {visible.length} of {projects.length} projects
        </p>
      </Reveal>

      <LayoutGroup>
        <motion.ul layout={animateLayout} className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {visible.map((project) => (
              <motion.li
                key={project.id}
                layout={animateLayout}
                initial={{ opacity: 0, y: 24, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
                transition={{ duration: 0.5, ease: EASE.cinematic }}
                className="h-full"
              >
                <ProjectCard project={project} index={projects.indexOf(project)} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      </LayoutGroup>
    </>
  );
}

export default function Projects() {
  const { status, data, error, retry } = useApiResource('projects', portfolioApi.getProjects);

  return (
    <Section id="projects" labelledBy="projects-heading">
      <SectionHeading
        id="projects-heading"
        index="03"
        eyebrow="Projects"
        title="Selected work"
        description={sectionIntros.projects}
      />
      <AsyncState
        status={status}
        error={error}
        onRetry={retry}
        isEmpty={!data?.length}
        label="projects"
        emptyMessage="Projects will appear here once they are published."
        skeleton={<SkeletonGrid count={3} media />}
      >
        <ProjectGrid projects={data ?? []} />
      </AsyncState>
    </Section>
  );
}
