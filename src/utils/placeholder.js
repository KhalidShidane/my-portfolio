/**
 * Content convention: values wrapped in [square brackets] are placeholders.
 * Used to avoid rendering placeholder emails/URLs as working links.
 */
export const isPlaceholder = (value) =>
  value == null || (typeof value === 'string' && /^\s*\[.*\]\s*$/s.test(value));

/** True when `value` is real, usable content. */
export const hasValue = (value) => !isPlaceholder(value) && value !== '';
