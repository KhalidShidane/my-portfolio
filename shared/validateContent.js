import { cleanText } from './text.js';

const URL_PATTERN = /^(https?:\/\/[^\s]+|\/[^\s]*)$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
/** Characters that separate tags typed or pasted on one line. */
export const TAG_SEPARATORS = /[,;|\n•]/;

const isBlank = (v) => v === undefined || v === null || (typeof v === 'string' && v.trim() === '');

/** Normalise + validate one field. Returns [value, error]. */
function checkField(spec, raw) {
  const { label } = spec;

  switch (spec.type) {
    case 'text':
    case 'textarea':
    case 'slug': {
      if (raw === null || raw === undefined) return ['', ''];
      if (typeof raw !== 'string') return [undefined, `${label} must be text.`];
      const value = cleanText(raw, { multiline: spec.type === 'textarea' });
      if (spec.max && value.length > spec.max)
        return [value, `${label} must be ${spec.max} characters or fewer.`];
      if (spec.type === 'slug' && value && !SLUG_PATTERN.test(value))
        return [value, `${label} may only contain lowercase letters, numbers and hyphens.`];
      if (spec.pattern && value && !spec.pattern.test(value))
        return [value, spec.patternMessage ?? `${label} has an invalid format.`];
      return [value, ''];
    }

    case 'url': {
      if (isBlank(raw)) return [null, ''];
      if (typeof raw !== 'string') return [undefined, `${label} must be text.`];
      const value = raw.trim();
      if (value.length > 500) return [value, `${label} is too long.`];
      if (!URL_PATTERN.test(value))
        return [value, `${label} must start with http://, https:// or /.`];
      return [value, ''];
    }

    case 'select': {
      const value = typeof raw === 'string' ? raw.trim() : raw;
      if (isBlank(value)) return ['', ''];
      if (!spec.options.some((o) => o.value === value))
        return [value, `${label} must be one of: ${spec.options.map((o) => o.label).join(', ')}.`];
      return [value, ''];
    }

    case 'boolean':
      if (typeof raw !== 'boolean') return [undefined, `${label} must be true or false.`];
      return [raw, ''];

    case 'number': {
      if (isBlank(raw)) return spec.nullable ? [null, ''] : [undefined, `${label} is required.`];
      const value = typeof raw === 'string' ? Number(raw) : raw;
      if (typeof value !== 'number' || !Number.isFinite(value))
        return [undefined, `${label} must be a number.`];
      if (spec.integer && !Number.isInteger(value))
        return [value, `${label} must be a whole number.`];
      if (value < spec.min || value > spec.max)
        return [value, `${label} must be between ${spec.min} and ${spec.max}.`];
      return [value, ''];
    }

    case 'tags':
    case 'lines': {
      if (raw === null || raw === undefined) return [[], ''];
      if (!Array.isArray(raw) || raw.some((item) => typeof item !== 'string'))
        return [undefined, `${label} must be a list of text values.`];
      // Tags typed as one line ("React, Node.js; MongoDB") become separate items.
      const pieces = spec.type === 'tags' ? raw.flatMap((item) => item.split(TAG_SEPARATORS)) : raw;
      const items = [...new Set(pieces.map((item) => cleanText(item)).filter(Boolean))];
      if (items.length > spec.maxItems)
        return [items, `${label} can contain at most ${spec.maxItems} items.`];
      if (items.some((item) => item.length > spec.maxLength))
        return [
          items,
          `Each ${label.toLowerCase()} item must be ${spec.maxLength} characters or fewer. Separate items with Enter or commas.`,
        ];
      return [items, ''];
    }

    default:
      return [undefined, `${label} has an unsupported type.`];
  }
}

/**
 * Validate a create/update payload against a content schema.
 * - Unknown fields are rejected (no mass-assignment).
 * - `partial: true` (updates) only checks the fields that are present.
 * @returns {{ value: object, errors: Record<string,string> }}
 */
export function validateContent(schema, input, { partial = false } = {}) {
  const errors = {};
  const value = {};

  if (input === null || typeof input !== 'object' || Array.isArray(input)) {
    return { value, errors: { _form: 'Request body must be a JSON object.' } };
  }

  const unknown = Object.keys(input).filter((key) => !(key in schema.fields));
  if (unknown.length) errors._form = `Unknown field(s): ${unknown.join(', ')}.`;

  for (const [name, spec] of Object.entries(schema.fields)) {
    if (partial && !(name in input)) continue;
    const raw = name in input ? input[name] : spec.default;
    const [clean, error] = checkField(spec, raw);

    if (error) errors[name] = error;
    else if (spec.required && isBlank(clean)) errors[name] = `${spec.label} is required.`;
    else if (clean !== undefined) value[name] = clean;
  }

  return { value, errors };
}
