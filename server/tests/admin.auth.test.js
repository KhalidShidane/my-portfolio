import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import jwt from 'jsonwebtoken';
import { Admin, RevokedToken } from '../models/index.js';
import { upsertAdmin } from '../services/adminAccountService.js';
import { loginAsAdmin, request, startTestServer, TEST_ADMIN, TEST_JWT_SECRET } from './helpers.js';

let api;
const call = (path, opts) => request(api.baseUrl, path, opts);
const withCookie = (cookie) => ({ headers: { Cookie: cookie } });

before(async () => {
  api = await startTestServer({ LOGIN_RATE_LIMIT_MAX: '4' });
  await upsertAdmin(TEST_ADMIN);
});
after(() => api.stop());

describe('admin login', () => {
  it('stores only a bcrypt hash, never the password', async () => {
    const admin = await Admin.findOne({ email: TEST_ADMIN.email }).select('+passwordHash').lean();
    assert.match(admin.passwordHash, /^\$2[aby]\$11\$/);
    assert.ok(!JSON.stringify(admin).includes(TEST_ADMIN.password));
  });

  it('valid credentials → 200, admin profile, secure HttpOnly cookie', async () => {
    const res = await call('/admin/auth/login', { method: 'POST', body: TEST_ADMIN });
    assert.equal(res.status, 200, res.text);
    assert.equal(res.body.data.admin.email, TEST_ADMIN.email);
    assert.equal(res.body.data.admin.passwordHash, undefined);
    assert.ok(!res.text.includes(TEST_ADMIN.password));

    const cookie = res.headers.getSetCookie().find((c) => c.startsWith('portfolio_admin='));
    assert.ok(cookie, 'session cookie set');
    assert.match(cookie, /HttpOnly/i);
    assert.match(cookie, /SameSite=Strict/i);
    assert.match(cookie, /Path=\/api\/admin/i);
    assert.equal(res.headers.get('cache-control'), 'no-store');
    assert.equal(res.body.data.token, undefined, 'token is not exposed to JavaScript');
  });

  it('email is case-insensitive', async () => {
    const res = await call('/admin/auth/login', {
      method: 'POST',
      body: { ...TEST_ADMIN, email: TEST_ADMIN.email.toUpperCase() },
    });
    assert.equal(res.status, 200);
  });

  it('wrong password and unknown email give the SAME generic 401', async () => {
    const wrong = await call('/admin/auth/login', {
      method: 'POST',
      body: { ...TEST_ADMIN, password: 'Wrong-password-123' },
    });
    const unknown = await call('/admin/auth/login', {
      method: 'POST',
      body: { email: 'nobody@example.com', password: 'Whatever-123456' },
    });
    for (const res of [wrong, unknown]) {
      assert.equal(res.status, 401);
      assert.equal(res.body.error.code, 'INVALID_CREDENTIALS');
      assert.equal(res.body.error.message, 'Invalid email or password.');
      assert.equal(res.headers.getSetCookie().length, 0);
    }
  });

  it('validates the login payload', async () => {
    const res = await call('/admin/auth/login', {
      method: 'POST',
      body: { email: 'nope', password: 7 },
    });
    assert.equal(res.status, 400);
    assert.deepEqual(Object.keys(res.body.error.details).sort(), ['email', 'password']);
  });

  it('rate-limits repeated failed logins (successful ones do not count)', async () => {
    // 2 failures already happened above (+1 validation error, which also counts as non-2xx).
    const statuses = [];
    for (let i = 0; i < 3; i += 1) {
      const res = await call('/admin/auth/login', {
        method: 'POST',
        body: { ...TEST_ADMIN, password: `Wrong-password-${i}x` },
      });
      statuses.push(res.status);
    }
    assert.equal(statuses.at(-1), 429);
    const blocked = await call('/admin/auth/login', { method: 'POST', body: TEST_ADMIN });
    assert.equal(blocked.status, 429, 'even correct credentials are blocked while limited');
    assert.equal(blocked.body.error.code, 'RATE_LIMITED');
  });
});

