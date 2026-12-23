import { useRef } from 'react';
import { Briefcase, Calendar, MapPin } from 'lucide-react';
import {
  AsyncState,
  Badge,
  Reveal,
  SampleDataNotice,
  SectionHeading,
  SkeletonCard,
  SpotlightCard,
} from '@/components/common';
import { Section } from '@/components/layout';
import { sectionIntros } from '@/data/portfolioData';
import { useApiResource } from '@/hooks';
import { useScrollProgressLine } from '@/animations';
import { portfolioApi } from '@/services/portfolioApi';
import { cn } from '@/utils';

function TimelineItem({ item, index }) {
  const onLeft = index % 2 === 0;

  return (
    <li className="relative grid gap-4 pl-12 md:grid-cols-2 md:gap-16 md:pl-0">
      <span
        aria-hidden="true"
        className="absolute top-7 left-4 z-10 grid size-5 -translate-x-1/2 place-items-center rounded-full border border-line-accent bg-canvas md:left-1/2"
      >
        <span className="size-2 rounded-full bg-cyan shadow-glow-cyan" />
      </span>

      {/* Duration (opposite side on desktop) */}
      <Reveal
        direction={onLeft ? 'left' : 'right'}
        className={cn(
          'hidden pt-6 md:row-start-1 md:block',
          onLeft ? 'md:col-start-2' : 'md:col-start-1 md:text-right',
        )}
      >
        <p className="font-mono text-sm text-cyan">{item.duration}</p>
        {item.location && <p className="mt-1 text-sm text-subtle">{item.location}</p>}
      </Reveal>

      <Reveal
        direction={onLeft ? 'right' : 'left'}
        className={cn('md:row-start-1', onLeft ? 'md:col-start-1' : 'md:col-start-2')}
      >
        <SpotlightCard as="article">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-muted md:hidden">
            <span className="inline-flex items-center gap-1.5">
              <Calendar aria-hidden="true" className="size-3.5 text-cyan" />
              {item.duration}
            </span>
            {item.location && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin aria-hidden="true" className="size-3.5 text-cyan" />
                {item.location}
              </span>
            )}
          </div>
          <h3 className="mt-3 text-xl font-semibold md:mt-0">{item.position}</h3>
          <p className="mt-1 inline-flex items-center gap-2 text-sm text-accent-bright">
            <Briefcase aria-hidden="true" className="size-4" />
            {item.organization}
          </p>
          <p className="mt-4 text-sm leading-relaxed whitespace-pre-line text-muted">
            {item.description}
          </p>
          {item.technologies?.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="Technologies used">
              {item.technologies.map((tech) => (
                <li key={tech}>
                  <Badge>{tech}</Badge>
                </li>
              ))}
            </ul>
          )}
        </SpotlightCard>
      </Reveal>
    </li>
  );
}

function Timeline({ items }) {
  const scope = useRef(null);
  const progressRef = useRef(null);
  useScrollProgressLine(scope, progressRef);

  return (
    <div ref={scope} className="relative">
      <div aria-hidden="true" className="absolute top-0 bottom-0 left-4 w-px bg-line md:left-1/2">
        <div
          ref={progressRef}
          className="absolute inset-0 origin-top bg-linear-to-b from-accent via-cyan to-accent/0"
        />
      </div>
      <ol className="space-y-10 md:space-y-16">
        {items.map((item, i) => (
          <TimelineItem key={item.id} item={item} index={i} />
        ))}
      </ol>
    </div>
  );
}

export default function Experience() {
  const { status, data, error, retry } = useApiResource('experience', portfolioApi.getExperience);

  return (
    <Section id="experience" labelledBy="experience-heading">
      <SectionHeading
        id="experience-heading"
        index="04"
        eyebrow="Experience"
        title="Professional journey"
        description={sectionIntros.experience}
      />
      <AsyncState
        status={status}
        error={error}
        onRetry={retry}
        isEmpty={!data?.length}
        label="experience"
        emptyMessage="Professional experience will appear here once it is added."
        skeleton={
          <div className="space-y-6 md:w-1/2">
            <SkeletonCard lines={3} />
            <SkeletonCard lines={3} />
          </div>
        }
      >
        <SampleDataNotice items={data} className="mb-8" />
        <Timeline items={data ?? []} />
      </AsyncState>
    </Section>
  );
}
