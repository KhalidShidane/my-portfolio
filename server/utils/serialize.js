/** Convert a lean Mongo document into a public API shape (`_id` → `id`, no `__v`). */
export function toPublic(doc) {
  if (!doc) return doc;
  const { _id, __v: _version, ...rest } = doc;
  return { id: String(_id), ...rest };
}

export const toPublicList = (docs) => docs.map(toPublic);

/** URL-safe slug from a title. */
export const slugify = (value) =>
  String(value)
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
