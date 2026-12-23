import { isDatabaseConnected } from '../config/database.js';
import { sendError, sendSuccess } from '../utils/response.js';

/** GET /api/health — liveness + DB status (no versions or internals exposed). */
export function getHealth(_req, res) {
  if (!isDatabaseConnected()) {
    return sendError(res, {
      status: 503,
      code: 'SERVICE_UNAVAILABLE',
      message: 'Database unavailable.',
    });
  }
  return sendSuccess(res, { status: 'ok', database: 'connected' });
}
