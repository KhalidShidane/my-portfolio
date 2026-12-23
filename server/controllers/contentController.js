import * as content from '../services/contentService.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/response.js';
import { parseIdOrSlug, parseProjectQuery } from '../validators/query.validator.js';

const list = (data) => ({ meta: { count: data.length } });

export async function getProjects(req, res) {
  const data = await content.listProjects(parseProjectQuery(req.query));
  return sendSuccess(res, data, list(data));
}

export async function getFeaturedProjects(_req, res) {
  const data = await content.listProjects({ featured: true });
  return sendSuccess(res, data, list(data));
}

export async function getProject(req, res) {
  const project = await content.findProject(parseIdOrSlug(req.params.id));
  if (!project) throw ApiError.notFound('Project not found.');
  return sendSuccess(res, project);
}

export async function getSkills(_req, res) {
  const data = await content.listSkills();
  return sendSuccess(res, data, list(data));
}

export async function getExperience(_req, res) {
  const data = await content.listExperience();
  return sendSuccess(res, data, list(data));
}

export async function getEducation(_req, res) {
  const data = await content.listEducation();
  return sendSuccess(res, data, list(data));
}
