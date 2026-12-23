import { Education, Experience, Project, Skill } from '../models/index.js';
import { toPublic, toPublicList } from '../utils/serialize.js';

const BY_ORDER = { order: 1, createdAt: -1 };
// Internal bookkeeping fields never sent to clients.
const HIDDEN = '-__v';

export async function listProjects(filter = {}) {
  return toPublicList(await Project.find(filter).sort(BY_ORDER).select(HIDDEN).lean());
}

export async function findProject(filter) {
  return toPublic(await Project.findOne(filter).select(HIDDEN).lean());
}

export async function listSkills() {
  return toPublicList(
    await Skill.find()
      .sort({ category: 1, ...BY_ORDER })
      .select(HIDDEN)
      .lean(),
  );
}

export async function listExperience() {
  return toPublicList(await Experience.find().sort(BY_ORDER).select(HIDDEN).lean());
}

export async function listEducation() {
  return toPublicList(await Education.find().sort(BY_ORDER).select(HIDDEN).lean());
}
