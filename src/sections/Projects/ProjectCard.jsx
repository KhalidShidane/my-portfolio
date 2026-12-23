import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Badge, SpotlightCard } from '@/components/common';
import ProjectLinks from './ProjectLinks';
import ProjectThumbnail from './ProjectThumbnail';

/** Reusable, presentational project card (list animations live in the parent). */
export default function ProjectCard({ project, index = 0 }) {
  const detailsPath = `/projects/${project.slug}`;
  const headingId = `project-${project.slug}`;

  return (
    <article aria-labelledby={headingId} className="h-full">
      <SpotlightCard padding="none" className="group flex h-full flex-col">
        <Link
          to={detailsPath}
          tabIndex={-1}
          aria-hidden="true"
          className="relative block aspect-16/10 overflow-hidden border-b border-line"
        >
          <ProjectThumbnail project={project} index={index} className="h-full w-full" />
          <span className="absolute top-4 left-4 flex gap-2">
            <Badge tone="overlay">{project.category}</Badge>
            {project.isSample && <Badge tone="overlay">Sample</Badge>}
          </span>
        </Link>

        <div className="flex flex-1 flex-col p-6">
          <h3 id={headingId} className="text-xl font-semibold">
            <Link
              to={detailsPath}
              className="inline-flex items-start gap-2 transition-colors hover:text-cyan"
            >
              {project.title}
              <ArrowUpRight
                aria-hidden="true"
                className="mt-1 size-4 shrink-0 text-subtle transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-cyan"
              />
            </Link>
          </h3>
          {project.summary && (
            <p className="mt-3 text-sm leading-relaxed text-muted">{project.summary}</p>
          )}

          {project.technologies?.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="Technologies">
              {project.technologies.map((tech) => (
                <li key={tech}>
                  <Badge>{tech}</Badge>
                </li>
              ))}
            </ul>
          )}

          <ProjectLinks project={project} className="mt-auto flex flex-wrap gap-3 pt-7" />
        </div>
      </SpotlightCard>
    </article>
  );
}
