import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError.js';

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const CATEGORY_PATTERN = /^[\w &/+.-]{1,40}$/;
const PROJECT_QUERY_KEYS = new Set(['category', 'featured']);

/** A route param may be a Mongo ObjectId or a project slug. */
export function parseIdOrSlug(param) {
  if (typeof param !== 'string' || param.length > 80) throw ApiError.notFound('Project not found.');
  if (mongoose.isValidObjectId(param) && /^[a-f0-9]{24}$/i.test(param)) {
    return { _id: param };
  }
  if (SLUG_PATTERN.test(param)) return { slug: param };
  throw ApiError.notFound('Project not found.');
}

/** `?category=Frontend&featured=true` → a safe Mongo filter. */
export function parseProjectQuery(query) {
  const unknown = Object.keys(query).filter((key) => !PROJECT_QUERY_KEYS.has(key));
  if (unknown.length)
    throw ApiError.badRequest(`Unknown query parameter(s): ${unknown.join(', ')}`);

  const filter = {};
  const { category, featured } = query;

  if (category !== undefined) {
    if (typeof category !== 'string' || !CATEGORY_PATTERN.test(category)) {
      throw ApiError.badRequest('Invalid "category" query parameter.');
    }
    filter.category = category;
  }
  if (featured !== undefined) {
    if (featured !== 'true' && featured !== 'false') {
      throw ApiError.badRequest('"featured" must be "true" or "false".');
    }
    filter.featured = featured === 'true';
  }
  return filter;
}
