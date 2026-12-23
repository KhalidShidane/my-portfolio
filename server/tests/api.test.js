import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { ContactMessage, Education, Experience, Project, Skill } from '../models/index.js';
import { ALLOWED_ORIGIN, request, startTestServer, validContact } from './helpers.js';

let api;
let baseUrl;
const call = (path, opts) => request(baseUrl, path, opts);

/** Every error must use the standard envelope and never leak internals. */
function assertErrorShape(res, status, code) {
  assert.equal(res.status, status, res.text);
  assert.equal(res.body.success, false);
  assert.equal(res.body.error.code, code);
  assert.equal(typeof res.body.error.message, 'string');
  assert.doesNotMatch(res.text, /stack|node_modules|\.js:\d+/i);
}

before(async () => {
  api = await startTestServer({ CONTACT_RATE_LIMIT_MAX: '100' });
  baseUrl = api.baseUrl;

  await Project.create([
    {
      title: 'Alpha',
      description: 'First.\n\nSecond paragraph.',
      category: 'Frontend',
      featured: true,
      order: 1,
      technologies: ['A'],
    },
    { title: 'Beta Project', description: 'Beta.', category: 'Backend', featured: false, order: 2 },
    { title: 'Gamma', description: 'Gamma.', category: 'Frontend', featured: true, order: 3 },
  ]);
  await Skill.create([
    { name: 'Skill B', category: 'backend' },
    { name: 'Skill A', category: 'frontend', proficiency: 50 },
  ]);
  await Experience.create({ position: 'P', organization: 'O', duration: 'D', description: 'Desc' });
  await Education.create({ institution: 'I', qualification: 'Q', duration: 'D' });
});

after(() => api.stop());

describe('health & routing', () => {
  it('GET /health reports a connected database', async () => {
    const res = await call('/health');
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, { success: true, data: { status: 'ok', database: 'connected' } });
  });

  it('unknown routes return a JSON 404', async () => {
    assertErrorShape(await call('/nope'), 404, 'NOT_FOUND');
  });

  it('sends security headers and hides the framework', async () => {
    const res = await call('/health');
    assert.equal(res.headers.get('x-powered-by'), null);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.ok(res.headers.get('content-security-policy'));
  });

  it('CORS allows the configured origin only', async () => {
    const ok = await call('/health', { headers: { Origin: ALLOWED_ORIGIN } });
    assert.equal(ok.headers.get('access-control-allow-origin'), ALLOWED_ORIGIN);
    const bad = await call('/health', { headers: { Origin: 'https://evil.example' } });
    assert.equal(bad.headers.get('access-control-allow-origin'), null);
  });
});

describe('projects', () => {
  it('GET /projects lists projects in display order with a count', async () => {
    const res = await call('/projects');
    assert.equal(res.status, 200);
    assert.equal(res.body.meta.count, 3);
    assert.deepEqual(
      res.body.data.map((p) => p.title),
      ['Alpha', 'Beta Project', 'Gamma'],
    );
    const [first] = res.body.data;
    assert.ok(first.id && first.slug === 'alpha');
    assert.equal(first._id, undefined);
    assert.equal(first.__v, undefined);
  });

  it('GET /projects?category= filters', async () => {
    const res = await call('/projects?category=Frontend');
    assert.deepEqual(
      res.body.data.map((p) => p.title),
      ['Alpha', 'Gamma'],
    );
  });

  it('GET /projects rejects invalid query values', async () => {
    assertErrorShape(await call('/projects?featured=maybe'), 400, 'BAD_REQUEST');
    assertErrorShape(await call(`/projects?category=${'x'.repeat(60)}`), 400, 'BAD_REQUEST');
  });

  it('GET /projects?category[$ne]= cannot inject operators', async () => {
    const res = await call('/projects?category[$ne]=x');
    assert.equal(res.status, 400);
  });

  it('GET /projects/featured returns only featured projects', async () => {
    const res = await call('/projects/featured');
    assert.equal(res.status, 200);
    assert.ok(res.body.data.length === 2 && res.body.data.every((p) => p.featured));
  });

  it('GET /projects/:id works with an ObjectId and with a slug', async () => {
    const list = await call('/projects');
    const { id } = list.body.data[1];
    const byId = await call(`/projects/${id}`);
    assert.equal(byId.status, 200);
    assert.equal(byId.body.data.title, 'Beta Project');
    const bySlug = await call('/projects/beta-project');
    assert.equal(bySlug.body.data.id, id);
  });

  it('GET /projects/:id returns 404 for unknown or malformed ids', async () => {
    assertErrorShape(await call('/projects/aaaaaaaaaaaaaaaaaaaaaaaa'), 404, 'NOT_FOUND');
    assertErrorShape(await call('/projects/no-such-slug'), 404, 'NOT_FOUND');
    assertErrorShape(await call('/projects/%24where'), 404, 'NOT_FOUND');
  });
});

