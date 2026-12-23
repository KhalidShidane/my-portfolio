import express, { Router } from 'express';
import { contentSchemas } from '../../shared/contentSchemas.js';
import { createAuthHandlers } from '../controllers/admin/authController.js';
import { createCrudHandlers } from '../controllers/admin/crudController.js';
import {
  deleteMessage,
  getMessage,
  listMessages,
  updateMessageStatus,
} from '../controllers/admin/messagesController.js';
import { deleteSampleData, getStats } from '../controllers/admin/statsController.js';
import { uploadFile } from '../controllers/admin/uploadController.js';
import { createLoginLimiter } from '../middleware/rateLimiters.js';
import { noStore, requireAdmin } from '../middleware/requireAdmin.js';
import { Education, Experience, Project, Skill } from '../models/index.js';
import { UPLOAD_MIME_TYPES } from '../utils/imageType.js';

const RESOURCES = [
  {
    path: 'projects',
    Model: Project,
    schema: contentSchemas.projects,
    resource: 'project',
    label: 'Project',
  },
  {
    path: 'skills',
    Model: Skill,
    schema: contentSchemas.skills,
    resource: 'skill',
    label: 'Skill',
  },
  {
    path: 'experience',
    Model: Experience,
    schema: contentSchemas.experience,
    resource: 'experience',
    label: 'Experience',
  },
  {
    path: 'education',
    Model: Education,
    schema: contentSchemas.education,
    resource: 'education',
    label: 'Education record',
  },
];

/**
 * /api/admin — everything except login/logout requires a valid admin session.
 * There is intentionally NO registration route.
 */
export function createAdminRouter(config) {
  const router = Router();
  const auth = createAuthHandlers(config.auth);

  router.use(noStore);

  // Public auth endpoints
  router.post('/auth/login', createLoginLimiter(config.rateLimit), auth.login);
  router.post('/auth/logout', auth.logout);

  // ---- Everything below requires authentication ----
  router.use(requireAdmin(config.auth));

  router.get('/auth/me', auth.me);
  router.get('/stats', getStats);
  router.delete('/sample-data', deleteSampleData);

  // Image upload (project thumbnails): raw bytes, size-limited, admin-only.
  router.post(
    '/uploads',
    express.raw({ type: UPLOAD_MIME_TYPES, limit: config.uploads.maxBytes }),
    uploadFile,
  );

  for (const options of RESOURCES) {
    const handlers = createCrudHandlers(options);
    router.get(`/${options.path}`, handlers.list);
    router.post(`/${options.path}`, handlers.create);
    router.get(`/${options.path}/:id`, handlers.get);
    router.patch(`/${options.path}/:id`, handlers.update);
    router.delete(`/${options.path}/:id`, handlers.remove);
  }

  router.get('/messages', listMessages);
  router.get('/messages/:id', getMessage);
  router.patch('/messages/:id', updateMessageStatus);
  router.delete('/messages/:id', deleteMessage);

  return router;
}
