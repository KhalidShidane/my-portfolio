import mongoose from 'mongoose';
import { createApp } from '../app.js';
import { connectDatabase } from '../config/database.js';
import { loadConfig } from '../config/env.js';

process.env.NODE_ENV = 'test';

const BASE_URI = process.env.MONGODB_TEST_URI ?? 'mongodb://127.0.0.1:27017';
export const ALLOWED_ORIGIN = 'http://localhost:5173';
// Test-only signing key (random per run) — never a real secret.
export const TEST_JWT_SECRET = `test-secret-${process.pid}-${Date.now()}-0123456789abcdef`;

/**
 * Start the real app against a throw-away database named
 * `developer_portfolio_test_<pid>_<time>` (dropped by `stop`).
 * Never points at the development or production database.
 */
export async function startTestServer(envOverrides = {}) {
  const dbName = `developer_portfolio_test_${process.pid}_${Date.now()}`;
  const config = loadConfig({
    NODE_ENV: 'test',
    MONGODB_URI: `${BASE_URI}/${dbName}`,
    CORS_ORIGIN: ALLOWED_ORIGIN,
    JWT_SECRET: TEST_JWT_SECRET,
    ...envOverrides,
  });

  await connectDatabase(config.mongoUri);
  await Promise.all(Object.values(mongoose.models).map((m) => m.init())); // build indexes

  const server = await new Promise((resolve) => {
    const s = createApp(config).listen(0, () => resolve(s));
  });
  const baseUrl = `http://127.0.0.1:${server.address().port}/api`;

  const stop = async () => {
    await new Promise((resolve) => server.close(resolve));
    if (mongoose.connection.name === dbName) await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  };

  return { baseUrl, dbName, stop };
}

/** fetch wrapper returning { status, headers, body } with JSON parsed. */
export async function request(baseUrl, path, { method = 'GET', body, headers = {}, raw } = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      ...(body !== undefined && raw === undefined && { 'Content-Type': 'application/json' }),
      ...headers,
    },
    body: raw ?? (body === undefined ? undefined : JSON.stringify(body)),
  });
  const text = await res.text();
  let json;
  try {
    json = text ? JSON.parse(text) : undefined;
  } catch {
    json = undefined;
  }
  return { status: res.status, headers: res.headers, body: json, text };
}

export const validContact = () => ({
  name: 'Test Visitor',
  email: 'Visitor@Example.com',
  subject: 'Automated test',
  message: 'This is an automated test message with enough length.',
});

export const TEST_ADMIN = Object.freeze({
  email: 'admin.test@example.com',
  password: 'Correct-Horse-42-battery',
});

/** Create the test admin (via the real account service) and return a session cookie. */
export async function loginAsAdmin(baseUrl, { create = true } = {}) {
  if (create) {
    const { upsertAdmin } = await import('../services/adminAccountService.js');
    await upsertAdmin(TEST_ADMIN);
  }
  const res = await request(baseUrl, '/admin/auth/login', { method: 'POST', body: TEST_ADMIN });
  if (res.status !== 200) throw new Error(`login failed: ${res.status} ${res.text}`);
  const setCookie = res.headers.getSetCookie().find((c) => c.startsWith('portfolio_admin='));
  return setCookie.split(';')[0];
}
