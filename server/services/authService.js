import { randomBytes, randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Admin, RevokedToken } from '../models/index.js';

export const ADMIN_COOKIE = 'portfolio_admin';
// Cost 11 ≈ 0.4 s per check with bcryptjs (pure JS) on a typical machine; 12 took ~1.4 s.
// OWASP's minimum for bcrypt is 10. Existing hashes keep their own cost and still verify.
const BCRYPT_ROUNDS = 11;
const JWT_OPTIONS = Object.freeze({
  issuer: 'developer-portfolio-api',
  audience: 'portfolio-admin',
});

// Compared against when the email is unknown, so response time does not reveal
// whether an admin account exists.
const DUMMY_HASH = bcrypt.hashSync(randomBytes(16).toString('hex'), BCRYPT_ROUNDS);

export const hashPassword = (password) => bcrypt.hash(password, BCRYPT_ROUNDS);

export const toPublicAdmin = (admin) => ({
  id: String(admin._id),
  email: admin.email,
  name: admin.name ?? '',
  lastLoginAt: admin.lastLoginAt ?? null,
});

/** Verify credentials. Returns the admin document, or null on any mismatch. */
export async function verifyCredentials(email, password) {
  const admin = await Admin.findOne({ email }).select('+passwordHash');
  const valid = await bcrypt.compare(password, admin?.passwordHash ?? DUMMY_HASH);
  return admin && valid ? admin : null;
}

export function issueToken(admin, { jwtSecret, sessionTtlSeconds }) {
  const jti = randomUUID();
  const token = jwt.sign({ sub: String(admin._id), jti }, jwtSecret, {
    ...JWT_OPTIONS,
    algorithm: 'HS256',
    expiresIn: sessionTtlSeconds,
  });
  return { token, jti, expiresAt: new Date(Date.now() + sessionTtlSeconds * 1000) };
}

/** Decode + verify signature and claims. Throws on any problem. */
export const verifyToken = (token, { jwtSecret }) =>
  jwt.verify(token, jwtSecret, { ...JWT_OPTIONS, algorithms: ['HS256'] });

/** Resolve a verified token payload to an active admin, or null. */
export async function resolveSession(payload) {
  if (!payload?.jti || !payload?.sub) return null;
  if (await RevokedToken.exists({ jti: payload.jti })) return null;
  const admin = await Admin.findById(payload.sub).lean();
  if (!admin) return null;
  // Tokens issued before the last password change are invalid.
  const changedAt = admin.passwordChangedAt?.getTime();
  if (changedAt && payload.iat < Math.floor(changedAt / 1000)) return null;
  return admin;
}

export async function revokeToken({ jti, exp }) {
  if (!jti || !exp) return;
  await RevokedToken.updateOne(
    { jti },
    { $setOnInsert: { jti, expiresAt: new Date(exp * 1000) } },
    { upsert: true },
  );
}

export function cookieOptions({ sessionTtlSeconds, secureCookies }) {
  return {
    httpOnly: true, // not readable by JavaScript, so XSS cannot steal it
    secure: secureCookies, // HTTPS only in production
    sameSite: 'strict', // never sent on cross-site requests (CSRF protection)
    path: '/api/admin', // only sent to admin endpoints
    maxAge: sessionTtlSeconds * 1000,
  };
}
