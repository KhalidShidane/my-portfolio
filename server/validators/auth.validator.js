import { EMAIL_PATTERN } from '../../shared/contactValidation.js';

export const PASSWORD_MIN_LENGTH = 12;
const PASSWORD_MAX_LENGTH = 128;

/** Shape-check a login request. Deliberately does NOT apply the password policy. */
export function validateLogin(body) {
  const errors = {};
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body?.password === 'string' ? body.password : '';

  if (!email) errors.email = 'Please enter your email address.';
  else if (email.length > 254 || !EMAIL_PATTERN.test(email))
    errors.email = 'Please enter a valid email address.';
  if (!password) errors.password = 'Please enter your password.';
  else if (password.length > PASSWORD_MAX_LENGTH) errors.password = 'Password is too long.';

  return { email, password, errors };
}

/** Password policy for new/reset admin passwords. Returns an error message or ''. */
export function checkPasswordPolicy(password, email = '') {
  if (typeof password !== 'string' || password.length < PASSWORD_MIN_LENGTH)
    return `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`;
  if (password.length > PASSWORD_MAX_LENGTH)
    return `Password must be ${PASSWORD_MAX_LENGTH} characters or fewer.`;
  if (!/[a-z]/i.test(password) || !/\d/.test(password))
    return 'Password must contain both letters and numbers.';
  const localPart = email.split('@')[0]?.toLowerCase();
  if (localPart && localPart.length >= 4 && password.toLowerCase().includes(localPart))
    return 'Password must not contain your email name.';
  return '';
}
