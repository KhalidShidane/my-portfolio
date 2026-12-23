import { Router } from 'express';
import { getHealth } from '../controllers/healthController.js';
import { requireDatabase } from '../middleware/requireDatabase.js';
import { createAdminRouter } from './admin.routes.js';
import { createContactRouter } from './contact.routes.js';
import { createContentRouter } from './content.routes.js';
import { createProjectsRouter } from './projects.routes.js';

/** All API routes, mounted at /api. Express 5 forwards async errors automatically. */
export function createApiRouter(config) {
  const router = Router();

  router.get('/health', getHealth);
  router.use(requireDatabase);

  router.use('/admin', createAdminRouter(config));
  router.use('/contact', createContactRouter(config));
  router.use('/projects', createProjectsRouter());
  router.use('/', createContentRouter());

  return router;
}
