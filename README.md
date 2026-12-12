# LedgerScrub

**Private bank & payment CSV cleaner for QuickBooks, Xero & Wave — 100% in your browser.**

LedgerScrub normalizes messy exports from Stripe, Wise, PayPal, Revolut, Mercury, Shopify, Square, and traditional banks directly inside browser memory with zero external API keys, zero server uploads, and zero backend dependencies.

## Features
- **Zero-Upload Privacy:** All CSV parsing, date/decimal normalization, deduplication, fee splitting, and export generation run locally in TypeScript.
- **Auto-Detection & Column Mapping:** Detects common fintech/bank CSV schemas automatically, with manual override controls.
- **Reconciliation & Audit:** Live inflows, outflows, fees extracted, duplicates caught, and per-row warnings without crashing on bad dates or numbers.
- **Free vs Pro (`DEMO_PRO_MODE` Ready):**
  - Free: Single CSV + QuickBooks 3-Col & Clean ISO exports up to 25 rows.
  - Pro ($19 One-Time Lifetime Pass — deferred billing): Unlimited rows, multi-file merge & cross-file deduplication, Xero Bank CSV, QuickBooks 4-Col, Wave CSV, processor fee-splitting, saved rule presets, and Audit JSON export.

## Local Development & Verification

```bash
# Install dependencies
npm install

# Start local development server
npm run dev

# Static checks & unit tests
npm run typecheck
npm run lint
npm run test

# Production build (also emits SEO static HTML, robots.txt, and sitemap.xml)
npm run build

# Preview production build
npm run preview -- --port 4173 --host 127.0.0.1

# Run Playwright E2E suite (Desktop 1440x900 + Mobile 390x844)
npm run test:e2e
```
