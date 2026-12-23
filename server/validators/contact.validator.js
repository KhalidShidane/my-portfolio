import { CONTACT_FIELDS, contactRules, validate } from '../../shared/contactValidation.js';
import { cleanText } from '../utils/sanitize.js';

const MULTILINE = new Set(['message']);
const HONEYPOT_FIELD = 'website';

/**
 * Validate + sanitise a contact submission.
 * Only whitelisted fields survive; every field must be a string.
 * @returns {{ value?: object, errors?: Record<string,string> }}
 */
export function validateContact(body) {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    return { errors: { _form: 'Request body must be a JSON object.' } };
  }

  // Bots fill every input, including the visually hidden honeypot.
  if (typeof body[HONEYPOT_FIELD] === 'string' && body[HONEYPOT_FIELD].trim() !== '') {
    return { errors: { _form: 'Submission rejected.' } };
  }

  const typeErrors = {};
  const value = {};
  for (const field of CONTACT_FIELDS) {
    const raw = body[field];
    if (raw !== undefined && typeof raw !== 'string') {
      typeErrors[field] = 'Must be text.';
      continue;
    }
    value[field] = cleanText(raw ?? '', { multiline: MULTILINE.has(field) });
  }

  const errors = { ...validate(value, contactRules), ...typeErrors };
  if (Object.keys(errors).length) return { errors };

  value.email = value.email.toLowerCase();
  return { value };
}
