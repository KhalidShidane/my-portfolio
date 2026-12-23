import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError.js';
import { logger } from '../utils/logger.js';
import { sendError } from '../utils/response.js';

/** Unknown routes. */
export const notFound = (req, _res, next) =>
  next(ApiError.notFound(`Route ${req.method} ${req.path} not found.`));

/** Map known error types to safe client responses. */
function normalise(err) {
  if (err instanceof ApiError) return err;

  // body-parser errors
  if (err.type === 'entity.too.large')
    return new ApiError(413, 'PAYLOAD_TOO_LARGE', 'Request body is too large.');
  if (err.type === 'entity.parse.failed') return ApiError.badRequest('Malformed JSON body.');

  if (err instanceof mongoose.Error.ValidationError) {
    const details = Object.fromEntries(
      Object.entries(err.errors).map(([field, e]) => [field, e.message]),
    );
    return ApiError.validation(details);
  }
  if (err instanceof mongoose.Error.CastError) return ApiError.badRequest('Invalid identifier.');
  // Unique index violation (e.g. duplicate project slug or skill name).
  if (err.code === 11000) {
    const fields = Object.keys(err.keyPattern ?? err.keyValue ?? {});
    const field = fields.includes('slug')
      ? 'slug'
      : (fields.find((f) => f !== 'category') ?? fields[0]);
    return ApiError.conflict('A record with the same value already exists.', {
      [field ?? '_form']: 'This value is already in use. Please choose another.',
    });
  }
  if (err.name === 'MongoServerSelectionError' || err.name === 'MongoNetworkError') {
    return ApiError.serviceUnavailable('Database unavailable. Please try again shortly.');
  }
  return null;
}

/**
 * Final error handler. Unexpected errors are logged server-side and answered
 * with a generic message — stack traces and internals never reach the client.
 */
// Express recognises error handlers by their 4-argument signature.
export const errorHandler = (err, req, res, _next) => {
  const known = normalise(err);
  if (known) {
    if (known.statusCode >= 500) logger.error(`${req.method} ${req.path}`, err);
    return sendError(res, {
      status: known.statusCode,
      code: known.code,
      message: known.message,
      details: known.details,
    });
  }

  logger.error(`Unhandled error on ${req.method} ${req.path}`, err);
  return sendError(res, {
    status: 500,
    code: 'INTERNAL_ERROR',
    message: 'Something went wrong. Please try again later.',
  });
};
