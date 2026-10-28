# Ikastara Semarang

Server-rendered infographic website for Ikastara Semarang, built with the Next.js
App Router, local visual assets, and a hidden admin dashboard for editable event
and cashflow data.

The public website remains infographic-only and does not expose `/api/*` routes.
The hidden `/zigizega` dashboard uses Next.js Server Actions plus Vercel Blob for
durable production persistence.

## What This Site Contains

- A visual homepage for Ikastara Semarang.
- A dedicated `Tentang Kami` page with about, vision, mission, testimonial, and FAQ sections.
- Local image-driven infographic sections for people, events, and monthly cash visuals.
- Client-side interactions for animations, carousels, modal previews, and simple UI state.
- Route-wide security headers configured in `next.config.ts`, with a per-request nonce CSP in `proxy.ts`.
- Hidden password-protected dashboard at `/zigizega`.
- Durable event, cashflow, activity, and upload storage through Vercel Blob.

## Routes

- `/` - homepage with intro animation, people collage, event visual section, and monthly cash infographic.
- `/tentang` - about page with animated hero, profile imagery, testimonials, FAQ, and marquee visuals.
- `/zigizega` - hidden admin dashboard for event cards and monthly cash entries.
- `/zigizega/activity` - hidden admin activity log.

There are no `/api/*` routes in this project.

## Tech Stack

- Next.js App Router
- React
- Tailwind CSS
- TypeScript
- Vitest
- Vercel Blob for production dashboard persistence

## Project Structure

```text
app/
  layout.tsx
  page.tsx
  tentang/
components/
  site/
public/
  assets/
data/
tests/
  infographic-posture.test.ts
next.config.ts
package.json
```

## Security Posture

This project is designed as a static public infographic site with one hidden
server-action dashboard:

- No backend API handlers.
- No database client or ORM.
- Public pages do not expose edit surfaces.
- The public homepage displays monthly cashflow transactions for transparency; admin activity records remain private.
- Admin access is protected by an HTTP-only cookie set after password verification.
- Dashboard mutations are server-side only.
- Production persistence uses Vercel Blob instead of serverless filesystem writes.
- External image loading is limited to Vercel Blob upload URLs.
- No `dangerouslySetInnerHTML`, dynamic HTML writes, or dynamic code execution in application code.
- Security headers are applied to application routes.
- Production scripts require a per-request CSP nonce; production CSP excludes `unsafe-inline` and `unsafe-eval` for scripts.
- Per-request CSP nonces require application pages to render dynamically instead of being served from the build-time HTML cache.
- Development CSP allows inline scripts and `unsafe-eval` for React/Next development tooling.
- Admin Server Actions verify the session before mutations. Login attempts are
  limited to five per source IP in a fifteen-minute window. Set
  `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` for a shared
  production limit across Vercel serverless instances; without them, the
  best-effort fallback is limited to each warm instance.

Regression tests guard against accidentally reintroducing API/database surfaces,
oversized assets, or broken dashboard posture.

## Getting Started

Install dependencies:

```bash
npm install
```

Run the local development server:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

For local dashboard testing, create `.env.local` from `.env.example` and set
`ADMIN_PASSWORD`. Connect both Blob stores to the Vercel project using OIDC,
then pull the Development environment into `.env.local` with the Vercel CLI:

```bash
npx vercel env pull .env.local --environment=development
```

The private store backs `data/*.json`; the public store backs uploaded images.
Without local Blob credentials, development falls back to `data/*.json` and
`public/uploads`. On Vercel, both stores must be connected before relying on
dashboard CRUD and image uploads.

## CI/CD

- Pull requests targeting `main` and pushes to `main` run `npm ci`, the
  dependency audit, TypeScript check (`npm run lint`), tests, and a production
  build in GitHub Actions. These checks do not receive application secrets.
- Vercel Git integration continues to create Preview deployments for pull
  requests. `vercel.json` disables only Git-triggered deployments from `main`;
  Production is released through the manual GitHub Actions workflow.
