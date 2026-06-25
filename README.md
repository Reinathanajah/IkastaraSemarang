# Ikastara Semarang

Static-first infographic website for Ikastara Semarang, built with the Next.js
App Router and local visual assets.

The project is intentionally a frontend-only public website. It does not ship
public APIs, admin APIs, authentication, audit logging, Prisma, database access,
or runtime secret requirements.

## What This Site Contains

- A visual homepage for Ikastara Semarang.
- A dedicated `Tentang Kami` page with about, vision, mission, testimonial, and FAQ sections.
- Local image-driven infographic sections for people, events, and monthly cash visuals.
- Client-side interactions for animations, carousels, modal previews, and simple UI state.
- Route-wide security headers configured in `next.config.ts`.

## Routes

- `/` - homepage with intro animation, people collage, event visual section, and monthly cash infographic.
- `/tentang` - about page with animated hero, profile imagery, testimonials, FAQ, and marquee visuals.

There are no `/api/*` routes in this project.

## Tech Stack

- Next.js App Router
- React
- Tailwind CSS
- TypeScript
- Vitest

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
tests/
  infographic-posture.test.ts
next.config.ts
package.json
```

## Security Posture

This project is designed as a static public infographic site:

- No backend API handlers.
- No database client or ORM.
- No `.env` file required for development or production.
- No server-side user input processing.
- No external image or script sources.
- No `dangerouslySetInnerHTML`, dynamic HTML writes, or dynamic code execution in application code.
- Security headers are applied to every route.
- Production CSP excludes `unsafe-eval`.
- Development CSP allows `unsafe-eval` only because React/Next development tooling requires it for debugging.

Regression tests guard against accidentally reintroducing API, database, or dynamic homepage behavior.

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

This app can be deployed as a normal Next.js application on platforms such as
Vercel or any Node-compatible host.

No runtime environment variables are required. If a deployment platform offers
environment variables by default, this project does not need them for normal
operation.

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
- Environment Variables: none

The repository includes `vercel.json` so the framework, install command, and
build command are explicit. `package.json` pins the deploy runtime to Node
`24.x`.

After deployment, verify:

```text
/                  -> 200
/tentang           -> 200
/api/public/events -> 404
/api/admin/events  -> 404
```

## Maintenance Rules

- Keep image assets under `public/assets`.
- Keep generated folders such as `.next`, `node_modules`, `coverage`, and local tool state ignored.
- Do not add backend API routes unless the product scope changes.
- Do not add database dependencies unless the product scope changes.
- If external links or media are added later, update the Content Security Policy in `next.config.ts`.
- If public data ever becomes dynamic, add explicit validation, caching, and abuse controls first.
