import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { after, before, describe, it } from 'node:test';
import mongoose from 'mongoose';
import { Admin, Project } from '../models/index.js';
import { startTestServer, TEST_JWT_SECRET } from './helpers.js';

const BASE_URI = process.env.MONGODB_TEST_URI ?? 'mongodb://127.0.0.1:27017';
const script = (name) => fileURLToPath(new URL(`../scripts/${name}`, import.meta.url));
const PNG = Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), Buffer.alloc(32, 1)]);

let api;
let dir;
let targetName;

const run = (name, env, args = []) =>
  spawnSync(process.execPath, [script(name), ...args], {
    env: {
      PATH: process.env.PATH,
      SystemRoot: process.env.SystemRoot,
      NODE_ENV: 'test',
      JWT_SECRET: TEST_JWT_SECRET,
      ...env,
    },
    encoding: 'utf8',
    timeout: 60_000,
  });

before(async () => {
  dir = await mkdtemp(join(tmpdir(), 'portfolio-legacy-uploads-'));
  api = await startTestServer({ UPLOAD_DIR: dir });
  targetName = `${api.dbName}_target`;
});

after(async () => {
  const target = await mongoose.createConnection(`${BASE_URI}/${targetName}`).asPromise();
  await target.dropDatabase();
  await target.close();
  await api.stop();
  await rm(dir, { recursive: true, force: true });
});

describe('uploads:migrate', () => {
  it('copies legacy disk files into GridFS without touching the disk', async () => {
    await writeFile(join(dir, '1700000000000-aaaaaaaaaaaaaaaa.png'), PNG);
    await writeFile(join(dir, 'not-an-upload.txt'), 'ignored');
    const env = { MONGODB_URI: `${BASE_URI}/${api.dbName}`, UPLOAD_DIR: dir };

    const first = run('migrateUploads.js', env);
    assert.equal(first.status, 0, first.stderr);
    assert.match(first.stdout, /1 copied, 0 already present/);
    const second = run('migrateUploads.js', env);
    assert.match(second.stdout, /0 copied, 1 already present/, 'idempotent');

    assert.equal(await mongoose.connection.db.collection('uploads.files').countDocuments(), 1);
    assert.equal((await readdir(dir)).length, 2, 'disk files are kept');
  });
});

describe('data:copy', () => {
  it('copies content and files to another database without overwriting', async () => {
    await Project.create({ title: 'Real Project', description: 'D', category: 'Web' });
    await Admin.create({ email: 'owner@example.com', passwordHash: 'x'.repeat(60) });
    const env = {
      SOURCE_MONGODB_URI: `${BASE_URI}/${api.dbName}`,
      TARGET_MONGODB_URI: `${BASE_URI}/${targetName}`,
    };

    const first = run('copyData.js', env);
    assert.equal(first.status, 0, first.stderr);
    const target = await mongoose.createConnection(env.TARGET_MONGODB_URI).asPromise();
    try {
      assert.equal(await target.db.collection('projects').countDocuments(), 1);
      assert.equal(await target.db.collection('uploads.files').countDocuments(), 1);
      assert.equal(
        await target.db.collection('admins').countDocuments(),
        0,
        'admins need --include-admins',
      );

      // Running again inserts nothing and keeps target edits.
      await target.db.collection('projects').updateOne({}, { $set: { title: 'Edited in target' } });
      const second = run('copyData.js', env, ['--include-admins']);
      assert.equal(second.status, 0, second.stderr);
      assert.equal((await target.db.collection('projects').findOne()).title, 'Edited in target');
      assert.equal(await target.db.collection('admins').countDocuments(), 1);
    } finally {
      await target.close();
    }
  });

  it('refuses to copy a database onto itself', () => {
    const uri = `${BASE_URI}/${api.dbName}`;
    const res = run('copyData.js', { SOURCE_MONGODB_URI: uri, TARGET_MONGODB_URI: uri });
    assert.equal(res.status, 1);
    assert.match(res.stderr, /same database/);
  });
});