- To release, open **Actions → Deploy Production**, select `main`, confirm the
  Production deployment, and approve the `production` environment if a reviewer
  is configured. The workflow rechecks `main`, deploys with Vercel CLI, then
  smoke-checks `/` and `/zigizega`. Production runs are serialized.
- Configure a GitHub environment named `production`, restrict it to `main`, and
  add `VERCEL_TOKEN` as an environment secret. Add `VERCEL_ORG_ID` and
  `VERCEL_PROJECT_ID` as environment variables. Use a Vercel token scoped to
  the project's team. Retrieve the IDs locally with `npx vercel link` and read
  `.vercel/project.json`; do not commit that file. Keep app credentials (Blob,
  admin, pentest, and Upstash) in Vercel; the GitHub workflow does not copy
  them into GitHub.
- Protect `main` in GitHub settings: require the `CI / verify` check and disallow
  force pushes. Dependabot opens weekly update pull requests for npm packages
  and pinned GitHub Actions.

## Scripts

```bash
npm run dev
```

Starts the Next.js development server.

```bash
npm run build
```

Creates the production build.

```bash
npm start
```

Serves the production build after `npm run build`.

```bash
npm run lint
```

Runs strict TypeScript checking with `tsc --noEmit`.

```bash
npm test
```

Runs the Vitest regression suite.

```bash
npm audit
```

Checks dependency advisories.

## Verification

Before publishing changes, run:

```bash
npm run lint
npm test
npm run build
npm audit
```

Expected build shape:

- `/` is prerendered as static content.
- `/tentang` is prerendered as static content.
- `/api/*` paths return `404`.

## Deployment Notes

This app can be deployed as a normal Next.js application on Vercel. Public pages
can render without Blob, but production dashboard CRUD requires durable storage.

### Vercel

Recommended Vercel setup:

- Import repository: `Reinathanajah/IkastaraSemarang`
- Production branch: `main`
- Framework Preset: `Next.js`
- Root Directory: `.`
- Install Command: `npm ci`
- Build Command: `npm run build`
- Output Directory: leave empty/default
- Node.js Version: `24.x`
- Environment Variables:
  - `ADMIN_PASSWORD`
  - `BLOB_STORE_ID` (private dashboard data store)
  - `BLOB_PUBLIC_STORE_ID` (public image uploads store)
  - `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` (shared login rate limit)

Connect a **Private** Blob store to the project with the `BLOB` environment
prefix, then connect a separate **Public** Blob store with the `BLOB_PUBLIC`
prefix. Use OIDC for both connections and redeploy. The private store handles
dashboard JSON; the public store serves uploaded images. Local development can
use `npx vercel env pull .env.local --environment=development` to retrieve the
store IDs and short-lived OIDC credential. Keep read-write tokens as optional,
store-specific local fallbacks only.
The dashboard stores JSON at:

```text
ikastara/data/events.json
ikastara/data/cashflow.json
ikastara/data/activity.json
```

Uploaded carousel images are stored under:

```text
ikastara/uploads/
```

The repository includes `vercel.json` so the framework, install command, and
build command are explicit. `package.json` pins the deploy runtime to Node
`24.x`.

After deployment, verify:

```text
/                  -> 200
/tentang           -> 200
/zigizega          -> 200 login/dashboard
/api/public/events -> 404
/api/admin/events  -> 404
```

## Maintenance Rules

- Keep image assets under `public/assets`.
- Keep generated folders such as `.next`, `node_modules`, `coverage`, and local tool state ignored.
- Do not add backend API routes unless the product scope changes.
- Do not add database dependencies unless the product scope changes.
- Keep dashboard persistence inside `lib/durable-store.ts`, not inside UI components.
- If external links or media are added later, update the Content Security Policy in `next.config.ts`.
- If public data ever needs richer queries or multiple admins, migrate from Blob JSON to a proper database with audit controls.
