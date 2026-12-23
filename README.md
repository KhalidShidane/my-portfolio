# Developer Portfolio

A full-stack personal portfolio for a Full-Stack Developer: a cinematic, animated React site backed by
an Express + MongoDB API, with a secure admin dashboard (`/admin`) for managing every piece of content
without touching code.

## Tech stack

| Layer      | Technologies                                                                        |
| ---------- | ----------------------------------------------------------------------------------- |
| Frontend   | React 19, Vite 8, Tailwind CSS 4, Framer Motion, GSAP, React Router, Lucide icons   |
| Backend    | Node.js (≥ 20.12), Express 5, Mongoose 9, Helmet, express-rate-limit, bcryptjs, JWT |
| Database   | MongoDB (local or MongoDB Atlas); uploaded files in MongoDB GridFS                  |
| Tooling    | ESLint, Prettier, Node test runner, Lighthouse                                      |
| Deployment | Vercel or Netlify (frontend + `/api` proxy), Render (API), MongoDB Atlas (database) |

## Features

- **Public site:** hero with animated intro, About, Skills, Projects (category filters + details
  pages), Experience timeline, Education & certificate cards, Contact form, custom 404 page.
- **Design:** dark cinematic blue theme with a light mode toggle, responsive from 360 px phones to
  wide desktops, respects `prefers-reduced-motion`.
- **Admin dashboard:** secure sign-in, live statistics, create/edit/delete projects, skills,
  experience and education, image and PDF uploads (thumbnails, certificates), contact-message inbox.
- **SEO:** page titles, meta description, Open Graph/Twitter cards, canonical URL, structured data
  (`Person`), `robots.txt`, and a `sitemap.xml` generated from the database.
- **Security:** hashed passwords, HttpOnly session cookies, server-side authorization on every admin
  endpoint, validation shared by browser and server, rate limits, CSP and security headers.

## Folder structure

```
.
├── src/                 React app
│   ├── admin/           Admin dashboard (lazy-loaded; never downloaded by public visitors)
│   ├── animations/      Framer Motion variants + GSAP helpers
│   ├── components/      Shared UI (common, layout, navigation)
│   ├── sections/        Page sections (Hero, About, Skills, Projects, …)
│   ├── pages/           Home, Project details, 404
│   ├── services/        API clients (public + admin), resource cache
│   ├── hooks/           Data + UI hooks
│   └── data/            Your profile content (portfolioData.js) + SEO values (seo.js)
├── shared/              Code used by BOTH frontend and API: validation rules + content schemas
├── public/              Static files (images, favicon, og-image.jpg, theme-init.js)
├── tooling/             Build-time SEO plugin, security headers, hosting-config generator
├── docs/                Audit report
├── vercel.json          Vercel config (generated: npm run hosting:config)
├── netlify.toml         Netlify config (generated: npm run hosting:config)
├── render.yaml          Render Blueprint for the API
└── server/              Express API
    ├── config/          Environment + database connection
    ├── models/          Mongoose schemas
    ├── validators/      Request validation & sanitisation
    ├── middleware/      Security, authentication, rate limiting, errors
    ├── services/        Database access, auth, file storage (GridFS)
    ├── controllers/     Request handlers (public + admin)
    ├── routes/          Route definitions
    ├── seed/ scripts/   Sample data, admin creation, data/upload migration scripts
    ├── tests/           API test suite (node:test)
    ├── app.js           Express app factory
    └── server.js        Entry point
```

## Prerequisites

- **Node.js 20.12+** (developed on Node 24)
- **MongoDB 6+**: a local install, or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

## 1. Install

```bash
# Frontend (project root)
npm install

# Backend
npm run server:install        # same as: cd server && npm install
```

## 2. Configure environment

### Backend: `server/.env`

```bash
cp server/.env.example server/.env
```