describe('sessions', () => {
  let cookie;
  before(async () => {
    // Separate server so the login limiter from the previous suite doesn't apply.
    await api.stop();
    api = await startTestServer();
    cookie = await loginAsAdmin(api.baseUrl);
  });

  it('GET /auth/me returns the signed-in admin', async () => {
    const res = await call('/admin/auth/me', withCookie(cookie));
    assert.equal(res.status, 200);
    assert.equal(res.body.data.admin.email, TEST_ADMIN.email);
    assert.ok(res.body.data.expiresAt);
  });

  it('rejects tampered, forged and expired tokens', async () => {
    const token = cookie.split('=')[1];
    const payload = jwt.decode(token);
    const forged = jwt.sign(
      { sub: payload.sub, jti: 'x' },
      'not-the-real-secret-0123456789abcdef',
      {
        issuer: 'developer-portfolio-api',
        audience: 'portfolio-admin',
      },
    );
    const expired = jwt.sign({ sub: payload.sub, jti: 'y' }, TEST_JWT_SECRET, {
      issuer: 'developer-portfolio-api',
      audience: 'portfolio-admin',
      expiresIn: -10,
    });
    const noneAlg = `${Buffer.from('{"alg":"none","typ":"JWT"}').toString('base64url')}.${token.split('.')[1]}.`;
    for (const bad of [`${token}x`, forged, expired, noneAlg, 'garbage']) {
      const res = await call('/admin/auth/me', withCookie(`portfolio_admin=${bad}`));
      assert.equal(res.status, 401, `token should be rejected: ${bad.slice(0, 20)}…`);
      assert.equal(res.body.error.code, 'UNAUTHORIZED');
    }
  });

  it('logout revokes the token server-side and clears the cookie', async () => {
    const res = await call('/admin/auth/logout', { method: 'POST', ...withCookie(cookie) });
    assert.equal(res.status, 200);
    const cleared = res.headers.getSetCookie().find((c) => c.startsWith('portfolio_admin='));
    assert.match(cleared, /Expires=Thu, 01 Jan 1970/i);
    assert.equal(await RevokedToken.countDocuments(), 1);

    // Re-using the old cookie (e.g. a copied token) no longer works.
    const after = await call('/admin/auth/me', withCookie(cookie));
    assert.equal(after.status, 401);
  });

  it('a password reset signs out existing sessions', async () => {
    const fresh = await loginAsAdmin(api.baseUrl, { create: false });
    await new Promise((r) => setTimeout(r, 1100)); // iat has 1-second resolution
    await upsertAdmin({ ...TEST_ADMIN, password: 'Another-Strong-Pass-99', resetPassword: true });
    assert.equal((await call('/admin/auth/me', withCookie(fresh))).status, 401);
    // Restore for later tests.
    await upsertAdmin({ ...TEST_ADMIN, resetPassword: true });
  });

  it('there is no registration endpoint', async () => {
    for (const path of ['/admin/auth/register', '/admin/register', '/admin/auth/signup']) {
      const res = await call(path, { method: 'POST', body: TEST_ADMIN });
      assert.ok([401, 404].includes(res.status), `${path} → ${res.status}`);
    }
    assert.equal(await Admin.countDocuments(), 1);
  });
});

describe('every admin endpoint requires authentication', () => {
  const id = '0123456789abcdef01234567';
  const endpoints = [
    ['GET', '/admin/auth/me'],
    ['GET', '/admin/stats'],
    ['DELETE', '/admin/sample-data'],
    ...['projects', 'skills', 'experience', 'education'].flatMap((r) => [
      ['GET', `/admin/${r}`],
      ['POST', `/admin/${r}`],
      ['GET', `/admin/${r}/${id}`],
      ['PATCH', `/admin/${r}/${id}`],
      ['DELETE', `/admin/${r}/${id}`],
    ]),
    ['GET', '/admin/messages'],
    ['GET', `/admin/messages/${id}`],
    ['PATCH', `/admin/messages/${id}`],
    ['DELETE', `/admin/messages/${id}`],
    ['GET', '/admin/does-not-exist'],
  ];

  for (const [method, path] of endpoints) {
    it(`${method} ${path} → 401 without a session`, async () => {
      const body = ['POST', 'PATCH'].includes(method) ? { title: 'x' } : undefined;
      const res = await call(path, { method, body });
      assert.equal(res.status, 401);
      assert.equal(res.body.error.code, 'UNAUTHORIZED');
    });
  }
});
