import mongoose from 'mongoose';
import { EMAIL_PATTERN } from '../../shared/contactValidation.js';

/**
 * Dashboard administrator. Created only via `npm run admin:create`
 * (there is deliberately no registration endpoint).
 */
const adminSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
      match: [EMAIL_PATTERN, 'Email must be a valid email address.'],
    },
    name: { type: String, trim: true, maxlength: 80, default: '' },
    // bcrypt hash — never selected unless explicitly requested.
    passwordHash: { type: String, required: true, select: false },
    // Tokens issued before this moment are rejected (set on password change).
    passwordChangedAt: { type: Date, default: null },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true },
);

adminSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.passwordHash;
    delete ret.__v;
    return ret;
  },
});

export const Admin = mongoose.model('Admin', adminSchema);
