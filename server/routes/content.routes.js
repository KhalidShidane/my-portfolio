import { Router } from 'express';
import { getEducation, getExperience, getSkills } from '../controllers/contentController.js';

/** Read-only collections: /skills, /experience, /education */
export function createContentRouter() {
  const router = Router();
  router.get('/skills', getSkills);
  router.get('/experience', getExperience);
  router.get('/education', getEducation);
  return router;
}
