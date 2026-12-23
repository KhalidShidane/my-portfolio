import { motion } from 'framer-motion';
import { Icon, ProfileVisual, Reveal, SectionHeading, SpotlightCard } from '@/components/common';
import { Section } from '@/components/layout';
import { about } from '@/data/portfolioData';
import { fadeIn, staggerContainer, VIEWPORT } from '@/animations';
import { hasValue } from '@/utils';

function InfoValue({ label, value }) {
  if (label === 'Email' && hasValue(value)) {
    return (
      <a href={`mailto:${value}`} className="break-all text-heading hover:text-cyan">
        {value}
      </a>
    );
  }
  return <span className="text-heading">{value}</span>;
}

export default function About() {
  return (
    <Section id="about" labelledBy="about-heading">
      <SectionHeading id="about-heading" index="01" eyebrow="About me" title={about.heading} />

      <div className="grid items-start gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <Reveal
          direction="right"
          className="mx-auto w-full max-w-[17rem] sm:max-w-sm lg:sticky lg:top-28"
        >
          <ProfileVisual />
        </Reveal>

        <div>
          <motion.div
            variants={staggerContainer(0.12)}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT}
            className="space-y-5 text-base leading-relaxed text-muted sm:text-lg"
          >
            {about.bio.map((paragraph) => (
              <motion.p key={paragraph} variants={fadeIn('up', 0, 20)}>
                {paragraph}
              </motion.p>
            ))}
          </motion.div>

          <motion.dl
            variants={staggerContainer(0.08)}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT}
            className="mt-10 grid gap-4 sm:grid-cols-2"
          >
            {about.info.map(({ icon, label, value }) => (
              <motion.div
                key={label}
                variants={fadeIn('up', 0, 16)}
                className="relative rounded-2xl border border-line bg-surface/70 py-5 pr-5 pl-20 text-sm shadow-card backdrop-blur-sm"
              >
                <dt className="font-mono text-xs tracking-wider text-subtle uppercase">
                  <span
                    aria-hidden="true"
                    className="absolute top-1/2 left-5 grid size-11 -translate-y-1/2 place-items-center rounded-xl border border-line-accent bg-accent/10 text-accent-bright"
                  >
                    <Icon name={icon} size={20} />
                  </span>
                  {label}
                </dt>
                <dd className="mt-1 truncate">
                  <InfoValue label={label} value={value} />
                </dd>
              </motion.div>
            ))}
          </motion.dl>
        </div>
      </div>

      <div className="mt-20">
        <Reveal>
          <h3 className="mb-8 text-xl font-semibold sm:text-2xl">Professional interests</h3>
        </Reveal>
        <motion.ul
          variants={staggerContainer()}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT}
          className="grid gap-5 md:grid-cols-3"
        >
          {about.interests.map(({ icon, title, description }) => (
            <motion.li key={title + description} variants={fadeIn('up')}>
              <SpotlightCard className="h-full">
                <span className="grid size-12 place-items-center rounded-2xl bg-linear-to-br from-accent/25 to-cyan/10 text-cyan ring-1 ring-line-accent transition-transform duration-500 group-hover/spot:scale-110 group-hover/spot:rotate-6">
                  <Icon name={icon} size={22} />
                </span>
                <h4 className="mt-6 text-lg font-semibold">{title}</h4>
                <p className="mt-2 text-sm text-muted">{description}</p>
              </SpotlightCard>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </Section>
  );
}
