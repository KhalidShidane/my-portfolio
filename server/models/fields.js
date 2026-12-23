/** Reusable schema field definitions — keeps models consistent and DRY. */

const URL_PATTERN = /^(https?:\/\/[^\s]+|\/[^\s]*)$/;

export const requiredText = (label, max, extra = {}) => ({
  type: String,
  required: [true, `${label} is required.`],
  trim: true,
  maxlength: [max, `${label} must be ${max} characters or fewer.`],
  ...extra,
});

export const optionalText = (label, max) => ({
  type: String,
  trim: true,
  maxlength: [max, `${label} must be ${max} characters or fewer.`],
  default: '',
});

/** Absolute http(s) URL or site-relative path (e.g. /images/x.png); null when unset. */
export const optionalUrl = (label) => ({
  type: String,
  trim: true,
  default: null,
  maxlength: [500, `${label} is too long.`],
  validate: {
    validator: (v) => v == null || v === '' || URL_PATTERN.test(v),
    message: `${label} must be an http(s) URL or a site-relative path.`,
  },
});

export const stringList = (label, maxItems = 20, maxLength = 60) => ({
  type: [{ type: String, trim: true, maxlength: maxLength }],
  default: [],
  validate: {
    validator: (list) => list.length <= maxItems,
    message: `${label} can contain at most ${maxItems} items.`,
  },
});

/** Display order (ascending). */
export const order = { type: Number, default: 0, index: true };

/** Marks seeded sample data so it can be labelled in the UI and removed safely. */
export const isSample = { type: Boolean, default: false, index: true };

/**
 * Build a Mongoose field definition from a shared content-schema spec
 * (shared/contentSchemas.js), so DB limits always match API/form validation.
 */
export function fieldFromSpec(spec, extra = {}) {
  let field;
  switch (spec.type) {
    case 'text':
    case 'textarea':
    case 'slug':
      field = spec.required
        ? requiredText(spec.label, spec.max)
        : optionalText(spec.label, spec.max);
      break;
    case 'url':
      field = optionalUrl(spec.label);
      break;
    case 'tags':
    case 'lines':
      field = stringList(spec.label, spec.maxItems, spec.maxLength);
      break;
    case 'boolean':
      field = { type: Boolean, default: spec.default ?? false };
      break;
    case 'number':
      field = { type: Number, min: spec.min, max: spec.max, default: spec.default ?? null };
      break;
    case 'select':
      field = {
        type: String,
        ...(spec.required && { required: [true, `${spec.label} is required.`] }),
        enum: {
          values: spec.options.map((o) => o.value),
          message: `Unknown ${spec.label.toLowerCase()} "{VALUE}".`,
        },
        ...('default' in spec && { default: spec.default }),
      };
      break;
    default:
      throw new Error(`Unsupported field type: ${spec.type}`);
  }
  return { ...field, ...extra };
}
