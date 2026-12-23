import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CircleCheck } from 'lucide-react';
import { AsyncState, Badge, Card, Reveal, SampleDataNotice, Skeleton } from '@/components/common';
import { Container } from '@/components/layout';
import { sectionPath } from '@/data/navigation';
import { projectTitle } from '@/data/seo';
import { useApiResource } from '@/hooks';
import { blurIn, EASE, fadeIn, staggerContainer } from '@/animations';
import ProjectLinks from '@/sections/Projects/ProjectLinks';
import ProjectThumbnail from '@/sections/Projects/ProjectThumbnail';
import { portfolioApi } from '@/services/portfolioApi';
import NotFoundPage from './NotFoundPage';

/** Blank-line separated text → paragraphs. */
const paragraphs = (text = '') =>
  text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

function MetaItem({ label, value }) {
  if (!value) return null;
  return (
    <div>
      <dt className="font-mono text-xs tracking-wider text-subtle uppercase">{label}</dt>
      <dd className="mt-1.5 text-heading">{value}</dd>
    </div>
  );
}

function PagerLink({ project, direction }) {
  const next = direction === 'next';
  const ArrowIcon = next ? ArrowRight : ArrowLeft;
  return (
    <Link
      to={`/projects/${project.slug}`}
      className={`group flex flex-col gap-1 rounded-2xl border border-line bg-surface/60 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-line-accent ${next ? 'items-end text-right' : ''}`}
    >
      <span className="inline-flex items-center gap-2 font-mono text-xs text-subtle">
        {!next && <ArrowIcon aria-hidden="true" className="size-3.5" />}
        {next ? 'Next project' : 'Previous project'}
        {next && <ArrowIcon aria-hidden="true" className="size-3.5" />}
      </span>
      <span className="font-display font-semibold text-heading group-hover:text-cyan">
        {project.title}
      </span>
    </Link>
  );
}

/** Previous/next navigation — uses the (cached) project list; hidden if unavailable. */
function ProjectPager({ currentId }) {
  const { status, data } = useApiResource('projects', portfolioApi.getProjects);
  if (status !== 'success' || data.length < 2) return null;

  const index = data.findIndex((p) => p.id === currentId);
  if (index === -1) return null;
  const prev = data[(index - 1 + data.length) % data.length];
  const next = data[(index + 1) % data.length];

  return (
    <nav
      aria-label="More projects"
      className="mt-20 grid gap-4 border-t border-line pt-10 sm:grid-cols-2"
    >
      <PagerLink project={prev} direction="prev" />
      <PagerLink project={next} direction="next" />
    </nav>
  );
}

function DetailsSkeleton() {
  return (
    <div className="max-w-3xl space-y-5 pt-8">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="h-14 w-3/4" />
      <Skeleton className="h-5 w-full" />
      <Skeleton className="mt-10 aspect-video w-full max-w-none" />
    </div>
  );
}

function ProjectDetails({ project }) {
  return (
    <>
      <title>{projectTitle(project)}</title>

      <motion.header
        variants={staggerContainer(0.1)}
        initial="hidden"
        animate="visible"
        className="max-w-3xl"
      >
        <motion.div variants={fadeIn('up', 0, 12)} className="mt-8 flex flex-wrap gap-2">
          <Badge tone="accent">{project.category}</Badge>
          {project.year && <Badge>{project.year}</Badge>}
          {project.isSample && <Badge>Sample</Badge>}
        </motion.div>
        <motion.h1
          id="project-title"
          variants={blurIn()}
          className="mt-5 text-display-lg font-bold"
        >
          {project.title}
        </motion.h1>
        {project.summary && (
          <motion.p variants={fadeIn('up')} className="mt-5 text-lg text-muted">
            {project.summary}
          </motion.p>
        )}
        <motion.div variants={fadeIn('up')}>
          <ProjectLinks project={project} size="md" className="mt-8 flex flex-wrap gap-3" />
        </motion.div>
      </motion.header>

      {project.isSample && <SampleDataNotice items={[project]} className="mt-10" />}

      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 1, delay: 0.3, ease: EASE.cinematic }}
        className="group mt-14 overflow-hidden rounded-3xl border border-line shadow-card"
      >
        <ProjectThumbnail project={project} className="aspect-video w-full" />
      </motion.div>

      <div className="mt-16 grid gap-12 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-12">
          <Reveal as="section" aria-labelledby="overview-heading">
            <h2 id="overview-heading" className="text-2xl font-semibold">
              Overview
            </h2>
            <div className="mt-5 space-y-4 leading-relaxed text-muted">
              {paragraphs(project.description).map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </Reveal>

          {project.features?.length > 0 && (
            <Reveal as="section" aria-labelledby="features-heading">
              <h2 id="features-heading" className="text-2xl font-semibold">
                Key features
              </h2>
              <ul className="mt-5 space-y-3">
                {project.features.map((feature, i) => (
                  <li key={`${feature}-${i}`} className="flex items-start gap-3 text-muted">
                    <CircleCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-cyan" />
                    {feature}
                  </li>
                ))}
              </ul>
            </Reveal>
          )}

          {project.challenges && (
            <Reveal as="section" aria-labelledby="challenges-heading">
              <h2 id="challenges-heading" className="text-2xl font-semibold">
                Challenges &amp; solutions
              </h2>
              <p className="mt-5 leading-relaxed whitespace-pre-line text-muted">
                {project.challenges}
              </p>
            </Reveal>
          )}
        </div>

        <Reveal as="aside" direction="left" aria-label="Project details">
          <Card className="lg:sticky lg:top-28">
            <dl className="space-y-6">
              <MetaItem label="Role" value={project.role} />
              <MetaItem label="Year" value={project.year} />
              <MetaItem label="Category" value={project.category} />
              {project.technologies?.length > 0 && (
                <div>
                  <dt className="font-mono text-xs tracking-wider text-subtle uppercase">
                    Technologies
                  </dt>
                  <dd className="mt-3 flex flex-wrap gap-2">
                    {project.technologies.map((tech) => (
                      <Badge key={tech}>{tech}</Badge>
                    ))}
                  </dd>
                </div>
              )}
            </dl>
          </Card>
        </Reveal>
      </div>

      <ProjectPager currentId={project.id} />
    </>
  );
}

export default function ProjectDetailsPage() {
  const { slug } = useParams();
  const { status, data, error, retry } = useApiResource(
    `project:${slug}`,
    portfolioApi.getProject,
    slug,
  );

  if (status === 'error' && error?.status === 404) return <NotFoundPage />;

  return (
    <article className="pt-(--nav-height)" aria-labelledby="project-title">
      <Container className="py-14 sm:py-20">
        <Link
          to={sectionPath('projects')}
          className="group inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-heading"
        >
          <ArrowLeft
            aria-hidden="true"
            className="size-4 transition-transform group-hover:-translate-x-1"
          />
          All projects
        </Link>

        <AsyncState
          status={status}
          error={error}
          onRetry={retry}
          label="this project"
          skeleton={<DetailsSkeleton />}
        >
          {data && <ProjectDetails project={data} />}
        </AsyncState>
      </Container>
    </article>
  );
}
