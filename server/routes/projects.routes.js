import { Router } from 'express';
import { getFeaturedProjects, getProject, getProjects } from '../controllers/contentController.js';

export function createProjectsRouter() {
  const router = Router();
  router.get('/', getProjects);
  router.get('/featured', getFeaturedProjects); // must precede '/:id'
  router.get('/:id', getProject);
  return router;
}
