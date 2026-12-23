import { ADMIN_COOKIE, resolveSession, verifyToken } from '../services/authService.js';
import { ApiError } from '../utils/ApiError.js';
import { parseCookies } from '../utils/cookies.js';

/**
 * Backend enforcement of admin authentication (never rely on the UI alone).
 * Verifies the JWT in the HttpOnly session cookie, checks it hasn't been
 * revoked, and loads the admin. Sets `req.admin` and `req.session`.
 */
export const requireAdmin = (authConfig) => async (req, _res, next) => {
  const token = parseCookies(req.headers.cookie)[ADMIN_COOKIE];
  if (!token) throw ApiError.unauthorized();

  let payload;
  try {
    payload = verifyToken(token, authConfig);
  } catch {
    throw ApiError.unauthorized('Your session has expired. Please sign in again.');
  }

  const admin = await resolveSession(payload);
  if (!admin) throw ApiError.unauthorized('Your session has expired. Please sign in again.');

  req.admin = { id: String(admin._id), email: admin.email, name: admin.name ?? '' };
  req.session = { jti: payload.jti, exp: payload.exp };
  next();
};

/** Admin responses contain private data — never cache them. */
export const noStore = (_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
};
