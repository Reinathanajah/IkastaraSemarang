<div align="center">
  <img src="public/assets/images/local/loading.webp" width="280" height="216" alt="Ikastara Semarang Logo" />

  # Ikastara Semarang

  Pengurus Daerah Ikastara Semarang, Jawa Tengah
</div>

> "My beloved alumni, this is the very first gift for you, Taruna Nusantara."

Ikastara Semarang is the official digital communication and financial transparency platform for the regional alumni association of SMA Taruna Nusantara in Semarang, Central Java. Developed as a dedicated community portal, the application provides alumni with verified financial accounting, documentation of regional initiatives, organizational directory listings, and event records.

Built with an infographic-first architecture, the platform avoids arbitrary client-exposed database APIs. Instead, it relies on server-rendered Next.js components backed by durable Vercel Blob persistence. This ensures that alumni can review regional activities and financial disbursements with absolute transparency, high security, and minimal latency.

## Interactive System Walkthroughs

### Desktop Landing Experience

Demonstration of the entry preloader, historical overview, organizational hierarchy, recent initiatives, and public financial transparency records across the primary interface.

<div align="center">
  <a href="docs/assets/demos/ikastara-landing.mp4">
    <img src="docs/assets/demos/ikastara-landing.gif" width="100%" alt="Desktop Landing Experience Walkthrough" />
  </a>
  <p><em>Desktop landing experience walkthrough &mdash; <a href="docs/assets/demos/ikastara-landing.mp4">▶ Watch Full Quality MP4</a></em></p>
</div>

### About Us and Community FAQ

Demonstration of the dedicated Tentang Kami page, showcasing the regional vision, mission statements, alumni reflections, and interactive FAQ accordions.

<div align="center">
  <a href="docs/assets/demos/ikastara-about.mp4">
    <img src="docs/assets/demos/ikastara-about.gif" width="100%" alt="Tentang Kami Page and Community Accordions Walkthrough" />
  </a>
  <p><em>Tentang Kami page and community accordions walkthrough &mdash; <a href="docs/assets/demos/ikastara-about.mp4">▶ Watch Full Quality MP4</a></em></p>
</div>

### Mobile Viewport Architecture

Demonstration of the responsive mobile interface, vertical infographic transformations, and touch-optimized layout elements.

<div align="center">
  <a href="docs/assets/demos/ikastara-mobile.mp4">
    <img src="docs/assets/demos/ikastara-mobile.gif" width="60%" alt="Mobile Responsive Layout Walkthrough" />
  </a>
  <p><em>Mobile responsive layout walkthrough &mdash; <a href="docs/assets/demos/ikastara-mobile.mp4">▶ Watch Full Quality MP4</a></em></p>
</div>

## Technical Stack

The platform is designed around strict security isolation, predictable rendering budgets, and complete server-rendered delivery.

### Frontend Layer

- Framework: Next.js 16 with App Router, TypeScript, and React 19 Server Components
- Styling: Tailwind CSS with custom responsive layout scales and typography utilities
- Motion and Transitions: Framer Motion for scroll-driven animations and introductory preloader sequences
- Icons and Visual Assets: Lucide React iconography and pre-optimized local WebP image assets

### Infrastructure and Security Layer

- Administrative Persistence: Next.js Server Actions backed by durable Vercel Blob storage
- Nonce-Based Security: Per-request nonce Content Security Policy (CSP) generated and enforced via middleware in proxy.ts
- Cross-Origin Isolation: Cross-Origin-Opener-Policy and Cross-Origin-Resource-Policy headers active across all routes
- Administrative Portal: Dedicated password-protected management route at /zigizega for authorized updates

## Platform Capabilities

### Public Infographic Architecture and Financial Transparency

Rather than operating as a conventional application with exposed database queries, Ikastara Semarang functions as an infographic publication portal. Financial records, monthly cash movements, and event recaps are compiled and served directly from verified server state. Alumni can inspect detailed expense receipts, funding allocations, and operational balances without requiring account creation.

### Comprehensive Organizational Documentation

The platform hosts complete organizational profiles detailing current leadership boards, departmental responsibilities, and alumni achievements. The dedicated Tentang Kami section features personal testimonials from Taruna Nusantara alumni across multiple graduating cohorts, establishing a permanent record of community contributions.

### Authenticated Administrative Dashboard

Administrative tasks are managed through a concealed management portal located at /zigizega. Authorized committee members can update financial spreadsheets, append event galleries, and publish announcements. Changes are written directly to Vercel Blob, ensuring that content modifications persist immediately without requiring manual application redeployments.

### Rigorous Security and Accessibility Engineering

The codebase enforces strict compliance with modern web safety standards. Inline scripts and styles are protected by cryptographic nonces, preventing unauthorized code execution. Touch targets across interactive controls satisfy WCAG 2.2 Success Criterion 2.5.8, guaranteeing accessibility on touchscreens.

## Mobile Layout Adaptations

The mobile layout adapts complex infographics into clean handheld interfaces:

Detailed financial tables automatically refactor into compact vertical ledger cards, allowing alumni to review cash inflows and expenditures without horizontal scrolling.

All interactive elements, including FAQ accordion triggers and form buttons, feature touch surfaces of at least 44 by 44 pixels.

Images utilize responsive srcset definitions with explicit width and height attributes, preventing layout shifts (CLS: 0.000) during mobile browsing.

## Local Development Setup

### System Prerequisites

- Node.js version 20.x or higher
- Git version control

### Repository Installation

Clone the repository to your local development environment:

```bash
git clone https://github.com/Reinathanajah/IkastaraSemarang.git
cd IkastaraSemarang
```

### Dependency Installation

Install the required project dependencies:

```bash
npm install
```

### Environment Configuration

Create a local environment file named .env.local in the root directory:

```bash
ADMIN_PASSWORD=your_secure_password
BLOB_READ_WRITE_TOKEN=your_vercel_blob_token
```

### Development Server Launch

Start the local development server:

```bash
npm run dev
```

The application will be accessible at http://localhost:3000.

### Running Test Suites

Execute the comprehensive automated test suite:

```bash
npm test
```

## Lighthouse Audit Results

Performance and compliance audits executed on Google Chrome Lighthouse across mobile and desktop profiles:

| Metric Category | Desktop Score | Mobile Score | Audit Status |
| :--- | :--- | :--- | :--- |
| Performance | 98 / 100 | 92 / 100 | Passed |
| Accessibility | 100 / 100 | 100 / 100 | Perfect |
| Best Practices | 100 / 100 | 100 / 100 | Perfect |
| SEO | 100 / 100 | 100 / 100 | Perfect |
