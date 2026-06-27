# Ikastara Semarang

Static-first infographic website for Ikastara Semarang, built with the Next.js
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
- Route-wide security headers configured in `next.config.ts`.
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
- Admin access is protected by an HTTP-only cookie set after password verification.
- Dashboard mutations are server-side only.
- Production persistence uses Vercel Blob instead of serverless filesystem writes.
- External image loading is limited to Vercel Blob upload URLs.
- No `dangerouslySetInnerHTML`, dynamic HTML writes, or dynamic code execution in application code.
- Security headers are applied to every route.
- Production CSP excludes `unsafe-eval`.
- Development CSP allows `unsafe-eval` only because React/Next development tooling requires it for debugging.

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

For local dashboard testing, create `.env` from `.env.example`:

```bash
ADMIN_PASSWORD=your-local-password
BLOB_READ_WRITE_TOKEN=optional-for-local-blob-testing
```

Without `BLOB_READ_WRITE_TOKEN`, local development falls back to `data/*.json`
and `public/uploads`. On Vercel, add Blob before relying on dashboard CRUD.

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
  - `BLOB_READ_WRITE_TOKEN`

Create a Vercel Blob store from the project dashboard, connect it to this
project, then redeploy so `BLOB_READ_WRITE_TOKEN` is available to the runtime.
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
