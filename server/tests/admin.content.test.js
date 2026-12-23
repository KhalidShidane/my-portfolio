import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { ActivityLog, Project, Skill } from '../models/index.js';
import { loginAsAdmin, request, startTestServer } from './helpers.js';

let api;
let cookie;
const call = (path, opts = {}) =>
  request(api.baseUrl, path, { ...opts, headers: { Cookie: cookie, ...opts.headers } });
const publicCall = (path) => request(api.baseUrl, path);

before(async () => {
  api = await startTestServer();
  cookie = await loginAsAdmin(api.baseUrl);
});
after(() => api.stop());

describe('project CRUD', () => {
  let id;

  it('creates a project (slug generated, tags cleaned) and logs activity', async () => {
    const res = await call('/admin/projects', {
      method: 'POST',
      body: {
        title: 'Inventory Tracker',
        category: 'Full-Stack',
        description: 'Para one.\n\nPara two.',
        technologies: ['React', ' React ', 'Node.js', ''],
        githubUrl: 'https://github.com/example/repo',
        liveDemoUrl: '',
        featured: true,
      },
    });
    assert.equal(res.status, 201, res.text);
    id = res.body.data.id;
    assert.equal(res.body.data.slug, 'inventory-tracker');
    assert.deepEqual(res.body.data.technologies, ['React', 'Node.js']);
    assert.equal(res.body.data.liveDemoUrl, null);
    assert.equal(res.body.data.isSample, false);
    const log = await ActivityLog.findOne({ resourceId: id }).lean();
    assert.equal(log.action, 'created');
    assert.equal(log.label, 'Inventory Tracker');
  });

  it('the public API shows the new project immediately', async () => {
    const list = await publicCall('/projects');
    assert.ok(list.body.data.some((p) => p.id === id));
    const featured = await publicCall('/projects/featured');
    assert.ok(featured.body.data.some((p) => p.id === id));
    const bySlug = await publicCall('/projects/inventory-tracker');
    assert.equal(bySlug.body.data.title, 'Inventory Tracker');
  });

  it('rejects invalid input with per-field errors', async () => {
    const res = await call('/admin/projects', {
      method: 'POST',
      body: {
        title: '',
        category: 'bad<cat>',
        description: 'x',
        githubUrl: 'javascript:alert(1)',
        featured: 'yes',
        technologies: 'React',
      },
    });
    assert.equal(res.status, 400);
    assert.deepEqual(Object.keys(res.body.error.details).sort(), [
      'category',
      'featured',
      'githubUrl',
      'technologies',
      'title',
    ]);
  });

  it('rejects unknown fields (no mass assignment of isSample, _id, etc.)', async () => {
    const res = await call('/admin/projects', {
      method: 'POST',
      body: {
        title: 'T',
        category: 'Web',
        description: 'D',
        isSample: true,
        createdAt: '2000-01-01',
      },
    });
    assert.equal(res.status, 400);
    assert.match(res.body.error.details._form, /Unknown field\(s\): isSample, createdAt/);
  });

  it('edits a project (partial update) and toggles featured', async () => {
    const res = await call(`/admin/projects/${id}`, {
      method: 'PATCH',
      body: { title: 'Inventory Tracker v2', featured: false, slug: 'inventory-v2' },
    });
    assert.equal(res.status, 200, res.text);
    assert.equal(res.body.data.title, 'Inventory Tracker v2');
    assert.equal(res.body.data.featured, false);
    assert.equal(res.body.data.category, 'Full-Stack', 'untouched fields keep their value');
    const pub = await publicCall('/projects/inventory-v2');
    assert.equal(pub.status, 200);
    assert.equal((await publicCall('/projects/featured')).body.data.length, 0);
  });

  it('regenerates the slug from the title when cleared', async () => {
    const res = await call(`/admin/projects/${id}`, { method: 'PATCH', body: { slug: '' } });
    assert.equal(res.body.data.slug, 'inventory-tracker-v2');
  });

  it('duplicate slugs → 409 with a field error', async () => {
    const res = await call('/admin/projects', {
      method: 'POST',
      body: { title: 'Other', slug: 'inventory-tracker-v2', category: 'Web', description: 'D' },
    });
    assert.equal(res.status, 409);
    assert.equal(res.body.error.code, 'CONFLICT');
    assert.ok(res.body.error.details.slug);
  });

  it('editing a seeded sample turns it into real content', async () => {
    const sample = await Project.create({
      title: '[Sample] X',
      category: 'Web',
      description: 'D',
      isSample: true,
    });
    const res = await call(`/admin/projects/${sample._id}`, {
      method: 'PATCH',
      body: { title: 'Real X' },
    });
    assert.equal(res.body.data.isSample, false);
  });

  it('empty PATCH → 400; unknown id → 404; malformed id → 404', async () => {
    assert.equal((await call(`/admin/projects/${id}`, { method: 'PATCH', body: {} })).status, 400);
    assert.equal((await call('/admin/projects/0123456789abcdef01234567')).status, 404);
    assert.equal((await call('/admin/projects/not-an-id', { method: 'DELETE' })).status, 404);
  });

  it('deletes a project; it disappears from the public API', async () => {
    const res = await call(`/admin/projects/${id}`, { method: 'DELETE' });
    assert.equal(res.status, 200);
    assert.equal((await publicCall(`/projects/${id}`)).status, 404);
    const log = await ActivityLog.findOne({ resourceId: id, action: 'deleted' });
    assert.ok(log);
    assert.equal((await call(`/admin/projects/${id}`, { method: 'DELETE' })).status, 404);
  });
});

