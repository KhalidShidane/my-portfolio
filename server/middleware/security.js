import { ApiError } from '../utils/ApiError.js';
import { stripDangerousKeys } from '../utils/sanitize.js';

const STATE_CHANGING = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

/**
 * CORS headers alone don't stop a cross-site POST from being processed —
 * they only hide the response. Reject disallowed origins outright.
 * Requests without an Origin header (curl, server-to-server) are allowed.
 */
export const enforceAllowedOrigin = (allowedOrigins) => (req, _res, next) => {
  const origin = req.get('origin');
  if (STATE_CHANGING.has(req.method) && origin && !allowedOrigins.includes(origin)) {
    return next(ApiError.forbidden('Origin not allowed.'));
  }
  next();
};

// The only endpoint that accepts a non-JSON body (raw image bytes).
const IMAGE_UPLOAD_PATH = '/admin/uploads';

/** Bodies on write requests must be JSON (body-less requests such as DELETE are fine). */
export const requireJson = (req, _res, next) => {
  if (
    req.method === 'POST' &&
    req.path === IMAGE_UPLOAD_PATH &&
    req.is(['image/*', 'application/pdf'])
  )
    return next();
  // req.is() returns false when the type does not match. An empty body
  // (Content-Length: 0, e.g. logout or DELETE) has no type and is allowed.
  const emptyBody =
    !req.headers['transfer-encoding'] && Number(req.headers['content-length'] ?? 0) === 0;
  if (STATE_CHANGING.has(req.method) && !emptyBody && req.is('application/json') === false) {
    return next(ApiError.unsupportedMediaType());
  }
  next();
};

/** Defence in depth against NoSQL operator injection and prototype pollution. */
export const sanitizeBody = (req, _res, next) => {
  if (req.body && typeof req.body === 'object') req.body = stripDangerousKeys(req.body);
  next();
};