| Variable                       | Required    | Default                                       | Description                                                    |
| ------------------------------ | ----------- | --------------------------------------------- | -------------------------------------------------------------- |
| `MONGODB_URI`                  | **yes**     | –                                             | MongoDB connection string                                      |
| `PORT`                         | no          | `5000`                                        | API port                                                       |
| `NODE_ENV`                     | no          | `development`                                 | `development` / `production` / `test`                          |
| `CORS_ORIGIN`                  | **in prod** | `http://localhost:5173,http://localhost:4173` | Comma-separated browser origins allowed to call the API        |
| `TRUST_PROXY`                  | no          | `0`                                           | Number of reverse proxies in front of the API (for client IPs) |
| `RATE_LIMIT_WINDOW_MS`         | no          | `900000` (15 min)                             | Window for the general API rate limit                          |
| `RATE_LIMIT_MAX`               | no          | `300`                                         | Requests per window, per IP, across `/api`                     |
| `CONTACT_RATE_LIMIT_WINDOW_MS` | no          | `3600000` (1 h)                               | Window for the contact-form limit                              |
| `CONTACT_RATE_LIMIT_MAX`       | no          | `5`                                           | Contact messages per window, per IP                            |
| `JWT_SECRET`                   | **yes**     | –                                             | Random secret (≥ 32 characters) that signs admin sessions      |
| `JWT_EXPIRES_IN`               | no          | `8h`                                          | Admin session length, e.g. `30m`, `8h`, `1d`                   |
| `LOGIN_RATE_LIMIT_WINDOW_MS`   | no          | `900000` (15 min)                             | Window for failed admin sign-in attempts                       |
| `LOGIN_RATE_LIMIT_MAX`         | no          | `5`                                           | Failed sign-in attempts per window, per IP                     |
| `SITE_URL`                     | no          | –                                             | Public site address (enables `/sitemap.xml`)                   |
| `UPLOAD_MAX_MB`                | no          | `5`                                           | Maximum upload size (images and PDFs) in MB                    |
| `UPLOAD_DIR`                   | no          | `server/uploads`                              | Legacy folder: files uploaded before GridFS (read-only)        |

Generate `JWT_SECRET` with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

If a required variable is missing, the server refuses to start and prints which one. It never
prints its value. The placeholder secret in `.env.example` is rejected on purpose.

### Frontend: `.env.local` (optional)

```bash
cp .env.example .env.local
```

| Variable                | Default                 | Description                                                                                                               |
| ----------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `VITE_API_URL`          | `/api`                  | API base URL. Keep `/api` everywhere: in production the host proxies it to the API                                        |
| `VITE_API_PROXY_TARGET` | `http://localhost:5000` | Where `npm run dev` / `npm run preview` forward `/api` requests                                                           |
| `VITE_SITE_URL`         | –                       | Your domain, e.g. `https://your-domain.com`. Enables canonical URL, social image URL and the sitemap line in `robots.txt` |

> Only `VITE_`-prefixed variables reach the browser. Never put secrets in frontend env files.

## 3. MongoDB connection

**Local MongoDB:** the default in `.env.example` works out of the box:

```
MONGODB_URI=mongodb://127.0.0.1:27017/developer_portfolio
```

**MongoDB Atlas:** create a cluster and a database user, allow your IP under _Network Access_, then:

```
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster-host>/developer_portfolio?retryWrites=true&w=majority
```

The database and collections are created automatically on first write.

## 4. Run in development

Use two terminals:

```bash
# Terminal 1: API on http://localhost:5000 (auto-restarts on changes)
npm run server

# Terminal 2: frontend on http://localhost:5173 (proxies /api → :5000)
npm run dev
```

Check the API: <http://localhost:5000/api/health>

### Adding your content

| Content                                            | Where it lives                                                        |
| -------------------------------------------------- | --------------------------------------------------------------------- |
| Name, intro, bio, socials, CV link, section intros | `src/data/portfolioData.js` (values in `[brackets]` are placeholders) |
| Projects, skills, experience, education            | MongoDB collections `projects`, `skills`, `experiences`, `educations` |
| Contact messages                                   | MongoDB collection `contactmessages` (written by the API)             |

