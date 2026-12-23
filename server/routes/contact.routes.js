import { Router } from 'express';
import { submitContact } from '../controllers/contactController.js';
import { createContactLimiter } from '../middleware/rateLimiters.js';

export function createContactRouter(config) {
  const router = Router();
  router.post('/', createContactLimiter(config.rateLimit), submitContact);
  return router;
}
