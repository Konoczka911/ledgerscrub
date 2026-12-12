# Project TODO — LedgerScrub

## Phase 0: Autonomous Niche Selection
- [x] Evaluate 3 US/EU micro-SaaS candidates objectively
- [x] Select Winner #1 (`LedgerScrub`)
- [x] Author `/docs/NICHE_DECISION.md`
- [x] Author `/docs/SPEC.md`
- [x] Commit Phase 0

## Phase 1: Architecture & Initial Scaffold
- [x] Configure `package.json`, TypeScript strict configs, Vite, Vitest, Playwright, ESLint 9
- [x] Create `.gitignore`, `index.html`, `public/favicon.svg`, `scripts/generate-seo-assets.mjs`
- [x] Create `README.md` and `/docs/VERIFICATION_LOG.md`
- [x] Verify `npm run typecheck`, `npm run lint`, `npm run build`
- [x] Commit Phase 1

## Phase 2: Core Product Engine
- [x] Build `src/lib/entitlements.ts` and `src/lib/storage.ts`
- [x] Build CSV parser, date parser, amount parser, column detector, normalizer, exporters
- [x] Build realistic sample datasets (10 presets including multi-file merge) & default rules
- [x] Build interactive `<Workbench />` above the fold
- [x] Write Vitest unit tests covering all engine modules and entitlements
- [x] Verify 100% unit tests + typecheck + lint + build and commit Phase 2

## Phase 3: Conversion UI, Demo Pro Paywall & Programmatic SEO
- [x] Build Header, UpgradeModal (`Activate Demo Pro (Test Mode)`), PricingSection, FaqSection, Footer
- [x] Build HomePage & Legal pages (`/privacy`, `/terms`, `/refund-policy`)
- [x] Build 10 Programmatic SEO converter pages with unique metadata + JSON-LD (`SoftwareApplication` + `FAQPage`)
- [x] Upgrade `scripts/generate-seo-assets.mjs` to generate static HTML per route, `robots.txt`, and `sitemap.xml`
- [x] Verify build & commit Phase 3

## Phase 4: Ruthless QA & Live Browser Verification
- [x] Write Playwright E2E suite for Desktop (`1440x900`) and Mobile (`390x844`)
- [x] Run `typecheck`, `lint`, `test`, `build`, `test:e2e`
- [x] Run live browser subagent visual & functional QA on production preview
- [x] Record complete outputs in `/docs/VERIFICATION_LOG.md` and commit Phase 4

## Phase 5: Founder Handoff & Zero-Budget Growth Kit
- [x] Create `/growth/LAUNCH_KIT.md` (English)
- [x] Create `/docs/TEST_AND_NEXT_STEPS.md` (Russian)
- [x] Finalize docs & Definition of Done verification, commit Phase 5
