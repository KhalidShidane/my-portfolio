import { fileURLToPath } from 'node:url';

/**
 * Environment configuration — read once, validated, frozen.
 * Fails fast with a clear message (never echoing secret values).
 */

export class ConfigError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ConfigError';
  }
}

// Default folder for uploaded images: server/uploads (git-ignored).
const DEFAULT_UPLOAD_DIR = fileURLToPath(new URL('../uploads', import.meta.url));

const DEV_ORIGINS = ['http://localhost:5173', 'http://localhost:4173'];

const toInt = (raw, name, fallback, { min = 1 } = {}) => {
  if (raw === undefined || raw === '') return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < min)
    throw new ConfigError(`${name} must be an integer ≥ ${min}.`);
  return value;
};

const DURATION_UNITS = { m: 60, h: 3600, d: 86400 };
const EXAMPLE_SECRET_MARKER = 'replace-with';

/** '30m' | '8h' | '1d' → seconds */
const toDurationSeconds = (raw, name, fallback) => {
  if (raw === undefined || raw === '') return fallback;
  const match = /^(\d+)([mhd])$/.exec(raw.trim());
  if (!match) throw new ConfigError(`${name} must look like 30m, 8h or 1d.`);
  const seconds = Number(match[1]) * DURATION_UNITS[match[2]];
  if (seconds < 300 || seconds > 30 * 86400)
    throw new ConfigError(`${name} must be between 5 minutes and 30 days.`);
  return seconds;
};

const toList = (raw) =>
  (raw ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

export function loadConfig(env = process.env) {
  const nodeEnv = env.NODE_ENV?.trim() || 'development';
  const isProduction = nodeEnv === 'production';

  const required = ['MONGODB_URI', 'JWT_SECRET', ...(isProduction ? ['CORS_ORIGIN'] : [])];
  const missing = required.filter((key) => !env[key]?.trim());
  if (missing.length) {
    throw new ConfigError(
      `Missing required environment variable(s): ${missing.join(', ')}. ` +
        'Copy server/.env.example to server/.env and fill in the values.',
    );
  }

  const mongoUri = env.MONGODB_URI.trim();
  if (!/^mongodb(\+srv)?:\/\//.test(mongoUri)) {
    throw new ConfigError('MONGODB_URI must start with mongodb:// or mongodb+srv://');
  }

  const jwtSecret = env.JWT_SECRET.trim();
  if (jwtSecret.length < 32 || jwtSecret.includes(EXAMPLE_SECRET_MARKER)) {
    throw new ConfigError(
      'JWT_SECRET must be a random value of at least 32 characters. Generate one with: ' +
        `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`,
    );
  }

  const corsOrigins = env.CORS_ORIGIN ? toList(env.CORS_ORIGIN) : DEV_ORIGINS;

  return Object.freeze({
    nodeEnv,
    isProduction,
    port: toInt(env.PORT, 'PORT', 5000),
    mongoUri,
    corsOrigins: Object.freeze(corsOrigins),
    // Number of proxies in front of the app (needed for correct client IPs in rate limiting).
    trustProxy: toInt(env.TRUST_PROXY, 'TRUST_PROXY', 0, { min: 0 }),
    bodyLimit: '10kb',
    // Public site address, e.g. https://your-domain.com (used for the sitemap). Optional.
    siteUrl: (env.SITE_URL?.trim() || '').replace(/\/+$/, ''),
    uploads: Object.freeze({
      dir: env.UPLOAD_DIR?.trim() || DEFAULT_UPLOAD_DIR,
      maxBytes: toInt(env.UPLOAD_MAX_MB, 'UPLOAD_MAX_MB', 5) * 1024 * 1024,
    }),
    auth: Object.freeze({
      jwtSecret,
      sessionTtlSeconds: toDurationSeconds(env.JWT_EXPIRES_IN, 'JWT_EXPIRES_IN', 8 * 3600),
      // Secure cookies require HTTPS — on in production.
      secureCookies: isProduction,
    }),
    rateLimit: Object.freeze({
      windowMs: toInt(env.RATE_LIMIT_WINDOW_MS, 'RATE_LIMIT_WINDOW_MS', 15 * 60 * 1000),
      max: toInt(env.RATE_LIMIT_MAX, 'RATE_LIMIT_MAX', 300),
      contactWindowMs: toInt(
        env.CONTACT_RATE_LIMIT_WINDOW_MS,
        'CONTACT_RATE_LIMIT_WINDOW_MS',
        60 * 60 * 1000,
      ),
      contactMax: toInt(env.CONTACT_RATE_LIMIT_MAX, 'CONTACT_RATE_LIMIT_MAX', 5),
      loginWindowMs: toInt(
        env.LOGIN_RATE_LIMIT_WINDOW_MS,
        'LOGIN_RATE_LIMIT_WINDOW_MS',
        15 * 60 * 1000,
      ),
      loginMax: toInt(env.LOGIN_RATE_LIMIT_MAX, 'LOGIN_RATE_LIMIT_MAX', 5),
    }),
  });
}
