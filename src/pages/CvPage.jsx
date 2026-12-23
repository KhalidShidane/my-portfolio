import { useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Download, Mail, MapPin, RotateCw } from 'lucide-react';
import { Button, Icon, SampleDataNotice } from '@/components/common';
import { about, profile, skillCategories, socials } from '@/data/portfolioData';
import { useApiResource } from '@/hooks';
import { portfolioApi } from '@/services/portfolioApi';
import { cn, hasValue } from '@/utils';
import './cv.css';

/*
 * Printable CV, generated from the same content as the portfolio
 * (portfolioData.js + the API). "Download PDF" opens the print dialog,
 * where "Save as PDF" produces an A4 document. /cv?download opens it
 * automatically once everything has loaded.
 *
 * The sheet uses fixed paper colours (not theme tokens) so it looks the
 * same in dark mode, light mode and on paper.
 */

const real = (value) => (hasValue(value) ? String(value).trim() : '');
const stripProtocol = (url) => url.replace(/^https?:\/\//, '').replace(/\/+$/, '');

/* ---------------------------------------------------------------- pieces */

function SheetSection({ title, children, className }) {
  return (
    <section className={cn('mt-7 first:mt-0', className)}>
      <h2 className="mb-3.5 flex items-center gap-3 font-display text-[11px] font-semibold tracking-[0.22em] text-[#0b1220] uppercase">
        <span className="h-px w-5 bg-[#2563eb]" aria-hidden="true" />
        {title}
      </h2>
      {children}
    </section>
  );
}

function LoadingLines({ count = 3 }) {
  return (
    <div className="space-y-2 print:hidden" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          className="h-3 animate-pulse rounded bg-[#e2e8f0]"
          style={{ width: `${92 - i * 14}%` }}
        />
      ))}
    </div>
  );
}

/** Renders a section only when it has content; shows a placeholder while loading. */
function ResourceSection({ title, resource, lines, children }) {
  if (resource.status === 'loading') {
    return (
      <SheetSection title={title} className="print:hidden">
        <LoadingLines count={lines} />
      </SheetSection>
    );
  }
  if (resource.status === 'error') {
    return (
      <SheetSection title={title} className="print:hidden">
        <p className="flex flex-wrap items-center gap-2 text-[12px] text-[#b91c1c]">
          Could not load this section.
          <button
            type="button"
            onClick={resource.retry}
            className="inline-flex items-center gap-1 font-medium text-[#2563eb] underline-offset-2 hover:underline"
          >
            <RotateCw aria-hidden="true" className="size-3" /> Retry
          </button>
        </p>
      </SheetSection>
    );
  }
  if (!resource.data?.length) return null;
  return <SheetSection title={title}>{children(resource.data)}</SheetSection>;
}

function Tags({ items, label }) {
  if (!items?.length) return null;
  return (
    <ul className="mt-2 flex flex-wrap gap-1.5" aria-label={label}>
      {items.map((item) => (
        <li
          key={item}
          className="rounded-md bg-[#eff4ff] px-2 py-0.5 font-mono text-[10px] text-[#1d4ed8]"
        >
          {item}
        </li>
      ))}
    </ul>
  );
}

function EntryHeader({ title, subtitle, meta }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
      <div className="min-w-0">
        <h3 className="font-display text-[14px] leading-snug font-semibold text-[#0b1220]">
          {title}
        </h3>
        {subtitle && <p className="text-[12px] font-medium text-[#2563eb]">{subtitle}</p>}
      </div>
      {meta && (
        <p className="shrink-0 font-mono text-[10.5px] tracking-wide text-[#64748b]">{meta}</p>
      )}
    </div>
  );
}

