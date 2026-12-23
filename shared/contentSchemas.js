/**
 * Content schemas — the single definition of every admin-editable field.
 *
 * Used by:
 *  - the API (validation of admin create/update requests, Mongoose limits)
 *  - the admin dashboard (form rendering + client-side validation)
 *
 * Field types: text | textarea | url | slug | select | boolean | number | tags | lines
 */

export const SKILL_CATEGORIES = Object.freeze([
  'frontend',
  'backend',
  'databases',
  'languages',
  'tools',
]);

export const SKILL_CATEGORY_LABELS = Object.freeze({
  frontend: 'Frontend Development',
  backend: 'Backend Development',
  databases: 'Databases',
  languages: 'Programming Languages',
  tools: 'Tools & Technologies',
});

export const EDUCATION_TYPES = Object.freeze(['academic', 'course', 'certificate', 'achievement']);

export const EDUCATION_TYPE_LABELS = Object.freeze({
  academic: 'Academic',
  course: 'Course',
  certificate: 'Certificate',
  achievement: 'Achievement',
});

/** `new` is displayed as "Unread". */
export const MESSAGE_STATUSES = Object.freeze(['new', 'read', 'resolved']);

const ORDER_FIELD = {
  type: 'number',
  label: 'Display order',
  integer: true,
  min: -9999,
  max: 9999,
  default: 0,
  help: 'Lower numbers appear first.',
};

const options = (values, labels) => values.map((value) => ({ value, label: labels[value] }));

export const contentSchemas = Object.freeze({
  projects: {
    labelField: 'title',
    fields: {
      title: { type: 'text', label: 'Title', required: true, max: 120 },
      slug: {
        type: 'slug',
        label: 'URL slug',
        max: 80,
        help: 'Used in /projects/<slug>. Leave empty to generate it from the title.',
      },
      category: {
        type: 'text',
        label: 'Category',
        required: true,
        max: 40,
        pattern: /^[\w &/+.-]+$/,
        patternMessage: 'Use letters, numbers, spaces and & / + . - only.',
        help: 'Categories become the filter tabs on the public site.',
      },
      summary: { type: 'textarea', label: 'Short summary', max: 300, rows: 2 },
      description: {
        type: 'textarea',
        label: 'Description',
        required: true,
        max: 5000,
        rows: 6,
        help: 'Separate paragraphs with a blank line.',
      },
      technologies: {
        type: 'tags',
        label: 'Technologies',
        maxItems: 20,
        maxLength: 60,
        help: 'Press Enter or type a comma after each technology (e.g. React, Node.js).',
      },
      thumbnail: {
        type: 'url',
        label: 'Thumbnail',
        upload: 'image',
        help: 'Upload an image from your computer, or paste an https:// link.',
      },
      githubUrl: { type: 'url', label: 'GitHub URL' },
      liveDemoUrl: { type: 'url', label: 'Live demo URL' },
      features: {
        type: 'lines',
        label: 'Key features',
        maxItems: 20,
        maxLength: 200,
        help: 'One feature per line.',
      },
      challenges: { type: 'textarea', label: 'Challenges & solutions', max: 3000, rows: 4 },
      role: { type: 'text', label: 'Your role', max: 80 },
      year: { type: 'text', label: 'Year', max: 20 },
      featured: { type: 'boolean', label: 'Featured project', default: false },
      order: ORDER_FIELD,
    },
  },

  skills: {
    labelField: 'name',
    fields: {
      name: { type: 'text', label: 'Skill name', required: true, max: 60 },
      category: {
        type: 'select',
        label: 'Category',
        required: true,
        options: options(SKILL_CATEGORIES, SKILL_CATEGORY_LABELS),
      },
      proficiency: {
        type: 'number',
        label: 'Proficiency (%)',
        integer: true,
        min: 0,
        max: 100,
        nullable: true,
        default: null,
        help: 'Optional. Leave empty to hide the level indicator.',
      },
      icon: { type: 'text', label: 'Icon key', max: 40, help: 'Optional icon name.' },
      order: ORDER_FIELD,
    },
  },

  experience: {
    labelField: 'position',
    fields: {
      position: { type: 'text', label: 'Position', required: true, max: 120 },
      organization: { type: 'text', label: 'Organization', required: true, max: 120 },
      location: { type: 'text', label: 'Location', max: 120 },
      duration: {
        type: 'text',
        label: 'Duration',
        required: true,
        max: 80,
        help: 'e.g. Jan 2024 — Present',
      },
      description: { type: 'textarea', label: 'Description', required: true, max: 3000, rows: 5 },
      technologies: { type: 'tags', label: 'Technologies', maxItems: 20, maxLength: 60 },
      order: ORDER_FIELD,
    },
  },

  education: {
    labelField: 'qualification',
    fields: {
      type: {
        type: 'select',
        label: 'Type',
        required: true,
        default: 'academic',
        options: options(EDUCATION_TYPES, EDUCATION_TYPE_LABELS),
      },
      qualification: { type: 'text', label: 'Qualification / title', required: true, max: 150 },
      institution: { type: 'text', label: 'Institution / issuer', required: true, max: 150 },
      field: { type: 'text', label: 'Field of study', max: 150 },
      duration: { type: 'text', label: 'Duration / date', required: true, max: 80 },
      description: { type: 'textarea', label: 'Description', max: 2000, rows: 4 },
      credentialUrl: {
        type: 'url',
        label: 'Certificate file or link',
        upload: 'document',
        help: 'Upload the certificate as a PDF or image from your computer, or paste a verification link.',
      },
      order: ORDER_FIELD,
    },
  },
});

/** Default values for a new record (used by admin "Add" forms). */
export function defaultValues(schema) {
  return Object.fromEntries(
    Object.entries(schema.fields).map(([name, spec]) => {
      if ('default' in spec) return [name, spec.default];
      if (spec.type === 'tags' || spec.type === 'lines') return [name, []];
      if (spec.type === 'url') return [name, null];
      return [name, ''];
    }),
  );
}
