import { Project } from '../models/index.js';

const escapeXml = (text) =>
  String(text).replace(
    /[<>&'"]/g,
    (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c],
  );

const urlEntry = (loc, lastmod, priority) =>
  `  <url>\n    <loc>${escapeXml(loc)}</loc>\n${
    lastmod ? `    <lastmod>${new Date(lastmod).toISOString().slice(0, 10)}</lastmod>\n` : ''
  }    <priority>${priority}</priority>\n  </url>`;

/**
 * GET /api/sitemap.xml — home page + one entry per project details page.
 * Only available when SITE_URL is configured (otherwise 404), so it never
 * advertises a wrong domain.
 */
export const createSitemapHandler = ({ siteUrl }) =>
  async function sitemap(_req, res, next) {
    if (!siteUrl) return next();

    const projects = await Project.find({}, { slug: 1, updatedAt: 1 }).sort({ order: 1 }).lean();
    const newest = projects.reduce(
      (latest, p) => (p.updatedAt && p.updatedAt > latest ? p.updatedAt : latest),
      null,
    );

    const body = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      urlEntry(`${siteUrl}/`, newest, '1.0'),
      ...projects.map((p) => urlEntry(`${siteUrl}/projects/${p.slug}`, p.updatedAt, '0.8')),
      '</urlset>',
    ].join('\n');

    res.set({
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    });
    return res.send(body);
  };
