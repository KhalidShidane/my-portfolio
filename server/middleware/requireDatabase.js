import { isDatabaseConnected } from '../config/database.js';
import { ApiError } from '../utils/ApiError.js';

/** Fail fast with 503 instead of letting queries hang while the DB is down. */
export const requireDatabase = (_req, _res, next) =>
  isDatabaseConnected()
    ? next()
    : next(ApiError.serviceUnavailable('Database unavailable. Please try again shortly.'));
