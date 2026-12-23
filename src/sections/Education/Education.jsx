import { motion } from 'framer-motion';
import { ArrowUpRight, Award, FileText } from 'lucide-react';
import {
  AsyncState,
  Badge,
  Icon,
  SampleDataNotice,
  SectionHeading,
  SkeletonGrid,
  SpotlightCard,
} from '@/components/common';
import { Section } from '@/components/layout';
import { sectionIntros } from '@/data/portfolioData';
import { useApiResource } from '@/hooks';
import { fadeIn, staggerContainer } from '@/animations';
import { portfolioApi } from '@/services/portfolioApi';
import { credentialKind } from '@/utils/credential';
import CertificateCard from './CertificateCard';

/** Entry types shown as compact lists (certificates get their own card grid). */
const GROUPS = [
  { type: 'course', title: 'Courses', icon: 'book-open' },
  { type: 'achievement', title: 'Achievements', icon: 'trophy' },
];

const IconTile = ({ name }) => (
  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-accent/30 to-cyan/10 text-cyan ring-1 ring-line-accent transition-transform duration-500 group-hover/spot:scale-110">
    <Icon name={name} size={22} />
  </span>
);

/** Certificate link: image thumbnail, PDF link, or an external verification link. */
function CredentialLink({ item }) {
  const url = item.credentialUrl;
  const kind = credentialKind(url);
  if (kind === 'none') return null;
  const isImage = kind === 'image';
  const isPdf = kind === 'pdf';
  const label = isPdf ? 'View certificate (PDF)' : isImage ? 'View certificate' : 'View credential';
  const LinkIcon = isPdf ? FileText : ArrowUpRight;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="group/cred mt-3 inline-flex flex-col items-start gap-2 text-xs text-cyan hover:text-cyan-bright"
    >
      {isImage && (
        <img
          src={url}
          alt={`Certificate: ${item.qualification}`}
          width="160"
          height="96"
          loading="lazy"
          className="h-24 w-auto max-w-full rounded-lg border border-line-strong object-cover transition-transform duration-300 group-hover/cred:scale-[1.02]"
        />
      )}
      <span className="inline-flex items-center gap-1">
        <LinkIcon aria-hidden="true" className="size-3.5" />
        {label}
        <span className="sr-only">for {item.qualification} (opens in a new tab)</span>
      </span>
    </a>
  );
}

function AcademicCard({ item }) {
  return (
    <SpotlightCard as="article" className="h-full">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <IconTile name="graduation-cap" />
        <div className="flex-1">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-xl font-semibold">{item.qualification}</h3>
              {item.field && <p className="mt-1 text-sm text-body">{item.field}</p>}
              <p className="mt-1 text-sm text-accent-bright">{item.institution}</p>
            </div>
            <Badge tone="cyan">{item.duration}</Badge>
          </div>
          {item.description && (
            <p className="mt-4 text-sm leading-relaxed text-muted">{item.description}</p>
          )}
          <CredentialLink item={item} />
        </div>
      </div>
    </SpotlightCard>
  );
}

function GroupCard({ title, icon, items }) {
  return (
    <SpotlightCard as="article" className="h-full">
      <div className="flex items-center gap-4">
        <IconTile name={icon} />
        <h3 className="text-lg font-semibold">{title}</h3>
      </div>
      <ul className="mt-6 divide-y divide-line">
        {items.map((item) => (
          <li key={item.id} className="py-4 first:pt-0 last:pb-0">
            <p className="font-medium text-heading">{item.qualification}</p>
            <p className="mt-1 font-mono text-xs text-subtle">
              {item.institution} · {item.duration}
            </p>
            <CredentialLink item={item} />
          </li>
        ))}
      </ul>
    </SpotlightCard>
  );
}

const listMotion = {
  variants: staggerContainer(0.1),
  initial: 'hidden',
  whileInView: 'visible',
  viewport: { once: true, amount: 0.1 },
};

function EducationGrid({ entries }) {
  const academic = entries.filter((e) => e.type === 'academic');
  const certificates = entries.filter((e) => e.type === 'certificate');
  const groups = GROUPS.map((g) => ({
    ...g,
    items: entries.filter((e) => e.type === g.type),
  })).filter((g) => g.items.length > 0);

  return (
    <div className="space-y-12">
      {academic.length > 0 && (
        <motion.ul {...listMotion} className="grid grid-cols-1 gap-5">
          {academic.map((item) => (
            <motion.li key={item.id} variants={fadeIn('up')}>
              <AcademicCard item={item} />
            </motion.li>
          ))}
        </motion.ul>
      )}

      {certificates.length > 0 && (
        <div>
          <h3 className="mb-6 flex items-center gap-3 text-xl font-semibold">
            <Award aria-hidden="true" className="size-5 text-cyan" />
            Certificates
            <span className="font-mono text-xs font-normal text-subtle">{certificates.length}</span>
          </h3>
          <motion.ul
            {...listMotion}
            className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3"
          >
            {certificates.map((item) => (
              <motion.li key={item.id} variants={fadeIn('up')} className="h-full">
                <CertificateCard item={item} />
              </motion.li>
            ))}
          </motion.ul>
        </div>
      )}

      {groups.length > 0 && (
        <motion.ul {...listMotion} className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {groups.map(({ type, title, icon, items }) => (
            <motion.li key={type} variants={fadeIn('up')}>
              <GroupCard title={title} icon={icon} items={items} />
            </motion.li>
          ))}
        </motion.ul>
      )}
    </div>
  );
}

export default function Education() {
  const { status, data, error, retry } = useApiResource('education', portfolioApi.getEducation);

  return (
    <Section id="education" labelledBy="education-heading">
      <SectionHeading
        id="education-heading"
        index="05"
        eyebrow="Education"
        title="Education & Certificates"
        description={sectionIntros.education}
      />
      <AsyncState
        status={status}
        error={error}
        onRetry={retry}
        isEmpty={!data?.length}
        label="education"
        emptyMessage="Education and certificates will appear here once they are added."
        skeleton={<SkeletonGrid count={3} className="lg:grid-cols-3" />}
      >
        <SampleDataNotice items={data} className="mb-8" />
        <EducationGrid entries={data ?? []} />
      </AsyncState>
    </Section>
  );
}
