/**
 * ============================================================================
 *  PORTFOLIO CONTENT — the single source of truth for everything on the site.
 * ============================================================================
 *
 *  ⚠️  EVERYTHING IN [SQUARE BRACKETS] IS AN EDITABLE PLACEHOLDER.
 *      Nothing here is real information. Replace each value with your own.
 *
 *  Projects, skills, experience and education are NOT stored here — they are
 *  served by the API from MongoDB (see server/ and the README).
 *
 *  Conventions
 *  - Placeholder text is wrapped in [brackets]. The UI detects this (see
 *    utils/placeholder.js) and will NOT turn placeholder emails/URLs into links.
 *  - URLs set to `null` render as disabled buttons until you add a real link.
 *  - Images set to `null` render a styled placeholder. Put real images in
 *    /public/images and reference them as '/images/your-file.jpg'.
 *  - `icon` values are keys from components/common/Icon.jsx.
 */

/* ----------------------------------------------------------------------------
 * Profile
 * ------------------------------------------------------------------------- */
export const profile = {
  name: 'Kahlid shidane',
  role: 'Full-Stack Developer',
  tagline:
    'Building modern, scalable web applications that turn ideas into impactful digital solutions.',
  intro:
    'I am a Full-Stack Developer passionate about building modern, responsive, and user-friendly web applications. I enjoy solving real-world problems through clean code, creative thinking, and practical technology solutions. I am continuously improving my skills and looking forward to working on meaningful projects that create real value.',
  location: '[Mogadishu, Somalia]',
  email: 'khalidshidane@gmail.com',
  availability: 'Open to Opportunities',
  languages: '[ Somali & English]',
  // Files in /public are served from the site root, so the URL starts with /images/.
  // profile.webp is a circular, web-optimised copy of
  // "a_dramatic_premium_cinematic_portrait_…(3).png" (original kept in public/images).
  // me.webp is an 800 px WebP copy of me.png (61 KB instead of 2 MB); me.png is kept.
  image: '/images/me.webp',
  // null → "Download CV" generates the CV from this file + the API (see /cv).
  // Set e.g. '/resume/your-cv.pdf' (file in /public/resume) to serve your own PDF instead.
  resumeUrl: null,
};

/* ----------------------------------------------------------------------------
 * Social links — set `href` to your profile URL. `null` = shown as disabled.
 * ------------------------------------------------------------------------- */
export const socials = [
  { id: 'github', label: 'GitHub', icon: 'github', href: 'https://github.com/KhalidShidane' },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    icon: 'linkedin',
    href: 'https://www.linkedin.com/in/khaalid-shidane-73346942b',
  },

  { id: 'x', label: 'X (Twitter)', icon: 'x', href: null },
];

/* ----------------------------------------------------------------------------
 * About
 * ------------------------------------------------------------------------- */
export const about = {
  heading: 'Full-Stack Developer | Building Modern, Scalable & User-Focused Web Applications',
  bio: [
    'My journey into software development started with a passion for technology and a curiosity about how digital products work. Over time, I developed an interest in building websites and applications, exploring both frontend and backend development to understand how complete systems are designed and built.',
    'I enjoy turning ideas into practical digital solutions by creating clean, responsive, and user-friendly applications. I value writing maintainable code, solving problems efficiently, and continuously improving the quality of the products I build. I also believe collaboration, creativity, and attention to detail are essential in successful software development',
    'Currently, I am focused on strengthening my Full-Stack Development skills, building real-world projects, and exploring modern technologies and development practices. My goal is to create impactful digital solutions, grow as a developer, and contribute to projects that solve meaningful problems',
  ],
  interests: [
    {
      icon: 'layers',
      title: 'Full-Stack Development',
      description:
        'I enjoy building complete web applications, combining modern frontend interfaces with powerful backend functionality.',
    },
    {
      icon: 'server',
      title: 'Backend & Database Engineering',
      description:
        'I am interested in designing secure APIs, managing databases, and building scalable systems that handle real-world data',
    },
    {
      icon: 'sparkles',
      title: 'Modern UI/UX & Innovation',
      description:
        'I love creating visually appealing, interactive, and user-friendly digital experiences using modern web technologies.',
    },
  ],
  // Values pull from `profile` so they only need editing in one place.
  info: [
    { icon: 'map-pin', label: 'Location', value: profile.location },
    { icon: 'mail', label: 'Email', value: profile.email },
    { icon: 'clock', label: 'Availability', value: profile.availability },
    { icon: 'languages', label: 'Languages', value: profile.languages },
  ],
};

/* ----------------------------------------------------------------------------
 * Skill categories — presentation metadata only.
 * The skills themselves come from the API (GET /api/skills) and are grouped
 * by `id` here. Ids must match SKILL_CATEGORIES in server/models/Skill.js.
 * ------------------------------------------------------------------------- */
export const skillCategories = [
  {
    id: 'frontend',
    title: 'Frontend Development',
    icon: 'monitor',
    description: '[What you build on the client side.]',
  },
  {
    id: 'backend',
    title: 'Backend Development',
    icon: 'server',
    description: '[What you build on the server side.]',
  },
  {
    id: 'databases',
    title: 'Databases',
    icon: 'database',
    description: '[How you model and store data.]',
  },
  {
    id: 'languages',
    title: 'Programming Languages',
    icon: 'code',
    description: '[Languages you write day to day.]',
  },
  {
    id: 'tools',
    title: 'Tools & Technologies',
    icon: 'wrench',
    description: '[Tooling, DevOps, and workflow.]',
  },
];

/* ----------------------------------------------------------------------------
 * Section intros — the short line under each section title.
 * ------------------------------------------------------------------------- */
export const sectionIntros = {
  skills:
    'I work with modern technologies and carefully choose tools that help me build scalable, efficient, and user-friendly applications.',
  projects:
    'Explore a selection of projects that demonstrate my skills, creativity, and passion for building practical digital solutions.Explore a selection of projects that demonstrate my skills, creativity, and passion for building practical digital solutions.',
  experience:
    'My journey as a Full-Stack Developer is driven by continuous learning, hands-on projects, and a passion for solving real-world problems.',
  education:
    'I continuously invest in learning and professional development through academic studies, technical courses, and industry-related certifications.',
};

/* ----------------------------------------------------------------------------
 * Contact
 * ------------------------------------------------------------------------- */
export const contact = {
  heading: "Let's build something together",
  description:
    '[A short invitation — the kind of opportunities or collaborations you are open to.]',
};
