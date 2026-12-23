export { cleanText } from '../../shared/text.js';

/** Recursively remove keys that could act as MongoDB operators or prototype pollution. */
export function stripDangerousKeys(input) {
  if (Array.isArray(input)) return input.map(stripDangerousKeys);
  if (input === null || typeof input !== 'object') return input;

  return Object.fromEntries(
    Object.entries(input)
      .filter(([key]) => !key.startsWith('$') && !key.includes('.') && key !== '__proto__')
      .filter(([key]) => key !== 'constructor' && key !== 'prototype')
      .map(([key, value]) => [key, stripDangerousKeys(value)]),
  );
}