Manage projects, skills, experience, education and messages in the **admin dashboard** (see
section 5). Changes appear on the public site immediately.

### Optional: sample data

```bash
npm run seed                                   # add sample data to EMPTY collections only
npm --prefix server run seed -- --reset-samples          # remove old samples first (asks to confirm)
npm --prefix server run seed -- --reset-samples --yes    # …non-interactively
```

The seed script is safe by design:

- Every sample record has `isSample: true` and a `[Sample]` title prefix. The UI shows a
  **"Sample data"** notice whenever these records are displayed.
- It only inserts into **empty** collections. A collection that already holds data is left untouched.
- `--reset-samples` deletes **only** `isSample: true` records, and only after confirmation.
- It never touches contact messages, and refuses to run when `NODE_ENV=production`.

## 5. Admin dashboard

### Create the admin account (once)

There is deliberately **no registration page**. The owner account is created from the command line:

```bash
npm run admin:create
```

The script asks for an email and a password (typed characters are hidden). Passwords must be at
least 12 characters, contain letters and numbers, and must not contain your email name.

Other options:

```bash
# Change the password of an existing admin (signs out every existing session)
npm run admin:create -- --email you@example.com --reset-password

# Non-interactive (e.g. on a hosting shell): pass credentials as env variables for this one command
ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='…' npm run admin:create
```

Passwords are never accepted as command-line arguments (they would end up in shell history), never
printed, and only stored as bcrypt hashes.

### Sign in

1. Start the API and the frontend (section 4).
2. Open <http://localhost:5173/admin>. You are redirected to the sign-in page.
3. Sign in with the account you created.

Sessions last `JWT_EXPIRES_IN` (8 hours by default). Use **Sign out** in the account menu (top
right) to end a session; the token is revoked on the server immediately.

### What you can do

| Area       | Features                                                                                                  |
| ---------- | --------------------------------------------------------------------------------------------------------- |
| Dashboard  | Live totals, messages per day (14 days), inbox status, recent messages, recent content updates            |
| Projects   | Add / edit / delete, mark as featured, technologies, category, GitHub, live demo and thumbnail URLs, slug |
| Skills     | Add / edit / delete, category, optional proficiency (0–100), display order                                |
| Experience | Add / edit / delete position, organization, location, duration, description, technologies                 |
| Education  | Add / edit / delete degrees, courses, certificates and achievements                                       |
| Messages   | Inbox with filters and search; open, mark read/unread, mark resolved, reply by email, delete              |

Project thumbnails (images) and certificates (PDF or image) can be **uploaded from your computer**,
up to 5 MB, or set by pasting a link. Photos are resized to at most 1600 px and converted to WebP in
the browser before upload. Files are stored **in MongoDB (GridFS)**, so they move with your data
to Atlas and survive redeploys, and are served at `/api/uploads/…`. Files uploaded by earlier
versions to `server/uploads/` keep working; copy them into the database with
`npm run uploads:migrate`.

Deletions always ask for confirmation. A **Remove sample data** button appears while seeded sample
records are still published; it deletes only records with `isSample: true`.

## 6. Production build

```bash
npm run build          # outputs dist/
npm run preview        # serve the build locally (also proxies /api)
npm run server:start   # API without file watching
```

