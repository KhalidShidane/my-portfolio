import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { ContactMessage } from '../models/index.js';
import { request, startTestServer, validContact } from './helpers.js';

let api;
before(async () => {
  api = await startTestServer({ CONTACT_RATE_LIMIT_MAX: '3', RATE_LIMIT_MAX: '1000' });
});
after(() => api.stop());

describe('contact rate limiting', () => {
  it('allows the configured number of messages, then returns 429', async () => {
    const statuses = [];
    for (let i = 0; i < 5; i += 1) {
      const res = await request(api.baseUrl, '/contact', { method: 'POST', body: validContact() });
      statuses.push(res.status);
      if (res.status === 429) {
        assert.equal(res.body.error.code, 'RATE_LIMITED');
        assert.ok(res.headers.get('ratelimit-policy') || res.headers.get('ratelimit'));
      }
    }
    assert.deepEqual(statuses, [201, 201, 201, 429, 429]);
    assert.equal(await ContactMessage.countDocuments(), 3, 'rate-limited requests are not stored');
  });

  it('does not rate-limit read endpoints at the contact threshold', async () => {
    for (let i = 0; i < 6; i += 1) {
      assert.equal((await request(api.baseUrl, '/projects')).status, 200);
    }
  });
});