describe('skills, experience, education CRUD', () => {
  const cases = [
    {
      path: 'skills',
      create: { name: 'TypeScript', category: 'languages', proficiency: 80 },
      update: { proficiency: null, category: 'frontend' },
      invalid: { name: 'X', category: 'cooking', proficiency: 150 },
      invalidFields: ['category', 'proficiency'],
      check: (d) => d.proficiency === null && d.category === 'frontend',
    },
    {
      path: 'experience',
      create: {
        position: 'Engineer',
        organization: 'Org',
        duration: '2024 — Present',
        description: 'Did things.',
        technologies: ['Go'],
      },
      update: { location: 'Remote' },
      invalid: { position: '', organization: 'O', duration: 'D', description: '' },
      invalidFields: ['description', 'position'],
      check: (d) => d.location === 'Remote',
    },
    {
      path: 'education',
      create: {
        type: 'certificate',
        qualification: 'Cert',
        institution: 'Issuer',
        duration: '2025',
        credentialUrl: 'https://example.com/c',
      },
      update: { field: 'Cloud' },
      invalid: {
        type: 'phd',
        qualification: 'Q',
        institution: 'I',
        duration: 'D',
        credentialUrl: 'ftp://x',
      },
      invalidFields: ['credentialUrl', 'type'],
      check: (d) => d.field === 'Cloud',
    },
  ];

  for (const c of cases) {
    it(`${c.path}: create → list → update → public → delete`, async () => {
      const created = await call(`/admin/${c.path}`, { method: 'POST', body: c.create });
      assert.equal(created.status, 201, created.text);
      const { id } = created.body.data;

      const list = await call(`/admin/${c.path}`);
      assert.ok(list.body.data.some((d) => d.id === id));

      const updated = await call(`/admin/${c.path}/${id}`, { method: 'PATCH', body: c.update });
      assert.equal(updated.status, 200, updated.text);
      assert.ok(c.check(updated.body.data));

      const pub = await publicCall(`/${c.path}`);
      assert.ok(
        pub.body.data.some((d) => d.id === id),
        'visible on public API',
      );

      assert.equal((await call(`/admin/${c.path}/${id}`, { method: 'DELETE' })).status, 200);
      const pubAfter = await publicCall(`/${c.path}`);
      assert.ok(!pubAfter.body.data.some((d) => d.id === id), 'removed from public API');
    });

    it(`${c.path}: validation errors`, async () => {
      const res = await call(`/admin/${c.path}`, { method: 'POST', body: c.invalid });
      assert.equal(res.status, 400);
      assert.deepEqual(Object.keys(res.body.error.details).sort(), c.invalidFields);
    });
  }

  it('skills: duplicate name in the same category → 409', async () => {
    await Skill.create({ name: 'Go', category: 'languages' });
    const res = await call('/admin/skills', {
      method: 'POST',
      body: { name: 'Go', category: 'languages' },
    });
    assert.equal(res.status, 409);
  });
});

describe('dashboard statistics', () => {
  it('reports real counts and recent activity', async () => {
    const res = await call('/admin/stats');
    assert.equal(res.status, 200);
    const { counts, recentActivity, messagesPerDay } = res.body.data;
    assert.equal(counts.projects, await Project.countDocuments());
    assert.equal(counts.skills, await Skill.countDocuments());
    assert.equal(messagesPerDay.length, 14);
    assert.ok(recentActivity.length > 0 && recentActivity.length <= 8);
    assert.ok(new Date(recentActivity[0].createdAt) >= new Date(recentActivity.at(-1).createdAt));
  });

  it('removes only sample data', async () => {
    await Project.create({
      title: '[Sample] S',
      category: 'Web',
      description: 'D',
      isSample: true,
    });
    const realBefore = await Project.countDocuments({ isSample: false });
    const res = await call('/admin/sample-data', { method: 'DELETE' });
    assert.equal(res.status, 200);
    assert.ok(res.body.data.total >= 1);
    assert.equal(await Project.countDocuments({ isSample: true }), 0);
    assert.equal(await Project.countDocuments({ isSample: false }), realBefore);
  });
});
