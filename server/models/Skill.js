import mongoose from 'mongoose';
import { contentSchemas, SKILL_CATEGORIES } from '../../shared/contentSchemas.js';
import { fieldFromSpec, isSample } from './fields.js';

export { SKILL_CATEGORIES };

const F = contentSchemas.skills.fields;

const skillSchema = new mongoose.Schema(
  {
    name: fieldFromSpec(F.name),
    category: fieldFromSpec(F.category, { index: true }),
    icon: fieldFromSpec(F.icon),
    // Optional 0–100. Leave unset rather than guessing.
    proficiency: fieldFromSpec(F.proficiency),
    order: fieldFromSpec(F.order, { index: true }),
    isSample,
  },
  { timestamps: true },
);

skillSchema.index({ category: 1, name: 1 }, { unique: true });

export const Skill = mongoose.model('Skill', skillSchema);
