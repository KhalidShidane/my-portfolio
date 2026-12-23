import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { Project } from '../models/index.js';
import { request, startTestServer } from './helpers.js';

describe('sitemap.xml', () => {
  let api;
  before(async () => {
    api = await startTestServer({ SITE_URL: 'https://portfolio.example.com/' });
    await Project.create([
      { title: 'First & Best', description: 'D', category: 'Web', order: 1 },
      { title: 'Second', description: 'D', category: 'Web', order: 2 },
    ]);
  });
  after(() => api.stop());

  it('lists the home page and every project details page', async () => {
    const res = await request(api.baseUrl, '/sitemap.xml');
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type'), /application\/xml/);
    assert.match(res.text, /<loc>https:\/\/portfolio\.example\.com\/<\/loc>/);
    assert.match(res.text, /<loc>https:\/\/portfolio\.example\.com\/projects\/first-best<\/loc>/);
    assert.match(res.text, /<loc>https:\/\/portfolio\.example\.com\/projects\/second<\/loc>/);
    assert.match(res.text, /<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
    assert.doesNotMatch(res.text, /admin/);
  });
});

describe('sitemap.xml without SITE_URL', () => {
  let api;
  before(async () => {
    api = await startTestServer();
  });
  after(() => api.stop());

  it('is not served (never advertises a wrong domain)', async () => {
    assert.equal((await request(api.baseUrl, '/sitemap.xml')).status, 404);
  });
});
