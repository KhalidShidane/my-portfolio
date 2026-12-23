import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { createServeUpload } from './controllers/admin/uploadController.js';
import { createSitemapHandler } from './controllers/sitemapController.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { createApiLimiter } from './middleware/rateLimiters.js';
import { enforceAllowedOrigin, requireJson, sanitizeBody } from './middleware/security.js';
import { createApiRouter } from './routes/index.js';

/** Build the Express app from a validated config (no network/DB side effects). */
export function createApp(config) {
  const app = express();

  app.set('trust proxy', config.trustProxy);
  app.disable('x-powered-by');

  app.use(helmet());
  app.use(
    cors({
      origin: (origin, done) => done(null, !origin || config.corsOrigins.includes(origin)),
      methods: ['GET', 'POST', 'PATCH', 'DELETE'],
      allowedHeaders: ['Content-Type'],
      credentials: true, // admin session cookie (only for allow-listed origins)
      maxAge: 600,
    }),
  );

  app.use('/api', createApiLimiter(config.rateLimit));

  // Uploaded files (public, read-only): MongoDB GridFS, with a legacy-disk fallback.
  app.get('/api/uploads/:name', createServeUpload(config.uploads));

  // SEO: sitemap built from the database (proxied to /sitemap.xml by the frontend host).
  app.get('/api/sitemap.xml', createSitemapHandler(config));

  app.use('/api', enforceAllowedOrigin(config.corsOrigins));
  app.use('/api', requireJson);
  app.use(express.json({ limit: config.bodyLimit, strict: true }));
  app.use(sanitizeBody);

  app.use('/api', createApiRouter(config));

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
