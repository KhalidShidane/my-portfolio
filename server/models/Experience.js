import mongoose from 'mongoose';
import { contentSchemas } from '../../shared/contentSchemas.js';
import { fieldFromSpec, isSample } from './fields.js';

const F = contentSchemas.experience.fields;

const experienceSchema = new mongoose.Schema(
  {
    position: fieldFromSpec(F.position),
    organization: fieldFromSpec(F.organization),
    location: fieldFromSpec(F.location),
    duration: fieldFromSpec(F.duration),
    description: fieldFromSpec(F.description),
    technologies: fieldFromSpec(F.technologies),
    order: fieldFromSpec(F.order, { index: true }),
    isSample,
  },
  { timestamps: true },
);

export const Experience = mongoose.model('Experience', experienceSchema);
