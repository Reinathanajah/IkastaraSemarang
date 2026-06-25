# Ikastara Semarang Infographic

Static-first Next.js infographic website for Ikastara Semarang.

This project intentionally does not ship public APIs, admin APIs, authentication,
audit logging, Prisma, or database runtime code. The public experience is built
from local React components and local assets in `public/assets`.

## Stack

- Next.js App Router
- React
- Tailwind CSS
- Vitest

## Routes

- `/` - visual homepage with intro, people, event, and monthly cash infographic sections.
- `/tentang` - about, vision, mission, testimonial, and FAQ infographic sections.

## Security Posture

- No `/api/*` route handlers are part of this app.
- No `.env` file is required for normal development or production.
- No database connection is opened at request time.
- Security headers are configured for all routes in `next.config.ts`.
- Regression tests guard against accidentally reintroducing API or Prisma surfaces.

## Development

Install dependencies:

```bash
npm install
```

Run locally:

```bash
npm run dev
```

## Verification

```bash
npm test
npx tsc --noEmit
npm run build
npm audit --omit=dev
```
