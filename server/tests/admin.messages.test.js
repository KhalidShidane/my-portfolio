import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { ContactMessage } from '../models/index.js';
import { loginAsAdmin, request, startTestServer, validContact } from './helpers.js';

let api;
let cookie;
const call = (path, opts = {}) =>
  request(api.baseUrl, path, { ...opts, headers: { Cookie: cookie, ...opts.headers } });

before(async () => {
  api = await startTestServer({ CONTACT_RATE_LIMIT_MAX: '100' });
  cookie = await loginAsAdmin(api.baseUrl);
  // Submit through the real public endpoint.
  for (let i = 1; i <= 25; i += 1) {
    await request(api.baseUrl, '/contact', {
      method: 'POST',
      body: {
        ...validContact(),
        name: `Sender ${i}`,
        subject: i === 7 ? 'Special (inquiry)?' : `Subject ${i}`,
      },
    });
  }
});
after(() => api.stop());

describe('admin inbox', () => {
  it('lists messages newest first with pagination and status counts', async () => {
    const res = await call('/admin/messages?limit=10&page=1');
    assert.equal(res.status, 200);
    assert.equal(res.body.data.length, 10);
    assert.equal(res.body.data[0].name, 'Sender 25');
    assert.deepEqual(res.body.meta, {
      page: 1,
      limit: 10,
      total: 25,
      totalPages: 3,
      counts: { new: 25, read: 0, resolved: 0, all: 25 },
    });
    const page3 = await call('/admin/messages?limit=10&page=3');
    assert.equal(page3.body.data.length, 5);
  });

  it('searches safely (regex characters are treated literally)', async () => {
    const res = await call(`/admin/messages?q=${encodeURIComponent('(inquiry)?')}`);
    assert.equal(res.body.data.length, 1);
    assert.equal(res.body.data[0].subject, 'Special (inquiry)?');
    const none = await call(`/admin/messages?q=${encodeURIComponent('.*')}`);
    assert.equal(none.body.data.length, 0);
  });

  it('rejects invalid query parameters', async () => {
    for (const q of ['status=archived', 'limit=500', 'page=0', 'foo=bar']) {
      assert.equal((await call(`/admin/messages?${q}`)).status, 400, q);
    }
  });

  it('opens a message with all sender details', async () => {
    const [first] = (await call('/admin/messages?limit=1')).body.data;
    const res = await call(`/admin/messages/${first.id}`);
    assert.equal(res.status, 200);
    for (const key of ['name', 'email', 'subject', 'message', 'status', 'createdAt']) {
      assert.ok(key in res.body.data, key);
    }
  });

  it('marks read → unread → resolved, with filters reflecting it', async () => {
    const [msg] = (await call('/admin/messages?limit=1')).body.data;
    for (const status of ['read', 'new', 'resolved']) {
      const res = await call(`/admin/messages/${msg.id}`, { method: 'PATCH', body: { status } });
      assert.equal(res.status, 200, res.text);
      assert.equal(res.body.data.status, status);
    }
    const resolved = await call('/admin/messages?status=resolved');
    assert.deepEqual(
      resolved.body.data.map((m) => m.id),
      [msg.id],
    );
    assert.equal(resolved.body.meta.counts.resolved, 1);
  });

  it('rejects invalid status updates', async () => {
    const [msg] = (await call('/admin/messages?limit=1')).body.data;
    for (const body of [{ status: 'archived' }, { status: 'read', message: 'edited!' }, {}]) {
      assert.equal(
        (await call(`/admin/messages/${msg.id}`, { method: 'PATCH', body })).status,
        400,
      );
    }
    const stored = await ContactMessage.findById(msg.id).lean();
    assert.notEqual(stored.message, 'edited!', 'message body can never be modified');
  });

  it('deletes a message', async () => {
    const [msg] = (await call('/admin/messages?limit=1')).body.data;
    assert.equal((await call(`/admin/messages/${msg.id}`, { method: 'DELETE' })).status, 200);
    assert.equal(await ContactMessage.countDocuments(), 24);
    assert.equal((await call(`/admin/messages/${msg.id}`)).status, 404);
  });

  it('stats count messages by status from the database', async () => {
    const res = await call('/admin/stats');
    const { counts, messagesByStatus, recentMessages, messagesPerDay } = res.body.data;
    assert.equal(counts.messages, 24);
    assert.equal(counts.unreadMessages, messagesByStatus.new);
    assert.equal(recentMessages.length, 5);
    // 25 were submitted today and one was deleted above.
    assert.equal(messagesPerDay.at(-1).count, 24, "today's bucket counts today's messages");
  });
});
