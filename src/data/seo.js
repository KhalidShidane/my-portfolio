/**
 * SEO values derived from portfolioData.js — used at build time (tooling/seoPlugin.js)
 * and at runtime (page titles). Pure JavaScript so Node can import it too.
 * Placeholder values ([bracketed]) are never published.
 */
import { isPlaceholder } from '../utils/placeholder.js';
import { profile, socials } from './portfolioData.js';

const real = (value) => (isPlaceholder(value) ? '' : String(value).trim());

const ownerName = real(profile.name);
const role = real(profile.role) || 'Full-Stack Developer';

export const SITE_TITLE = ownerName ? `${ownerName} | ${role} Portfolio` : `${role} Portfolio`;

function clip(text, max = 158) {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).replace(/\s+\S*$/, '')}…`;
}

export const SITE_DESCRIPTION = clip(
  real(profile.tagline) ||
    real(profile.intro) ||
    `${role} portfolio — web applications, projects, skills, experience and contact.`,
);

/** Absolute social profile URLs that are actually filled in. */
export const SAME_AS = socials.map((s) => s.href).filter((href) => real(href));

/** schema.org structured data for the home page. */
export function personJsonLd(siteUrl) {
  const url = siteUrl ? `${siteUrl}/` : undefined;
  const location = real(profile.location);
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    ...(ownerName && { name: ownerName }),
    jobTitle: role,
    description: SITE_DESCRIPTION,
    ...(url && { url }),
    ...(siteUrl && real(profile.image) && { image: `${siteUrl}${profile.image}` }),
    ...(SAME_AS.length && { sameAs: SAME_AS }),
    ...(location && { address: { '@type': 'PostalAddress', addressLocality: location } }),
    knowsAbout: ['Full-Stack Development', 'Web Development', 'JavaScript', 'React', 'Node.js'],
  };
}

export const projectTitle = (project) =>
  ownerName ? `${project.title} | ${ownerName}` : `${project.title} | ${role} Portfolio`;
