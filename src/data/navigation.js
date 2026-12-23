/**
 * Section ids double as anchor targets (/#about) and nav entries.
 * Each id must match the `id` of its <Section>.
 */
export const NAV_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
];

/** Router target for an in-page section, usable from any route. */
export const sectionPath = (id) => `/#${id}`;
