# Phase 5 — Pre-deployment audit (2026-11-21)

Recorded **before** any Phase 5 change. Outcomes are listed in “Results” at the end.

## Snapshot

| Area                                   | Finding                                                                                                                                  |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Frontend                               | React 19 + Vite 8, 103 source files. Public site + lazy-loaded admin chunk. Lint/build clean.                                            |
| Backend                                | Express 5 + Mongoose 9, 61 source files, 127 passing API tests.                                                                          |
| Database (local `developer_portfolio`) | Real content: 3 projects, 12 skills, 1 experience, 6 education records, 1 message, 1 admin. No sample records.                           |
| Uploaded files                         | 13 files in `server/uploads/` (images up to 1.7 MB, 4 PDFs); 9 referenced by records.                                                    |
| Dependencies                           | `npm audit`: 0 vulnerabilities (frontend and server).                                                                                    |
| Secrets                                | None in the built frontend bundle (`JWT_SECRET`, `MONGODB_URI`, connection strings, password hashes searched). `.env` files git-ignored. |
| Version control                        | Project is **not a git repository** — required by Vercel/Netlify/Render deployments.                                                     |

## Issues found

| #   | Severity | Issue                                                                                                                                                                                              | Plan                                                                                                                                                                |
| --- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **High** | Uploads are written to the server's local disk. On Render (free tier) and most PaaS hosts the disk is wiped on every deploy/restart, so thumbnails and certificates would disappear in production. | Store uploads in MongoDB (GridFS) so they live with the data in Atlas; keep reading legacy disk files; add a non-destructive copy script for the 13 existing files. |
| 2   | **High** | Frontend (Vercel/Netlify) and API (Render) on different domains would break the admin session cookie (`SameSite=Strict`) and require cross-site requests.                                          | Proxy `/api/*` (and `/sitemap.xml`) through the frontend host so the browser only ever talks to one origin. Ship `vercel.json` / `netlify.toml`.                    |
| 3   | **High** | Hero image `me.png` is 2 MB (largest element on first paint).                                                                                                                                      | Serve an 800 px WebP copy (61 KB); keep the original.                                                                                                               |
| 4   | Medium   | New uploads are stored at full size (existing thumbnails 1.5–1.7 MB).                                                                                                                              | Resize/convert images in the browser before upload (≤ 1600 px, WebP). Existing files are left untouched (changing them needs owner approval).                       |
| 5   | Medium   | SEO: generic title/description; no Open Graph/Twitter tags, canonical URL, sitemap, robots.txt or structured data.                                                                                 | Build-time SEO from `portfolioData.js` + `VITE_SITE_URL`; dynamic sitemap from the database; JSON-LD `Person`.                                                      |
| 6   | Medium   | No security headers/CSP for the static frontend; an inline script in `index.html` prevents a strict CSP.                                                                                           | Move the theme script to a file; ship CSP + security headers in hosting config.                                                                                     |
| 7   | Medium   | `TRUST_PROXY` must match the proxy chain in production or rate limiting keys on the proxy's IP.                                                                                                    | Document per host; express-rate-limit warns on misconfiguration.                                                                                                    |
| 8   | Low      | `public/images` contains three unused originals (≈ 3.6 MB) that are deployed but never loaded.                                                                                                     | Report only (owner's files).                                                                                                                                        |
| 9   | Low      | Profile placeholders remain (`[Mogadishu, Somalia]`, `[ Somali & English]`, skill-category descriptions, contact invitation, section intros).                                                      | Report only — real wording must come from the owner.                                                                                                                |
| 10  | Low      | Rate-limit counters are in memory (reset on restart; per instance).                                                                                                                                | Acceptable for a single-instance portfolio; documented.                                                                                                             |

No authentication bypasses, unprotected admin endpoints, or injection issues were found; these are covered by the existing test suite (every admin route returns 401 without a session).

## Results (after Phase 5)

| #    | Outcome                                                                                                                                                                                              |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | Fixed — uploads stored in MongoDB GridFS; legacy disk files still served; `uploads:migrate` copied the 13 existing files (disk copies kept).                                                         |
| 2    | Fixed — `vercel.json` / `netlify.toml` proxy `/api` and `/sitemap.xml`; generated by `npm run hosting:config`.                                                                                       |
| 3    | Fixed — hero uses `me.webp` (61 KB), preloaded with high priority.                                                                                                                                   |
| 4    | Fixed for new uploads — browser-side resize to ≤ 1600 px WebP. Existing large files unchanged (owner decision).                                                                                      |
| 5    | Fixed — build-time title/description/Open Graph/Twitter/JSON-LD, `robots.txt`, database-driven `sitemap.xml`, 1200×630 `og-image.jpg`. Canonical/OG image URLs activate once `VITE_SITE_URL` is set. |
| 6    | Fixed — theme script moved to `/theme-init.js`; CSP + security headers in hosting config; verified with zero CSP violations.                                                                         |
| 7    | Documented — `TRUST_PROXY=2` in `render.yaml` (client → frontend proxy → Render proxy).                                                                                                              |
| 8–10 | Reported to the owner.                                                                                                                                                                               |

Additional fixes found while measuring: fonts self-hosted (Google Fonts was render-blocking and
caused layout shift), font preloads, CSP allows `data:` fonts, ScrollTrigger refreshes coalesced,
intro loader skipped on phones/data-saver, Projects layout animation enabled on first filter use,
WCAG contrast (button blue `#2563eb`, muted text `#7a889e`), valid `<dl>` markup in About, intrinsic
image sizes, readable badges over thumbnails, heading level for certificate cards.

### Lighthouse 13.6 (local production build + real content copy, Microsoft Edge, two runs each)

| Run              | Performance | Accessibility | Best Practices | SEO | FCP       | LCP       | TBT        | CLS   |
| ---------------- | ----------- | ------------- | -------------- | --- | --------- | --------- | ---------- | ----- |
| Mobile — before  | 34          | 90            | 100            | 100 | 2.3 s     | 7.3 s     | 9,000 ms   | 0.034 |
| Mobile — after   | 49–50       | 100           | 100            | 100 | 2.2 s     | 4.6–4.7 s | 2,330 ms   | 0     |
| Desktop — before | 50          | 90            | 100            | 100 | 0.9 s     | 2.1 s     | 480 ms     | 0.229 |
| Desktop — after  | 76–83       | 100           | 100            | 100 | 0.9–1.0 s | 0.9–1.6 s | 250–280 ms | 0.009 |

Measured locally (no CDN, no HTTP/2 compression from a host), so production numbers will differ.
The remaining mobile cost is JavaScript start-up of React + Framer Motion + GSAP under Lighthouse's
4× CPU throttling; reducing it further would mean removing animations, which was out of scope.