describe('skills, experience, education', () => {
  for (const [path, count] of [
    ['/skills', 2],
    ['/experience', 1],
    ['/education', 1],
  ]) {
    it(`GET ${path} returns ${count} item(s)`, async () => {
      const res = await call(path);
      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      assert.equal(res.body.data.length, count);
      assert.equal(res.body.meta.count, count);
    });
  }

  it('skills are grouped by category order', async () => {
    const res = await call('/skills');
    assert.deepEqual(
      res.body.data.map((s) => s.category),
      ['backend', 'frontend'],
    );
  });
});

describe('POST /contact', () => {
  it('stores a valid message and returns 201 with its id', async () => {
    const res = await call('/contact', {
      method: 'POST',
      body: validContact(),
      headers: { Origin: ALLOWED_ORIGIN },
    });
    assert.equal(res.status, 201, res.text);
    assert.equal(res.body.success, true);
    const stored = await ContactMessage.findById(res.body.data.id).lean();
    assert.ok(stored, 'message persisted');
    assert.equal(stored.email, 'visitor@example.com');
    assert.equal(stored.status, 'new');
    assert.ok(stored.createdAt);
  });

  it('sanitises input before storing', async () => {
    const res = await call('/contact', {
      method: 'POST',
      body: {
        ...validContact(),
        name: '  Jane\u0000 \u200BDoe  ',
        message: 'Line one is long enough here.\r\n\r\n\r\n\r\nLine two\u0007.',
        role: 'admin', // unknown field must be dropped
      },
    });
    assert.equal(res.status, 201, res.text);
    const stored = await ContactMessage.findById(res.body.data.id).lean();
    assert.equal(stored.name, 'Jane Doe');
    assert.equal(stored.message, 'Line one is long enough here.\n\nLine two.');
    assert.equal(stored.role, undefined);
  });

  it('rejects an empty body with per-field errors', async () => {
    const res = await call('/contact', { method: 'POST', body: {} });
    assertErrorShape(res, 400, 'VALIDATION_ERROR');
    assert.deepEqual(Object.keys(res.body.error.details).sort(), [
      'email',
      'message',
      'name',
      'subject',
    ]);
  });

  it('rejects an invalid email', async () => {
    const res = await call('/contact', {
      method: 'POST',
      body: { ...validContact(), email: 'nope@' },
    });
    assertErrorShape(res, 400, 'VALIDATION_ERROR');
    assert.deepEqual(Object.keys(res.body.error.details), ['email']);
  });

  it('rejects over-long fields', async () => {
    const res = await call('/contact', {
      method: 'POST',
      body: { ...validContact(), subject: 'x'.repeat(151) },
    });
    assertErrorShape(res, 400, 'VALIDATION_ERROR');
    assert.ok(res.body.error.details.subject);
  });

  it('rejects non-string values and NoSQL operator objects', async () => {
    const res = await call('/contact', {
      method: 'POST',
      body: { ...validContact(), name: { $gt: '' }, email: ['a@b.co'] },
    });
    assertErrorShape(res, 400, 'VALIDATION_ERROR');
    assert.ok(res.body.error.details.name && res.body.error.details.email);
  });

  it('rejects bot submissions that fill the honeypot', async () => {
    const res = await call('/contact', {
      method: 'POST',
      body: { ...validContact(), website: 'http://spam' },
    });
    assertErrorShape(res, 400, 'VALIDATION_ERROR');
  });

  it('rejects malformed JSON', async () => {
    const res = await call('/contact', {
      method: 'POST',
      raw: '{"name":',
      headers: { 'Content-Type': 'application/json' },
    });
    assertErrorShape(res, 400, 'BAD_REQUEST');
  });

  it('rejects non-JSON content types', async () => {
    const res = await call('/contact', {
      method: 'POST',
      raw: 'name=x',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });
    assertErrorShape(res, 415, 'UNSUPPORTED_MEDIA_TYPE');
  });

  it('rejects bodies over the size limit', async () => {
    const res = await call('/contact', {
      method: 'POST',
      body: { ...validContact(), message: 'x'.repeat(20_000) },
    });
    assertErrorShape(res, 413, 'PAYLOAD_TOO_LARGE');
  });

  it('rejects requests from disallowed origins', async () => {
    const before = await ContactMessage.countDocuments();
    const res = await call('/contact', {
      method: 'POST',
      body: validContact(),
      headers: { Origin: 'https://evil.example' },
    });
    assertErrorShape(res, 403, 'FORBIDDEN');
    assert.equal(await ContactMessage.countDocuments(), before, 'nothing stored');
  });

  it('never stores invalid submissions', async () => {
    const count = await ContactMessage.countDocuments();
    assert.equal(count, 2, 'only the two valid messages above were stored');
  });
});