function ContactItem({ icon, href, children }) {
  const content = (
    <>
      {icon}
      <span className="break-all">{children}</span>
    </>
  );
  const classes = 'inline-flex items-center gap-1.5 text-[11.5px] text-[#334155]';
  return href ? (
    <a href={href} className={cn(classes, 'hover:text-[#2563eb]')}>
      {content}
    </a>
  ) : (
    <span className={classes}>{content}</span>
  );
}

/* ---------------------------------------------------------------- columns */

function SideColumn({ skills }) {
  const languages = real(profile.languages);
  const availability = real(profile.availability);
  const links = socials.filter((s) => hasValue(s.href));

  const groups =
    skills.status === 'success'
      ? skillCategories
          .map((cat) => ({
            ...cat,
            items: skills.data.filter((skill) => skill.category === cat.id),
          }))
          .filter((cat) => cat.items.length)
      : [];

  return (
    <aside className="border-[#e2e8f0] sm:border-r sm:pr-7 print:border-r print:pr-7">
      {availability && (
        <div className="mb-7 rounded-lg border border-[#bbf7d0] bg-[#f0fdf4] px-3 py-2.5">
          <p className="flex items-center gap-2 text-[11.5px] font-semibold text-[#166534]">
            <span className="size-1.5 rounded-full bg-[#22c55e]" aria-hidden="true" />
            {availability}
          </p>
        </div>
      )}

      {skills.status === 'loading' && (
        <SheetSection title="Skills" className="print:hidden">
          <LoadingLines count={5} />
        </SheetSection>
      )}
      {groups.length > 0 && (
        <SheetSection title="Skills">
          <div className="space-y-4">
            {groups.map((group) => (
              <div key={group.id} className="cv-avoid-break">
                <h3 className="text-[11px] font-semibold text-[#0b1220]">{group.title}</h3>
                <ul className="mt-1.5 flex flex-wrap gap-1.5">
                  {group.items.map((skill) => (
                    <li
                      key={skill.id}
                      className="rounded-md border border-[#e2e8f0] px-2 py-0.5 text-[10.5px] text-[#334155]"
                    >
                      {skill.name}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </SheetSection>
      )}

      {languages && (
        <SheetSection title="Languages">
          <p className="text-[12px] text-[#334155]">{languages}</p>
        </SheetSection>
      )}

      {about.interests?.length > 0 && (
        <SheetSection title="Focus areas">
          <ul className="space-y-2.5">
            {about.interests.map((item) => (
              <li key={item.title} className="flex gap-2.5">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-md bg-[#eff4ff] text-[#2563eb]">
                  <Icon name={item.icon} className="size-3" />
                </span>
                <span className="text-[11.5px] leading-snug font-medium text-[#334155]">
                  {item.title}
                </span>
              </li>
            ))}
          </ul>
        </SheetSection>
      )}

      {links.length > 0 && (
        <SheetSection title="Profiles">
          <ul className="space-y-2">
            {links.map((link) => (
              <li key={link.id}>
                <a
                  href={link.href}
                  className="flex items-start gap-2 text-[11px] text-[#334155] hover:text-[#2563eb]"
                >
                  <Icon name={link.icon} className="mt-0.5 size-3.5 shrink-0 text-[#2563eb]" />
                  <span className="min-w-0">
                    <span className="block font-semibold text-[#0b1220]">{link.label}</span>
                    <span className="block break-all text-[#64748b]">
                      {stripProtocol(link.href)}
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </SheetSection>
      )}
    </aside>
  );
}

function MainColumn({ experience, education }) {
  const intro = real(profile.intro) || real(profile.tagline);

  return (
    <div className="min-w-0">
      {intro && (
        <SheetSection title="Profile">
          <p className="text-[12.5px] leading-relaxed text-[#334155]">{intro}</p>
        </SheetSection>
      )}

      <ResourceSection title="Experience" resource={experience} lines={4}>
        {(items) => (
          <ol className="relative space-y-5 border-l border-[#dbe4f3] pl-5">
            {items.map((item) => (
              <li key={item.id} className="cv-avoid-break relative">
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 -left-[25px] size-2.5 rounded-full border-2 border-white bg-[#2563eb] ring-1 ring-[#2563eb]"
                />
                <EntryHeader
                  title={item.position}
                  subtitle={[item.organization, item.location].filter(Boolean).join(' · ')}
                  meta={item.duration}
                />
                {item.description && (
                  <p className="mt-1.5 text-[11.5px] leading-relaxed whitespace-pre-line text-[#475569]">
                    {item.description}
                  </p>
                )}
                <Tags items={item.technologies} label="Technologies used" />
              </li>
            ))}
          </ol>
        )}
      </ResourceSection>

      <EducationSections education={education} />
    </div>
  );
}

function EducationList({ items }) {
  return (
    <ul className="space-y-3.5">
      {items.map((item) => (
        <li key={item.id} className="cv-avoid-break">
          <EntryHeader
            title={item.qualification}
            subtitle={[item.institution, item.field].filter(Boolean).join(' · ')}
            meta={item.duration}
          />
          {item.description && (
            <p className="mt-1 text-[11.5px] leading-relaxed whitespace-pre-line text-[#475569]">
              {item.description}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}

function EducationSections({ education }) {
  if (education.status !== 'success') {
    return <ResourceSection title="Education" resource={education} lines={3} />;
  }
  const academic = education.data.filter((item) => item.type === 'academic');
  const other = education.data.filter((item) => item.type !== 'academic');
  return (
    <>
      {academic.length > 0 && (
        <SheetSection title="Education">
          <EducationList items={academic} />
        </SheetSection>
      )}
      {other.length > 0 && (
        <SheetSection title="Certifications & courses">
          <EducationList items={other} />
        </SheetSection>
      )}
    </>
  );
}

/* ---------------------------------------------------------------- page */

export default function CvPage() {
  const [params, setParams] = useSearchParams();
  const skills = useApiResource('skills', portfolioApi.getSkills);
  const experience = useApiResource('experience', portfolioApi.getExperience);
  const education = useApiResource('education', portfolioApi.getEducation);
  const photoRef = useRef(null);
  const autoPrinted = useRef(false);

  const resources = [skills, experience, education];
  const settled = resources.every((r) => r.status !== 'loading');
  const allItems = resources.flatMap((r) => (r.status === 'success' ? r.data : []));

  const name = real(profile.name);
  const role = real(profile.role);
  const email = real(profile.email);
  const location = real(profile.location);
  const photo = real(profile.image);

  /** Wait for fonts and the photo so the PDF never captures a half-loaded page. */
  const printSheet = async () => {
    try {
      await document.fonts?.ready;
      await photoRef.current?.decode?.();
    } catch {
      // A missing photo should not block the download.
    }
    window.print();
  };

  // "Download CV" in the navigation links to /cv?download — print once data is ready.
  const wantsDownload = params.has('download');
  useEffect(() => {
    if (!wantsDownload || !settled || autoPrinted.current) return;
    autoPrinted.current = true;
    setParams({}, { replace: true });
    const timer = setTimeout(printSheet, 350);
    return () => {
      clearTimeout(timer);
    };
  }, [wantsDownload, settled, setParams]);

  return (
    <div className="min-h-dvh bg-cinematic print:min-h-0 print:bg-none">
      <title>{name ? `${name} — CV` : 'Curriculum Vitae'}</title>

      {/* Toolbar (screen only) */}
      <header className="sticky top-0 z-20 border-b border-line surface-glass print:hidden">
        <div className="mx-auto flex h-16 max-w-[210mm] items-center justify-between gap-3 px-4 sm:px-0">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-heading"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            <span className="hidden xs:inline">Back to portfolio</span>
            <span className="xs:hidden">Back</span>
          </Link>
          <Button
            size="sm"
            icon={Download}
            onClick={printSheet}
            disabled={!settled}
            title={settled ? undefined : 'Loading CV content…'}
          >
            Download PDF
          </Button>
        </div>
      </header>

      <div className="mx-auto max-w-[210mm] px-4 pt-6 sm:px-0 print:hidden">
        <SampleDataNotice items={allItems} className="mb-4" />
        <p className="mb-5 text-center text-xs text-subtle">
          Tip: in the print dialog choose <strong className="text-muted">Save as PDF</strong> and
          turn off <strong className="text-muted">Headers and footers</strong>.
        </p>
      </div>

      {/* The A4 sheet */}
      <main className="px-4 pb-16 sm:px-0 print:p-0">
        <article
          className="cv-sheet mx-auto max-w-[210mm] overflow-hidden rounded-2xl bg-white text-[#334155] shadow-[0_40px_120px_-40px_rgb(0_0_0/0.7)] print:max-w-none print:overflow-visible print:rounded-none print:shadow-none"
          aria-label="Curriculum vitae"
        >
          <div
            aria-hidden="true"
            className="h-2 bg-linear-to-r from-[#1d4ed8] via-[#2563eb] to-[#06b6d4]"
          />

          {/* Header */}
          <div className="relative px-6 pt-8 pb-6 sm:px-[14mm] sm:pt-[12mm] print:px-[14mm] print:pt-[12mm]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-[radial-gradient(circle,rgb(37_99_235/0.08),transparent_70%)]"
            />
            <div className="relative flex flex-col-reverse gap-5 sm:flex-row sm:items-center sm:justify-between print:flex-row print:items-center print:justify-between">
              <div className="min-w-0">
                <p className="font-mono text-[10.5px] tracking-[0.3em] text-[#64748b] uppercase">
                  Curriculum Vitae
                </p>
                <h1 className="mt-2 font-display text-[30px] leading-[1.05] font-bold tracking-tight text-[#0b1220] capitalize sm:text-[36px] print:text-[36px]">
                  {name || 'Your Name'}
                </h1>
                {role && (
                  <p className="mt-2 text-[13px] font-semibold tracking-[0.14em] text-[#2563eb] uppercase">
                    {role}
                  </p>
                )}
                {real(profile.tagline) && (
                  <p className="mt-3 max-w-[115mm] text-[12.5px] leading-relaxed text-[#475569]">
                    {profile.tagline}
                  </p>
                )}
              </div>
              {photo && (
                <div className="shrink-0 rounded-full bg-linear-to-br from-[#2563eb] to-[#06b6d4] p-[3px]">
                  <img
                    ref={photoRef}
                    src={photo}
                    alt={name ? `Portrait of ${name}` : 'Portrait'}
                    width="112"
                    height="112"
                    className="size-24 rounded-full border-[3px] border-white object-cover sm:size-28 print:size-28"
                  />
                </div>
              )}
            </div>

            {/* Contact strip */}
            <div className="relative mt-6 flex flex-wrap gap-x-5 gap-y-2 border-y border-[#e2e8f0] py-3">
              {email && (
                <ContactItem
                  href={`mailto:${email}`}
                  icon={<Mail aria-hidden="true" className="size-3.5 text-[#2563eb]" />}
                >
                  {email}
                </ContactItem>
              )}
              {location && (
                <ContactItem
                  icon={<MapPin aria-hidden="true" className="size-3.5 text-[#2563eb]" />}
                >
                  {location}
                </ContactItem>
              )}
            </div>
          </div>

          {/* Body */}
          <div className="grid grid-cols-1 gap-8 px-6 pb-10 sm:grid-cols-[58mm_1fr] sm:gap-7 sm:px-[14mm] sm:pb-[14mm] print:grid-cols-[58mm_1fr] print:gap-7 print:px-[14mm] print:pb-0">
            <SideColumn skills={skills} />
            <MainColumn experience={experience} education={education} />
          </div>
        </article>
      </main>
    </div>
  );
}
