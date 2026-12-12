# Project State — LedgerScrub

**Current Phase:** Phase 4 Complete -> Starting Phase 5 (Founder Handoff & Growth Kit)
**Product:** LedgerScrub (`https://ledgerscrub.app` placeholder canonical base)
**Tagline:** Private bank & payment CSV cleaner for QuickBooks, Xero & Wave — 100% in your browser.
**Repository:** `/home/kono/Desktop/Everything` (branch `main`)

## Tech Stack
- Vite + React 19 + TypeScript (strict)
- Tailwind CSS v4 (`@tailwindcss/vite`)
- `react-router-dom` + `lucide-react`
- `vitest` (unit tests) + `@playwright/test` (E2E desktop + mobile)
- ESLint 9 flat config

## Architecture Decisions
1. **100% Client-Side / Zero-Backend:** All CSV parsing, column detection, normalization, deduplication, fee splitting, and export generation run strictly inside the user's browser. Zero external API keys, zero server uploads, $0 static hosting (Cloudflare Pages / Vercel).
2. **Decoupled Entitlements (`src/lib/entitlements.ts`):** Clean Free vs Pro ($19 One-Time Lifetime Pass) feature gate with `FREE_ROW_LIMIT = 25` and an interactive `DEMO_PRO_MODE` toggle for immediate local QA. Explicit `// ADAPTER HOOK: Lemon Squeezy / Paddle / Stripe` comments mark checkout & license verification points.
3. **Single Source of Truth for SEO:** `src/data/seoManifest.json` feeds both React converter routes (`/converters/:slug`) and `scripts/generate-seo-assets.mjs` (static per-route HTML metadata + JSON-LD + `sitemap.xml` + `robots.txt`).

## Pivot Log
- None yet.

## Verification Summary
- `npm run typecheck`: 0 errors
- `npm run lint`: 0 errors
- `npm run test` (Vitest): 6 files, 28/28 tests passing
- `npm run build`: clean production build + 14 static SEO routes & sitemap
- `npm run test:e2e` (Playwright Desktop + Mobile): 6/6 passing, 0 console/network errors
- Live browser visual QA: verified Desktop 1440x900 and Mobile 390x844 with 0 issues
