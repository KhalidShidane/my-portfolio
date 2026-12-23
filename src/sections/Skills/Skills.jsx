import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  AsyncState,
  Icon,
  SampleDataNotice,
  SectionHeading,
  SkeletonGrid,
  SpotlightCard,
} from '@/components/common';
import { Section } from '@/components/layout';
import { sectionIntros, skillCategories } from '@/data/portfolioData';
import { useApiResource } from '@/hooks';
import { fadeIn, staggerContainer } from '@/animations';
import { portfolioApi } from '@/services/portfolioApi';
import { cn } from '@/utils';

/**
 * Bento spans on a 6-column grid: rows of three, with a short last row
 * stretched to fill (2 → halves, 1 → full width). Literal class names so
 * Tailwind can detect them.
 */
function spanClasses(index, total) {
  const remainder = total % 3;
  const inLastRow = remainder !== 0 && index >= total - remainder;
  const lg = !inLastRow ? 'lg:col-span-2' : remainder === 2 ? 'lg:col-span-3' : 'lg:col-span-6';
  const md = total % 2 === 1 && index === total - 1 ? 'md:col-span-2' : '';
  return cn(lg, md);
}

/** First real letter of a skill name, used as a monogram tile. */
const monogram = (name) =>
  name
    .replace(/[^a-z0-9]/gi, '')
    .charAt(0)
    .toUpperCase() || '•';

function SkillTile({ skill }) {
  const hasLevel = typeof skill.proficiency === 'number';
  return (
    <li className="group/skill relative overflow-hidden rounded-xl border border-line bg-deep/60 px-3 py-2.5 text-sm text-body transition-all duration-300 hover:-translate-y-0.5 hover:border-line-accent hover:bg-surface-raised">
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="grid size-7 shrink-0 place-items-center rounded-lg bg-surface-overlay font-mono text-xs text-accent-bright transition-colors duration-300 group-hover/skill:bg-accent-solid group-hover/skill:text-white"
        >
          {skill.icon ? <Icon name={skill.icon} size={14} /> : monogram(skill.name)}
        </span>
        <span className="truncate" title={skill.name}>
          {skill.name}
        </span>
        {hasLevel && <span className="sr-only">, proficiency {skill.proficiency}%</span>}
      </div>
      {hasLevel && (
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-linear-to-r from-accent to-cyan"
          style={{ transform: `scaleX(${skill.proficiency / 100})` }}
        />
      )}
    </li>
  );
}

function SkillCategoryCard({ category }) {
  const { title, icon, description, skills } = category;
  return (
    <SpotlightCard className="h-full">
      <div className="flex items-start gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-accent/30 to-cyan/10 text-cyan ring-1 ring-line-accent transition-all duration-500 group-hover/spot:shadow-glow-cyan">
          <Icon name={icon} size={22} />
        </span>
        <div>
          <h3 className="text-lg font-semibold">{title}</h3>
          <p className="mt-1 text-sm text-muted">{description}</p>
        </div>
      </div>
      <ul className="mt-7 grid grid-cols-2 gap-2.5" aria-label={`${title} skills`}>
        {skills.map((skill) => (
          <SkillTile key={skill.id} skill={skill} />
        ))}
      </ul>
    </SpotlightCard>
  );
}

export default function Skills() {
  const { status, data, error, retry } = useApiResource('skills', portfolioApi.getSkills);

  // Group API skills under the configured categories; hide empty categories.
  const groups = useMemo(
    () =>
      skillCategories
        .map((category) => ({
          ...category,
          skills: (data ?? []).filter((skill) => skill.category === category.id),
        }))
        .filter((group) => group.skills.length > 0),
    [data],
  );

  return (
    <Section id="skills" labelledBy="skills-heading">
      <SectionHeading
        id="skills-heading"
        index="02"
        eyebrow="Skills"
        title="Skills & Technologies"
        description={sectionIntros.skills}
      />

      <AsyncState
        status={status}
        error={error}
        onRetry={retry}
        isEmpty={groups.length === 0}
        label="skills"
        emptyMessage="Skills will appear here once they are added."
        skeleton={<SkeletonGrid count={3} />}
      >
        <SampleDataNotice items={data} className="mb-8" />
        <motion.ul
          variants={staggerContainer(0.1)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          className="grid gap-5 md:grid-cols-2 lg:grid-cols-6"
        >
          {groups.map((category, i) => (
            <motion.li
              key={category.id}
              variants={fadeIn('up')}
              className={spanClasses(i, groups.length)}
            >
              <SkillCategoryCard category={category} />
            </motion.li>
          ))}
        </motion.ul>
      </AsyncState>
    </Section>
  );
}
