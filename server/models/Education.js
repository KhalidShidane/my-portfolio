import mongoose from 'mongoose';
import { contentSchemas, EDUCATION_TYPES } from '../../shared/contentSchemas.js';
import { fieldFromSpec, isSample } from './fields.js';

export { EDUCATION_TYPES };

const F = contentSchemas.education.fields;

/** `academic` renders as a wide card; the others are grouped into lists. */
const educationSchema = new mongoose.Schema(
  {
    type: fieldFromSpec(F.type, { index: true }),
    qualification: fieldFromSpec(F.qualification),
    institution: fieldFromSpec(F.institution),
    field: fieldFromSpec(F.field),
    duration: fieldFromSpec(F.duration),
    description: fieldFromSpec(F.description),
    credentialUrl: fieldFromSpec(F.credentialUrl),
    order: fieldFromSpec(F.order, { index: true }),
    isSample,
  },
  { timestamps: true },
);

export const Education = mongoose.model('Education', educationSchema);
