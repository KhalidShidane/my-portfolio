/**
 * Contact-form validation — shared by the React app and the Express API,
 * so the browser and the server always enforce identical rules.
 * Pure JavaScript, no dependencies.
 */

export const CONTACT_LIMITS = Object.freeze({
  name: { min: 2, max: 100 },
  email: { max: 254 },
  subject: { min: 3, max: 150 },
  message: { min: 20, max: 5000 },
});

export const CONTACT_FIELDS = Object.freeze(['name', 'email', 'subject', 'message']);

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const length = (v) => v.trim().length;

/** Field rules. Each receives a string and returns an error message or ''. */
export const contactRules = Object.freeze({
  name: (v) => {
    const { min, max } = CONTACT_LIMITS.name;
    if (length(v) < min) return `Please enter your name (at least ${min} characters).`;
    if (length(v) > max) return `Name must be ${max} characters or fewer.`;
    return '';
  },
  email: (v) => {
    if (!length(v)) return 'Please enter your email address.';
    if (length(v) > CONTACT_LIMITS.email.max || !EMAIL_PATTERN.test(v.trim()))
      return 'Please enter a valid email address.';
    return '';
  },
  subject: (v) => {
    const { min, max } = CONTACT_LIMITS.subject;
    if (length(v) < min) return `Please add a subject (at least ${min} characters).`;
    if (length(v) > max) return `Subject must be ${max} characters or fewer.`;
    return '';
  },
  message: (v) => {
    const { min, max } = CONTACT_LIMITS.message;
    if (length(v) < min) return `Your message should be at least ${min} characters long.`;
    if (length(v) > max) return `Your message must be ${max} characters or fewer.`;
    return '';
  },
});

/** Validate an object against a rule set; returns only the fields that have errors. */
export function validate(values, rules = contactRules) {
  return Object.fromEntries(
    Object.entries(rules)
      .map(([field, rule]) => [
        field,
        rule(typeof values?.[field] === 'string' ? values[field] : ''),
      ])
      .filter(([, error]) => error),
  );
}
