import rateLimit from 'express-rate-limit';
import { sendError } from '../utils/response.js';

const limiter = ({ windowMs, limit, message, ...options }) =>
  rateLimit({
    windowMs,
    limit,
    ...options,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_req, res) => sendError(res, { status: 429, code: 'RATE_LIMITED', message }),
  });

/** Broad limit for every /api route. */
export const createApiLimiter = ({ windowMs, max }) =>
  limiter({ windowMs, limit: max, message: 'Too many requests. Please try again later.' });

/** Strict limit for the contact form (spam protection). */
export const createContactLimiter = ({ contactWindowMs, contactMax }) =>
  limiter({
    windowMs: contactWindowMs,
    limit: contactMax,
    message: 'Too many messages sent. Please wait a while before trying again.',
  });

/** Brute-force protection for admin login: only FAILED attempts count. */
export const createLoginLimiter = ({ loginWindowMs, loginMax }) =>
  limiter({
    windowMs: loginWindowMs,
    limit: loginMax,
    skipSuccessfulRequests: true,
    message: `Too many failed sign-in attempts. Please wait ${Math.ceil(loginWindowMs / 60000)} minutes and try again.`,
  });
