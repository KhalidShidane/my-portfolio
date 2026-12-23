/**
 * Vite plugin: injects SEO/social tags into index.html and writes robots.txt.
 *
 * Social crawlers (LinkedIn, X, WhatsApp, Facebook) do not run JavaScript, so
 * Open Graph / Twitter tags must be in the static HTML — generated here from
 * src/data/portfolioData.js. Canonical/og:url/og:image need an absolute address and
 * are only emitted when VITE_SITE_URL is set (your real domain).
 */
import { personJsonLd, SITE_DESCRIPTION, SITE_TITLE } from '../src/data/seo.js';
import { profile } from '../src/data/portfolioData.js';

const OG_IMAGE = { path: '/og-image.jpg', width: 1200, height: 630 };

const meta = (attrs) => ({ tag: 'meta', attrs, injectTo: 'head' });

export function seoPlugin({ siteUrl = '' } = {}) {
  const base = siteUrl.replace(/\/+$/, '');

  return {
    name: 'portfolio-seo',

    transformIndexHtml(_html, ctx) {
      // Preload the latin font files used above the fold, so the hero text does not
      // reflow (layout shift) when web fonts arrive.
      const fontPreloads = Object.keys(ctx.bundle ?? {})
        .filter((file) => /(inter|sora)-latin-wght-normal-[\w-]+\.woff2$/.test(file))
        .map((file) => ({
          tag: 'link',
          attrs: {
            rel: 'preload',
            as: 'font',
            type: 'font/woff2',
            href: `/${file}`,
            crossorigin: '',
          },
          injectTo: 'head',
        }));

      const tags = [
        ...fontPreloads,
        { tag: 'title', children: SITE_TITLE, injectTo: 'head' },
        meta({ name: 'description', content: SITE_DESCRIPTION }),
        meta({ name: 'robots', content: 'index, follow' }),
        meta({ property: 'og:type', content: 'website' }),
        meta({ property: 'og:site_name', content: SITE_TITLE }),
        meta({ property: 'og:title', content: SITE_TITLE }),
        meta({ property: 'og:description', content: SITE_DESCRIPTION }),
        meta({ property: 'og:locale', content: 'en_US' }),
        meta({ name: 'twitter:card', content: 'summary_large_image' }),
        meta({ name: 'twitter:title', content: SITE_TITLE }),
        meta({ name: 'twitter:description', content: SITE_DESCRIPTION }),
        // Hero photo is the largest element on first paint: fetch it early.
        {
          tag: 'link',
          attrs: { rel: 'preload', as: 'image', href: profile.image, fetchpriority: 'high' },
          injectTo: 'head',
        },
        {
          tag: 'script',
          attrs: { type: 'application/ld+json' },
          // Escape "<" so the JSON can never close the script element.
          children: JSON.stringify(personJsonLd(base)).replace(/</g, '\\u003c'),
          injectTo: 'head',
        },
      ];

      if (base) {
        const image = `${base}${OG_IMAGE.path}`;
        tags.push(
          { tag: 'link', attrs: { rel: 'canonical', href: `${base}/` }, injectTo: 'head' },
          meta({ property: 'og:url', content: `${base}/` }),
          meta({ property: 'og:image', content: image }),
          meta({ property: 'og:image:width', content: String(OG_IMAGE.width) }),
          meta({ property: 'og:image:height', content: String(OG_IMAGE.height) }),
          meta({ property: 'og:image:alt', content: SITE_TITLE }),
          meta({ name: 'twitter:image', content: image }),
        );
      }
      return tags;
    },

    generateBundle() {
      const lines = ['User-agent: *', 'Allow: /', 'Disallow: /admin', ''];
      if (base) lines.push(`Sitemap: ${base}/sitemap.xml`, '');
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: lines.join('\n') });
    },
  };
}