Production is configured by environment variables only — never by editing code. See
**[Deployment](#deployment)** for the step-by-step guide.

## Commands

| Command                     | What it does                                                           |
| --------------------------- | ---------------------------------------------------------------------- |
| `npm run dev`               | Frontend dev server (http://localhost:5173)                            |
| `npm run server`            | API dev server with auto-restart (http://localhost:5000)               |
| `npm run build` / `preview` | Production build to `dist/` / serve it locally with security headers   |
| `npm run server:start`      | API without file watching (what production runs)                       |
| `npm run lint` / `format`   | ESLint / Prettier                                                      |
| `npm run test:server`       | API test suite (needs MongoDB)                                         |
| `npm run admin:create`      | Create the admin account (or `-- --reset-password`)                    |
| `npm run seed`              | Optional clearly-labelled sample data (empty collections only)         |
| `npm run uploads:migrate`   | Copy legacy `server/uploads/` files into MongoDB (non-destructive)     |
| `npm run data:copy`         | Copy content + files to another database, e.g. Atlas (non-destructive) |
| `npm run hosting:config`    | Regenerate `vercel.json` / `netlify.toml` for your API address         |

## Deployment

Architecture (all free tiers are sufficient for a portfolio):

```
Browser ──► your-domain.com (Vercel or Netlify: static site)
              ├─ /api/*        ──proxy──► Render (Express API) ──► MongoDB Atlas
              └─ /sitemap.xml  ──proxy──► Render
```

The frontend host **proxies** `/api`, so the browser only ever talks to your domain. That keeps
the admin session cookie first-party (`SameSite=Strict`) and needs no cross-site CORS.

### Step 1 — Put the project on GitHub

```bash
git init && git add . && git commit -m "Portfolio"
# create an empty repository on github.com, then:
git remote add origin https://github.com/<you>/<repo>.git && git push -u origin main
```

`.gitignore` already excludes `.env` files, `node_modules`, `dist` and `server/uploads/`.

### Step 2 — MongoDB Atlas

1. Create a free **M0** cluster at <https://www.mongodb.com/atlas>.
2. _Database Access_ → add a user with **read and write** to one database (e.g. `developer_portfolio`)
   and a long generated password.
3. _Network Access_ → allow `0.0.0.0/0` (Render's free tier has no fixed IP; the strong password
   protects the database).
4. _Connect → Drivers_ → copy the `mongodb+srv://…` string and add the database name:
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/developer_portfolio?retryWrites=true&w=majority`
5. **Take your existing content with you** (optional, non-destructive — run on your computer):

   ```bash
   npm run uploads:migrate                       # make sure old disk uploads are in MongoDB
   # PowerShell:
   $env:SOURCE_MONGODB_URI="mongodb://127.0.0.1:27017/developer_portfolio"
   $env:TARGET_MONGODB_URI="mongodb+srv://…/developer_portfolio"
   npm run data:copy -- --include-admins        # drop --include-admins to create a new admin instead
   ```

### Step 3 — API on Render

1. <https://render.com> → **New → Blueprint** → pick your repository (uses `render.yaml`).
2. Enter the secret values when asked:
   - `MONGODB_URI` — the Atlas string from step 2
   - `CORS_ORIGIN` — `https://your-domain.com,https://<project>.vercel.app`
   - `SITE_URL` — `https://your-domain.com`
   - `JWT_SECRET` is generated automatically by Render.
3. Wait for the deploy, then open `https://<service>.onrender.com/api/health` — it must show
   `"database":"connected"`.
4. If you did not copy an admin account, create one **from your computer** against Atlas
   (the free Render plan has no shell). PowerShell:
   `$env:MONGODB_URI="mongodb+srv://…/developer_portfolio"; npm run admin:create`

> Free Render services sleep after inactivity; the first request afterwards takes ~30–60 s.

### Step 4 — Point the frontend at the API

```bash
API_ORIGIN=https://<service>.onrender.com npm run hosting:config     # PowerShell: $env:API_ORIGIN="…"; npm run hosting:config
git commit -am "Configure API address" && git push
```

### Step 5 — Frontend on Vercel (or Netlify)

- **Vercel:** _Add New → Project_ → import the repository → framework **Vite** (settings come from
  `vercel.json`). Environment variable: `VITE_SITE_URL=https://your-domain.com`. Deploy.
- **Netlify:** _Add new site → Import_ → settings come from `netlify.toml`. Environment variable:
  `VITE_SITE_URL=https://your-domain.com`. Deploy.

### Step 6 — Custom domain + HTTPS

Add your domain in the Vercel/Netlify dashboard and create the DNS records it shows. HTTPS
certificates are issued automatically. Afterwards make sure `CORS_ORIGIN`, `SITE_URL` (Render) and
`VITE_SITE_URL` (Vercel/Netlify, then redeploy) use the final domain.

### Step 7 — Verify

| Check            | How                                                                                   |
| ---------------- | ------------------------------------------------------------------------------------- |
| API connectivity | `https://your-domain.com/api/health` → `{"status":"ok","database":"connected"}`       |
| Content          | Home page shows your projects, skills, experience and certificates                    |
| Uploaded files   | Project thumbnails and certificate files open                                         |
| Contact form     | Send a message → "Message sent" → it appears in Admin → Messages                      |
| Admin            | `/admin/login` → sign in → dashboard → sign out                                       |
| SEO              | `/robots.txt`, `/sitemap.xml`, and a link preview of your domain on LinkedIn/WhatsApp |

### Production environment reference

`server/.env.example` documents every API variable. On Render the important ones are
`NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `CORS_ORIGIN`, `SITE_URL` and `TRUST_PROXY=2`
(client → Vercel/Netlify → Render: two proxies, so rate limits see the visitor's real IP).

## API reference

Base URL: `/api`. All responses are JSON.

```jsonc
// success
{ "success": true, "data": …, "meta": { "count": 3 } }   // meta on list endpoints
// error
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "…", "details": { "email": "…" } } }
```

| Method | Endpoint                 | Description                                                             | Success |
| ------ | ------------------------ | ----------------------------------------------------------------------- | ------- |
| GET    | `/api/health`            | API + database status                                                   | 200     |
| GET    | `/api/projects`          | All projects. Optional query: `category=<name>`, `featured=true\|false` | 200     |
| GET    | `/api/projects/featured` | Featured projects                                                       | 200     |
| GET    | `/api/projects/:id`      | One project by MongoDB id **or** slug                                   | 200     |
| GET    | `/api/skills`            | All skills (sorted by category, then `order`)                           | 200     |
| GET    | `/api/experience`        | Experience entries (sorted by `order`)                                  | 200     |
| GET    | `/api/education`         | Education, courses, certificates, achievements (sorted by `order`)      | 200     |
| POST   | `/api/contact`           | Store a contact message                                                 | 201     |

**POST `/api/contact`** body (JSON):

```json
{
  "name": "Ada",
  "email": "ada@example.com",
  "subject": "Hello",
  "message": "At least twenty characters…"
}
```

Rules (shared with the frontend in `shared/contactValidation.js`): name 2–100 characters,
a valid email of at most 254 characters, subject 3–150, message 20–5000.
The response is `201 { success: true, data: { id, createdAt } }` and is returned only after the
message is stored.

**Error codes**

| Status | Code                     | When                                                   |
| ------ | ------------------------ | ------------------------------------------------------ |
| 400    | `VALIDATION_ERROR`       | Invalid fields (see `details`)                         |
| 400    | `BAD_REQUEST`            | Malformed JSON, invalid or unknown query parameters    |
| 401    | `INVALID_CREDENTIALS`    | Admin sign-in failed (same message for any cause)      |
| 401    | `UNAUTHORIZED`           | Admin endpoint called without a valid session          |
| 403    | `FORBIDDEN`              | Write request from an origin not in `CORS_ORIGIN`      |
| 404    | `NOT_FOUND`              | Unknown route or project                               |
| 409    | `CONFLICT`               | Duplicate value, e.g. project slug or skill name       |
| 413    | `PAYLOAD_TOO_LARGE`      | Body over 10 KB                                        |
| 415    | `UNSUPPORTED_MEDIA_TYPE` | Write request that is not `application/json`           |
| 429    | `RATE_LIMITED`           | Rate limit exceeded (see `RateLimit-*` headers)        |
| 500    | `INTERNAL_ERROR`         | Unexpected error (details are logged server-side only) |
| 503    | `SERVICE_UNAVAILABLE`    | Database unavailable                                   |

### Admin API

All admin endpoints live under `/api/admin`. Except for login and logout, **every admin endpoint
requires a valid session** (an HttpOnly cookie set by login) and returns `401 UNAUTHORIZED`
otherwise; this check runs on the server for every request. Responses are sent with
`Cache-Control: no-store`.

| Method | Endpoint                    | Description                                                                             |
| ------ | --------------------------- | --------------------------------------------------------------------------------------- |
| POST   | `/api/admin/auth/login`     | `{ email, password }` → sets the session cookie, returns `{ admin, expiresAt }`         |
| POST   | `/api/admin/auth/logout`    | Revokes the current token and clears the cookie                                         |
| GET    | `/api/admin/auth/me`        | Current admin and session expiry                                                        |
| GET    | `/api/admin/stats`          | Counts, messages per day (14 days), inbox status, recent messages/activity              |
| POST   | `/api/admin/uploads`        | Upload an image (raw bytes, `Content-Type: image/jpeg                                   | png | webp | gif`) → `{ url }` |
| DELETE | `/api/admin/sample-data`    | Delete seeded sample records only (`isSample: true`)                                    |
| GET    | `/api/admin/{resource}`     | List (`resource` = `projects`, `skills`, `experience`, `education`)                     |
| POST   | `/api/admin/{resource}`     | Create (201). Unknown fields are rejected.                                              |
| GET    | `/api/admin/{resource}/:id` | One record                                                                              |
| PATCH  | `/api/admin/{resource}/:id` | Partial update (only the fields you send)                                               |
| DELETE | `/api/admin/{resource}/:id` | Delete                                                                                  |
| GET    | `/api/admin/messages`       | Inbox. Query: `status` (`new`/`read`/`resolved`), `q` (search), `page`, `limit` (≤ 100) |
| GET    | `/api/admin/messages/:id`   | One message                                                                             |
| PATCH  | `/api/admin/messages/:id`   | `{ status }` only; the message text can never be edited                                 |
| DELETE | `/api/admin/messages/:id`   | Delete a message                                                                        |

Field rules for each resource are defined once in `shared/contentSchemas.js` and shared by the API,
the database models and the dashboard forms.

**Data models** (all have `createdAt`; most also have `updatedAt`):

| Model          | Fields                                                                                                                                                                                                                           |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ContactMessage | `name`, `email`, `subject`, `message`, `status` (`new` = unread / `read` / `resolved`)                                                                                                                                           |
| Project        | `title`, `slug` (auto from title), `summary`, `description` (blank line = new paragraph), `thumbnail`, `technologies[]`, `category`, `githubUrl`, `liveDemoUrl`, `featured`, `features[]`, `challenges`, `role`, `year`, `order` |
| Skill          | `name`, `category` (`frontend`/`backend`/`databases`/`languages`/`tools`), `icon`, `proficiency` (optional 0–100), `order`                                                                                                       |
| Experience     | `position`, `organization`, `location`, `duration`, `description`, `technologies[]`, `order`                                                                                                                                     |
| Education      | `type` (`academic`/`course`/`certificate`/`achievement`), `institution`, `qualification`, `field`, `duration`, `description`, `credentialUrl`, `order`                                                                           |
| Admin          | `email` (unique), `name`, `passwordHash` (bcrypt, never returned), `passwordChangedAt`, `lastLoginAt`                                                                                                                            |
| ActivityLog    | `action` (`created`/`updated`/`deleted`/`status-changed`), `resource`, `resourceId`, `label`, `admin`. Entries expire after 180 days.                                                                                            |
| RevokedToken   | `jti`, `expiresAt`: signed-out session tokens; each entry is removed automatically once the token would have expired                                                                                                             |

## Security

- **Validation:** every contact field is type-checked, length-limited and validated against the same
  rules as the browser. Unknown fields are dropped.
- **Sanitisation:** control and invisible characters are stripped and whitespace is normalised.
  Text is stored as plain text and escaped by React when rendered.
- **NoSQL injection:** `$`/dotted keys are stripped from bodies, Mongoose `sanitizeFilter` and
  `strictQuery` are enabled, and query parameters are whitelisted.
- **Spam:** a contact-form rate limit, a general API rate limit and a hidden honeypot field.
- **Headers and CORS:** Helmet security headers, an explicit CORS allow-list, and write requests
  from other origins rejected with 403.
- **Limits:** 10 KB JSON bodies, JSON-only writes, and a 12 s client request timeout.
- **Errors:** generic messages for unexpected errors, with no stack traces in responses. Database
  credentials are never logged.
- **Secrets:** `.env` files are git-ignored; only `.env.example` templates are committed.
- **Frontend headers** (`tooling/securityHeaders.js` → `vercel.json` / `netlify.toml`): a strict
  Content-Security-Policy (no inline scripts, no third-party scripts or fonts), `X-Frame-Options:
DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` and HSTS.
- **Uploads:** admin-only; type checked from the file's bytes (JPEG/PNG/WebP/GIF/PDF, never SVG);
  size-limited; server-generated names; served with `nosniff` and a restrictive CSP.

### Admin security

- **No public registration.** The only way to create an admin is `npm run admin:create` on the server.
- **Passwords:** bcrypt hashes (cost 11, via `bcryptjs`), a minimum-strength policy, never logged or
  returned. Sign-in uses the same message and similar timing for unknown emails and wrong
  passwords, so it doesn't reveal which accounts exist.
- **Sessions:** signed JWTs (HS256, issuer and audience checked) in an `HttpOnly`, `SameSite=Strict`
  cookie, scoped to `/api/admin`, and `Secure` in production. JavaScript can't read the token.
- **Logout and password changes:** logout revokes the token on the server; resetting a password
  invalidates every older token.
- **Authorization on the server:** every admin endpoint verifies the session on each request. The
  dashboard's route guard is only a convenience.
- **Brute force:** failed sign-ins are rate-limited per IP (5 per 15 minutes by default).
- **Input:** admin payloads are validated against the shared content schemas. Unknown fields
  (e.g. `isSample`, `_id`) are rejected, URLs must be `http(s)://` or `/`, and duplicate slugs
  return 409.
- **Audit trail:** every create, update, delete and message-status change is recorded in
  `ActivityLog`.

## Testing

```bash
npm run lint           # ESLint: frontend, shared and server code
npm run build          # production build of the frontend
npm run test:server    # API test suite: 135 tests (needs a running MongoDB)
```

The suite also covers uploads stored in GridFS (including legacy files and ETag caching), the
`sitemap.xml` endpoint, and the `uploads:migrate` / `data:copy` scripts (idempotent, never
overwrite). Before release the site was additionally checked in a real browser (Microsoft Edge,
headless) — public site, admin dashboard, uploads, light mode, responsive layouts from 360 px to
1440 px — and measured with Lighthouse; see `docs/AUDIT.md`.

The API tests use Node's built-in test runner against a real MongoDB. Each test file creates a
temporary database named `developer_portfolio_test_<pid>_<timestamp>` and drops it afterwards;
no other database is touched. To use a different server, set
`MONGODB_TEST_URI=mongodb://host:port`.

They cover environment validation (including a missing `MONGODB_URI`), every endpoint, contact
storage and sanitisation, invalid submissions (missing fields, bad email, over-long fields,
non-string and operator payloads, honeypot, malformed JSON, wrong content type, oversized body,
foreign origin), rate limiting, and seed-script safety.

The admin tests cover sign-in (valid credentials, wrong password, unknown email, validation, rate
limiting, cookie flags), tampered, forged, expired and `alg: none` tokens, logout revocation,
sessions invalidated by a password reset, the absence of any registration route, `401` on every
admin endpoint without a session, CRUD for all four content types (including validation, unknown
fields, slug conflicts, and the public API reflecting changes), the message inbox (pagination,
safe search, status changes, deletion), dashboard statistics, and the `admin:create` script.
