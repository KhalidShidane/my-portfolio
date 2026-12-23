import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { after, before, describe, it } from 'node:test';
import { Admin } from '../models/index.js';
import { AdminAccountError, upsertAdmin } from '../services/adminAccountService.js';
import { checkPasswordPolicy } from '../validators/auth.validator.js';
import { startTestServer, TEST_JWT_SECRET } from './helpers.js';

const script = fileURLToPath(new URL('../scripts/createAdmin.js', import.meta.url));
let api;

before(async () => {
  api = await startTestServer();
});
after(() => api.stop());

const runScript = (args, env) =>
  spawnSync(process.execPath, [script, ...args], {
    env: {
      PATH: process.env.PATH,
      SystemRoot: process.env.SystemRoot,
      NODE_ENV: 'test',
      MONGODB_URI: `mongodb://127.0.0.1:27017/${api.dbName}`,
      JWT_SECRET: TEST_JWT_SECRET,
      ...env,
    },
    encoding: 'utf8',
    timeout: 30_000,
  });

describe('password policy', () => {
  it('rejects weak passwords', () => {
    assert.match(checkPasswordPolicy('short1'), /at least 12/);
    assert.match(checkPasswordPolicy('onlyletterslong'), /letters and numbers/);
    assert.match(checkPasswordPolicy('alexander12345', 'alexander@x.com'), /email name/);
    assert.equal(checkPasswordPolicy('Strong-Pass-2026'), '');
  });
});

describe('createAdmin script', () => {
  it('creates the admin from environment variables and never prints the password', () => {
    const password = 'Script-Created-Pass-77';
    const result = runScript([], { ADMIN_EMAIL: 'Owner@Example.com', ADMIN_PASSWORD: password });
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /Admin account created for owner@example\.com/);
    assert.ok(!result.stdout.includes(password) && !result.stderr.includes(password));
  });

  it('stores the email lower-cased with a bcrypt hash', async () => {
    const admin = await Admin.findOne({ email: 'owner@example.com' })
      .select('+passwordHash')
      .lean();
    assert.ok(admin);
    assert.match(admin.passwordHash, /^\$2[aby]\$/);
  });

  it('refuses to create a duplicate admin', () => {
    const result = runScript([], {
      ADMIN_EMAIL: 'owner@example.com',
      ADMIN_PASSWORD: 'Another-Pass-1234',
    });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /already exists/);
  });

  it('refuses passwords passed as CLI arguments', () => {
    const result = runScript(['--email', 'a@b.co', '--password', 'Secret-12345678'], {});
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Do not pass passwords as arguments/);
  });

  it('refuses weak passwords', () => {
    const result = runScript([], { ADMIN_EMAIL: 'weak@example.com', ADMIN_PASSWORD: 'password' });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /at least 12 characters/);
    assert.equal(result.stderr.includes('password\n'), false);
  });

  it('resets a password with --reset-password', async () => {
    const before = await Admin.findOne({ email: 'owner@example.com' })
      .select('+passwordHash')
      .lean();
    const result = runScript(['--email', 'owner@example.com', '--reset-password'], {
      ADMIN_PASSWORD: 'Brand-New-Pass-2026',
    });
    assert.equal(result.status, 0, result.stderr);
    const after = await Admin.findOne({ email: 'owner@example.com' })
      .select('+passwordHash')
      .lean();
    assert.notEqual(after.passwordHash, before.passwordHash);
    assert.ok(after.passwordChangedAt);
  });

  it('upsertAdmin errors are typed', async () => {
    await assert.rejects(
      upsertAdmin({
        email: 'ghost@example.com',
        password: 'Valid-Pass-12345',
        resetPassword: true,
      }),
      AdminAccountError,
    );
  });
});
