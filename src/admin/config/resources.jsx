import { Star } from 'lucide-react';
import {
  contentSchemas,
  EDUCATION_TYPE_LABELS,
  SKILL_CATEGORY_LABELS,
} from '@shared/contentSchemas';
import { adminApi } from '@/services/adminApi';
import { Title } from '../components/ResourceCells';
import { formatDate } from '../utils/format';

const updatedColumn = {
  key: 'updatedAt',
  label: 'Updated',
  className: 'hidden md:table-cell whitespace-nowrap text-muted',
  render: (item) => formatDate(item.updatedAt ?? item.createdAt),
};

/**
 * Admin content managers. Each entry drives a full CRUD page:
 * schema (shared with the API), API client, table columns, search keys,
 * and the public cache keys to invalidate after changes.
 */
export const RESOURCES = {
  projects: {
    title: 'Projects',
    singular: 'project',
    description: 'Work shown in the Projects section and on project detail pages.',
    schema: contentSchemas.projects,
    api: adminApi.projects,
    publicKeys: ['projects', 'project:'],
    searchKeys: ['title', 'category', 'slug', 'technologies'],
    featuredToggle: true,
    columns: [
      {
        key: 'title',
        label: 'Project',
        render: (item) => (
          <Title item={item} primary={item.title} secondary={`/projects/${item.slug}`} />
        ),
      },
      { key: 'category', label: 'Category', className: 'hidden sm:table-cell text-muted' },
      {
        key: 'featured',
        label: 'Featured',
        className: 'hidden md:table-cell',
        render: (item) =>
          item.featured ? (
            <span className="inline-flex items-center gap-1 text-xs text-cyan">
              <Star aria-hidden="true" className="size-3.5 fill-current" /> Featured
            </span>
          ) : (
            <span className="text-xs text-subtle">—</span>
          ),
      },
      updatedColumn,
    ],
  },

  skills: {
    title: 'Skills',
    singular: 'skill',
    description: 'Grouped by category in the Skills section.',
    schema: contentSchemas.skills,
    api: adminApi.skills,
    publicKeys: ['skills'],
    searchKeys: ['name', 'category'],
    columns: [
      { key: 'name', label: 'Skill', render: (item) => <Title item={item} primary={item.name} /> },
      {
        key: 'category',
        label: 'Category',
        className: 'text-muted',
        render: (item) => SKILL_CATEGORY_LABELS[item.category] ?? item.category,
      },
      {
        key: 'proficiency',
        label: 'Proficiency',
        className: 'hidden sm:table-cell text-muted',
        render: (item) => (typeof item.proficiency === 'number' ? `${item.proficiency}%` : '—'),
      },
      { key: 'order', label: 'Order', className: 'hidden md:table-cell text-muted' },
    ],
  },

  experience: {
    title: 'Experience',
    singular: 'experience entry',
    description: 'Entries in the Experience timeline (lowest order first).',
    schema: contentSchemas.experience,
    api: adminApi.experience,
    publicKeys: ['experience'],
    searchKeys: ['position', 'organization', 'technologies'],
    columns: [
      {
        key: 'position',
        label: 'Position',
        render: (item) => (
          <Title item={item} primary={item.position} secondary={item.organization} />
        ),
      },
      { key: 'duration', label: 'Duration', className: 'hidden sm:table-cell text-muted' },
      updatedColumn,
    ],
  },

  education: {
    title: 'Education',
    singular: 'education record',
    description: 'Degrees, courses, certificates and achievements.',
    schema: contentSchemas.education,
    api: adminApi.education,
    publicKeys: ['education'],
    searchKeys: ['qualification', 'institution', 'field', 'type'],
    columns: [
      {
        key: 'qualification',
        label: 'Qualification',
        render: (item) => (
          <Title item={item} primary={item.qualification} secondary={item.institution} />
        ),
      },
      {
        key: 'type',
        label: 'Type',
        className: 'text-muted',
        render: (item) => EDUCATION_TYPE_LABELS[item.type] ?? item.type,
      },
      { key: 'duration', label: 'Duration', className: 'hidden md:table-cell text-muted' },
    ],
  },
};
