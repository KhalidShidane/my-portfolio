import {
  ADMIN_COOKIE,
  cookieOptions,
  issueToken,
  revokeToken,
  toPublicAdmin,
  verifyCredentials,
  verifyToken,
} from '../../services/authService.js';
import { ApiError } from '../../utils/ApiError.js';
import { parseCookies } from '../../utils/cookies.js';
import { sendSuccess } from '../../utils/response.js';
import { validateLogin } from '../../validators/auth.validator.js';

const GENERIC_LOGIN_ERROR = 'Invalid email or password.';

export const createAuthHandlers = (authConfig) => ({
  /** POST /api/admin/auth/login */
  async login(req, res) {
    const { email, password, errors } = validateLogin(req.body);
    if (Object.keys(errors).length) throw ApiError.validation(errors);

    const admin = await verifyCredentials(email, password);
    // Same message for unknown email and wrong password (no account enumeration).
    if (!admin) throw new ApiError(401, 'INVALID_CREDENTIALS', GENERIC_LOGIN_ERROR);

    const { token, expiresAt } = issueToken(admin, authConfig);
    admin.lastLoginAt = new Date();
    await admin.save();

    res.cookie(ADMIN_COOKIE, token, cookieOptions(authConfig));
    return sendSuccess(res, { admin: toPublicAdmin(admin), expiresAt });
  },

  /** POST /api/admin/auth/logout — revokes the token server-side and clears the cookie. */
  async logout(req, res) {
    const token = parseCookies(req.headers.cookie)[ADMIN_COOKIE];
    if (token) {
      try {
        await revokeToken(verifyToken(token, authConfig));
      } catch {
        // Invalid or expired token: nothing to revoke.
      }
    }
    const { maxAge: _maxAge, ...clearOptions } = cookieOptions(authConfig);
    res.clearCookie(ADMIN_COOKIE, clearOptions);
    return sendSuccess(res, { signedOut: true });
  },

  /** GET /api/admin/auth/me */
  me(req, res) {
    return sendSuccess(res, {
      admin: req.admin,
      expiresAt: new Date(req.session.exp * 1000),
    });
  },
});
