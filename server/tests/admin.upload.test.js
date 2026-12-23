import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import http from 'node:http';
import mongoose from 'mongoose';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, it } from 'node:test';
import { loginAsAdmin, startTestServer } from './helpers.js';

const PNG = Buffer.concat([
  Buffer.from('89504e470d0a1a0a', 'hex'),
  Buffer.from('0000000d49484452000000010000000108060000001f15c489', 'hex'),
]);

let api;
let cookie;
let dir;
const storedCount = () => mongoose.connection.db.collection('uploads.files').countDocuments();

const upload = (body, { type = 'image/png', withCookie = true, origin } = {}) =>
  fetch(`${api.baseUrl}/admin/uploads`, {
    method: 'POST',
    headers: {
      'Content-Type': type,
      ...(withCookie && { Cookie: cookie }),
      ...(origin && { Origin: origin }),
    },
    body,
  });

before(async () => {
  dir = await mkdtemp(join(tmpdir(), 'portfolio-uploads-'));
  api = await startTestServer({ UPLOAD_DIR: dir, UPLOAD_MAX_MB: '1' });
  cookie = await loginAsAdmin(api.baseUrl);
});
after(async () => {
  await api.stop();
  await rm(dir, { recursive: true, force: true });
});

describe('image uploads', () => {
  it('requires an admin session', async () => {
    const res = await upload(PNG, { withCookie: false });
    assert.equal(res.status, 401);
    assert.equal(await storedCount(), 0);
  });

  it('stores a valid image under a server-generated name and serves it back', async () => {
    const res = await upload(PNG);
    assert.equal(res.status, 201);
    const { data } = await res.json();
    assert.match(data.url, /^\/api\/uploads\/\d+-[a-f0-9]{16}\.png$/);
    assert.equal(data.type, 'image/png');

    const file = await fetch(`${api.baseUrl.replace(/\/api$/, '')}${data.url}`);
    assert.equal(file.status, 200);
    assert.equal(file.headers.get('content-type'), 'image/png');
    assert.equal(file.headers.get('x-content-type-options'), 'nosniff');
    assert.ok(Buffer.from(await file.arrayBuffer()).equals(PNG));
  });

  it('rejects files that only pretend to be images', async () => {
    const fake = Buffer.from('<script>alert(1)</script> padding padding');
    const res = await upload(fake, { type: 'image/png' });
    assert.equal(res.status, 415);
  });

  it('rejects SVG and other non-image types', async () => {
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>x</script></svg>');
    assert.equal((await upload(svg, { type: 'image/svg+xml' })).status, 415);
    assert.equal((await upload(PNG, { type: 'application/octet-stream' })).status, 415);
  });

  it('rejects files over the size limit', async () => {
    const big = Buffer.concat([PNG, Buffer.alloc(1.2 * 1024 * 1024)]);
    const res = await upload(big);
    assert.equal(res.status, 413);
  });

  it('rejects uploads from other websites', async () => {
    const res = await upload(PNG, { origin: 'https://evil.example' });
    assert.equal(res.status, 403);
  });

  it('only valid files were stored (in MongoDB GridFS, not on disk)', async () => {
    assert.equal(await storedCount(), 1);
    const [file] = await mongoose.connection.db.collection('uploads.files').find().toArray();
    assert.match(file.filename, /\.png$/);
    assert.equal(file.metadata.contentType, 'image/png');
  });

  it('supports conditional requests (ETag → 304)', async () => {
    const [file] = await mongoose.connection.db.collection('uploads.files').find().toArray();
    const url = `${api.baseUrl}/uploads/${file.filename}`;
    const first = await fetch(url);
    assert.equal(first.headers.get('cache-control'), 'public, max-age=31536000, immutable');
    // Node's fetch adds "Cache-Control: no-cache" to conditional requests (which correctly
    // forces a 200), so use a plain HTTP request like a browser revalidation.
    const status = await new Promise((resolve, reject) => {
      http
        .get(url, { headers: { 'If-None-Match': first.headers.get('etag') } }, (r) => {
          r.resume();
          resolve(r.statusCode);
        })
        .on('error', reject);
    });
    assert.equal(status, 304);
  });

  it('still serves files uploaded to disk by earlier versions', async () => {
    const legacyName = '1700000000000-0123456789abcdef.png';
    await writeFile(join(dir, legacyName), PNG);
    const res = await fetch(`${api.baseUrl}/uploads/${legacyName}`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('content-type'), 'image/png');
  });

  it('rejects path tricks in file names', async () => {
    for (const name of [
      '..%2F..%2Fpackage.json',
      '.env',
      'x.png',
      '1700000000000-0123456789abcdef.svg',
    ]) {
      assert.equal((await fetch(`${api.baseUrl}/uploads/${name}`)).status, 404, name);
    }
  });

  it('accepts a real PDF (e.g. a certificate) and serves it as a PDF', async () => {
    const pdf = Buffer.from('%PDF-1.4\n1 0 obj << /Type /Catalog >> endobj\ntrailer <<>>\n%%EOF\n');
    const res = await upload(pdf, { type: 'application/pdf' });
    assert.equal(res.status, 201);
    const { data } = await res.json();
    assert.match(data.url, /^\/api\/uploads\/\d+-[a-f0-9]{16}\.pdf$/);
    const file = await fetch(`${api.baseUrl.replace(/\/api$/, '')}${data.url}`);
    assert.equal(file.status, 200);
    assert.equal(file.headers.get('content-type'), 'application/pdf');
    assert.equal(file.headers.get('content-disposition'), 'inline');
  });

  it('rejects a file that only claims to be a PDF', async () => {
    const res = await upload(Buffer.from('MZ this is not a pdf at all, really'), {
      type: 'application/pdf',
    });
    assert.equal(res.status, 415);
  });

  it('a missing file returns a JSON 404', async () => {
    const res = await fetch(`${api.baseUrl}/uploads/nope.png`);
    assert.equal(res.status, 404);
  });
});
