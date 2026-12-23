import mongoose from 'mongoose';
import { CONTACT_LIMITS, EMAIL_PATTERN } from '../../shared/contactValidation.js';
import { MESSAGE_STATUSES } from '../../shared/contentSchemas.js';
import { requiredText } from './fields.js';

export { MESSAGE_STATUSES };

const contactMessageSchema = new mongoose.Schema(
  {
    name: requiredText('Name', CONTACT_LIMITS.name.max, { minlength: CONTACT_LIMITS.name.min }),
    email: requiredText('Email', CONTACT_LIMITS.email.max, {
      lowercase: true,
      match: [EMAIL_PATTERN, 'Email must be a valid email address.'],
    }),
    subject: requiredText('Subject', CONTACT_LIMITS.subject.max, {
      minlength: CONTACT_LIMITS.subject.min,
    }),
    message: requiredText('Message', CONTACT_LIMITS.message.max, {
      minlength: CONTACT_LIMITS.message.min,
    }),
    status: { type: String, enum: MESSAGE_STATUSES, default: 'new', index: true },
  },
  { timestamps: true },
);

contactMessageSchema.index({ createdAt: -1 });

export const ContactMessage = mongoose.model('ContactMessage', contactMessageSchema);
