import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { describe, it } from 'node:test';
import { ConfigError, loadConfig } from '../config/env.js';

const SECRET = 'x'.repeat(40);
const serverEntry = fileURLToPath(new URL('../server.js', import.meta.url));

describe('environment configuration', () => {
  it('throws a clear error when MONGODB_URI is missing', () => {
    assert.throws(
      () => loadConfig({}),
      (err) => {
        assert.ok(err instanceof ConfigError);
        assert.match(err.message, /MONGODB_URI/);
        return true;
      },
    );
  });

  it('requires CORS_ORIGIN in production', () => {
    assert.throws(
      () =>
        loadConfig({
          NODE_ENV: 'production',
          MONGODB_URI: 'mongodb://localhost/x',
          JWT_SECRET: SECRET,
        }),
      /CORS_ORIGIN/,
    );
  });

  it('rejects a non-MongoDB connection string', () => {
    assert.throws(
      () => loadConfig({ MONGODB_URI: 'postgres://x', JWT_SECRET: SECRET }),
      /mongodb:\/\//,
    );
  });

  it('rejects invalid numeric settings', () => {
    assert.throws(
      () => loadConfig({ MONGODB_URI: 'mongodb://localhost/x', JWT_SECRET: SECRET, PORT: 'abc' }),
      /PORT must be an integer/,
    );
  });

  it('requires a strong JWT_SECRET', () => {
    assert.throws(
      () => loadConfig({ MONGODB_URI: 'mongodb://localhost/x' }),
      /Missing required environment variable\(s\): JWT_SECRET/,
    );
    assert.throws(
      () => loadConfig({ MONGODB_URI: 'mongodb://localhost/x', JWT_SECRET: 'short' }),
      /at least 32 characters/,
    );
    assert.throws(
      () =>
        loadConfig({
          MONGODB_URI: 'mongodb://localhost/x',
          JWT_SECRET: 'replace-with-a-long-random-secret-of-at-least-32-characters',
        }),
      /at least 32 characters/,
      'the .env.example placeholder is rejected',
    );
  });

  it('parses JWT_EXPIRES_IN', () => {
    const base = { MONGODB_URI: 'mongodb://localhost/x', JWT_SECRET: SECRET };
    assert.equal(loadConfig({ ...base, JWT_EXPIRES_IN: '30m' }).auth.sessionTtlSeconds, 1800);
    assert.throws(() => loadConfig({ ...base, JWT_EXPIRES_IN: 'forever' }), /JWT_EXPIRES_IN/);
  });

  it('applies safe defaults', () => {
    const config = loadConfig({ MONGODB_URI: 'mongodb://localhost/x', JWT_SECRET: SECRET });
    assert.equal(config.port, 5000);
    assert.equal(config.bodyLimit, '10kb');
    assert.deepEqual([...config.corsOrigins], ['http://localhost:5173', 'http://localhost:4173']);
    assert.ok(Object.isFrozen(config));
  });

  it('server.js exits with code 1 and a readable message when env is missing', () => {
    const result = spawnSync(process.execPath, [serverEntry], {
      env: { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot },
      encoding: 'utf8',
      timeout: 15_000,
    });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Missing required environment variable\(s\): MONGODB_URI/);
    assert.doesNotMatch(result.stderr, /at .+\.js:\d+/, 'no stack trace for config errors');
  });

  it('server.js does not leak credentials when the database is unreachable', () => {
    const result = spawnSync(process.execPath, [serverEntry], {
      env: {
        PATH: process.env.PATH,
        SystemRoot: process.env.SystemRoot,
        NODE_ENV: 'test',
        MONGODB_URI: 'mongodb://secretuser:secretpass@127.0.0.1:1/db?serverSelectionTimeoutMS=500',
        JWT_SECRET: SECRET,
      },
      encoding: 'utf8',
      timeout: 30_000,
    });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Could not connect to MongoDB/);
    assert.doesNotMatch(result.stderr, /secretpass|secretuser/);
  });
});
