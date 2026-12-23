import mongoose from 'mongoose';
import { contentSchemas } from '../../shared/contentSchemas.js';
import { slugify } from '../utils/serialize.js';
import { fieldFromSpec, isSample } from './fields.js';

const F = contentSchemas.projects.fields;

const projectSchema = new mongoose.Schema(
  {
    title: fieldFromSpec(F.title),
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: F.slug.max,
      match: [/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug may only contain a-z, 0-9 and hyphens.'],
    },
    summary: fieldFromSpec(F.summary),
    // Long-form description. Separate paragraphs with a blank line.
    description: fieldFromSpec(F.description),
    thumbnail: fieldFromSpec(F.thumbnail),
    technologies: fieldFromSpec(F.technologies),
    category: fieldFromSpec(F.category, { index: true }),
    githubUrl: fieldFromSpec(F.githubUrl),
    liveDemoUrl: fieldFromSpec(F.liveDemoUrl),
    featured: fieldFromSpec(F.featured, { index: true }),
    features: fieldFromSpec(F.features),
    challenges: fieldFromSpec(F.challenges),
    role: fieldFromSpec(F.role),
    year: fieldFromSpec(F.year),
    order: fieldFromSpec(F.order, { index: true }),
    isSample,
  },
  { timestamps: true },
);

// Derive a slug from the title when one isn't provided.
projectSchema.pre('validate', function setSlug() {
  if (!this.slug && this.title) this.slug = slugify(this.title);
});

export const Project = mongoose.model('Project', projectSchema);
