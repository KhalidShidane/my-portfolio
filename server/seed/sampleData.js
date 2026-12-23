/**
 * SAMPLE DATA — for local development and testing only.
 *
 * Every record is flagged `isSample: true` and every title is prefixed with
 * "[Sample]" so it can never be mistaken for real work. The frontend shows a
 * "Sample data" notice whenever these records are displayed.
 * Nothing here describes a real person, project, employer or qualification.
 */

const sample = (doc) => ({ ...doc, isSample: true });

const sampleProject = (n, category, featured) =>
  sample({
    title: `[Sample] Project ${n}`,
    slug: `sample-project-${n}`,
    category,
    featured,
    order: n,
    summary: `[Sample] Placeholder summary for sample project ${n}. Replace with a real project.`,
    description:
      `[Sample] This is placeholder content used to test the API and UI.\n\n` +
      `Replace it with a real project description — the problem, your solution and the outcome.`,
    technologies: ['[Tech 1]', '[Tech 2]', '[Tech 3]'],
    features: ['[Sample feature 1]', '[Sample feature 2]', '[Sample feature 3]'],
    challenges: '[Sample] Describe a technical challenge and how it was solved.',
    role: '[Your role]',
    year: '[Year]',
    thumbnail: null,
    githubUrl: null,
    liveDemoUrl: null,
  });

export const sampleProjects = [
  sampleProject(1, 'Full-Stack', true),
  sampleProject(2, 'Frontend', true),
  sampleProject(3, 'Backend', false),
  sampleProject(4, 'Full-Stack', false),
];

const skillsFor = (category, label, count) =>
  Array.from({ length: count }, (_, i) =>
    sample({ name: `[Sample ${label} skill ${i + 1}]`, category, order: i }),
  );

export const sampleSkills = [
  ...skillsFor('frontend', 'frontend', 4),
  ...skillsFor('backend', 'backend', 4),
  ...skillsFor('databases', 'database', 3),
  ...skillsFor('languages', 'language', 3),
  ...skillsFor('tools', 'tool', 4),
];

export const sampleExperience = [1, 2].map((n) =>
  sample({
    position: `[Sample] Position ${n}`,
    organization: '[Sample Organization]',
    location: '[Location / Remote]',
    duration: '[Start Date] — [End Date]',
    description: '[Sample] Placeholder role description. Replace with your real experience.',
    technologies: ['[Tech 1]', '[Tech 2]'],
    order: n,
  }),
);

export const sampleEducation = [
  sample({
    type: 'academic',
    qualification: '[Sample] Degree / Program',
    field: '[Field of study]',
    institution: '[Sample Institution]',
    duration: '[Start Year] — [End Year]',
    description: '[Sample] Placeholder academic entry.',
    order: 1,
  }),
  sample({
    type: 'course',
    qualification: '[Sample] Course Title',
    institution: '[Provider]',
    duration: '[Year]',
    order: 2,
  }),
  sample({
    type: 'certificate',
    qualification: '[Sample] Certificate Name',
    institution: '[Issuing Organization]',
    duration: '[Year]',
    order: 3,
  }),
  sample({
    type: 'achievement',
    qualification: '[Sample] Achievement',
    institution: '[Context / Event]',
    duration: '[Year]',
    order: 4,
  }),
];
