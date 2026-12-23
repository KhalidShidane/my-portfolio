/**
 * Security headers for the static frontend — single source used by:
 *  - tooling/generateHostingConfig.js → vercel.json / netlify.toml
 *  - vite preview (so the policy can be tested locally)
 *
 * CSP notes: no inline scripts exist (theme-init.js is a file; JSON-LD is data, not
 * executed). 'unsafe-inline' for styles is required by animation libraries that set
 * style attributes (Framer Motion, GSAP). Thumbnails may be external https images.
 */
export const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  // data: — Vite inlines very small font files into the CSS.
  "font-src 'self' data:",
  "img-src 'self' data: blob: https:",
  "connect-src 'self'",
  "frame-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

export const SECURITY_HEADERS = Object.freeze({
  'Content-Security-Policy': CONTENT_SECURITY_POLICY,
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains',
});
