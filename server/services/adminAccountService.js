import { EMAIL_PATTERN } from '../../shared/contactValidation.js';
import { Admin } from '../models/index.js';
import { checkPasswordPolicy } from '../validators/auth.validator.js';
import { hashPassword } from './authService.js';

export class AdminAccountError extends Error {}

const normaliseEmail = (email) =>
  String(email ?? '')
    .trim()
    .toLowerCase();

/**
 * Create the admin account, or reset its password when `resetPassword` is true.
 * Never stores or returns the plain-text password.
 */
export async function upsertAdmin({ email, password, name = '', resetPassword = false }) {
  const cleanEmail = normaliseEmail(email);
  if (!EMAIL_PATTERN.test(cleanEmail)) throw new AdminAccountError('A valid email is required.');
  const policyError = checkPasswordPolicy(password, cleanEmail);
  if (policyError) throw new AdminAccountError(policyError);

  const existing = await Admin.findOne({ email: cleanEmail });
  if (existing && !resetPassword) {
    throw new AdminAccountError(
      `An admin with email ${cleanEmail} already exists. Use --reset-password to change its password.`,
    );
  }
  if (!existing && resetPassword) {
    throw new AdminAccountError(`No admin with email ${cleanEmail} exists.`);
  }

  const passwordHash = await hashPassword(password);
  if (existing) {
    existing.passwordHash = passwordHash;
    existing.passwordChangedAt = new Date(); // signs out all existing sessions
    if (name) existing.name = String(name).trim();
    await existing.save();
    return { action: 'password-reset', email: cleanEmail };
  }

  await Admin.create({ email: cleanEmail, name: String(name).trim(), passwordHash });
  return { action: 'created', email: cleanEmail };
}
