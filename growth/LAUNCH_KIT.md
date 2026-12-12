# LedgerScrub — Zero-Budget Growth & Launch Kit

## 1. 14-Day Zero-Budget Launch Checklist

### Days 1–3: Pre-Launch Polish & $0 Hosting
- [ ] Replace `[YOUR_BRAND]` and `[CONTACT_EMAIL]` in `src/pages/LegalPage.tsx`.
- [ ] Connect custom domain (or `.pages.dev` / `.vercel.app` subdomain) and update `siteUrl` in `src/data/seoManifest.json`.
- [ ] Deploy static `dist/` output to **Cloudflare Pages** or **Vercel** ($0 free tier; build command `npm run build`, output directory `dist`).
- [ ] Verify all 14 routes (`/`, 10 `/converters/*`, `/privacy`, `/terms`, `/refund-policy`), `robots.txt`, and `sitemap.xml` return HTTP `200` on production URL.
- [ ] Submit `sitemap.xml` inside Google Search Console and Bing Webmaster Tools.

### Days 4–7: Community Seeding & Early Adopter Feedback
- [ ] Connect Lemon Squeezy or Paddle checkout link in `src/lib/entitlements.ts` (`getCheckoutUrl`).
- [ ] Publish value-first walkthrough posts on `r/Bookkeeping`, `r/smallbusiness`, and `r/stripe` (templates below).
- [ ] Send 15–20 personalized DMs/emails per day to freelance QuickBooks/Xero bookkeepers offering free lifetime access in exchange for 2 minutes of workflow feedback.
- [ ] Collect 3 real edge-case CSV complaints and add them as regression unit tests.

### Days 8–14: Launch Amplification & SEO Indexing
- [ ] Launch on **Product Hunt** (Tuesday–Thursday 12:01 AM PT).
- [ ] Post "Show HN" / IndieHackers build-in-public story focusing on the 100% browser-side zero-upload architecture.
- [ ] Share short 30-second screen recordings showing European `1.234,56 €` -> Xero `*Date/*Amount` conversion on X / LinkedIn.
- [ ] Monitor Search Console impressions across the 10 `/converters/*` long-tail pages and expand top-performing templates.

---

## 2. Three Value-First Reddit / Community Posts

### Post 1 — `r/Bookkeeping`
**Title:** Built a zero-upload browser tool to fix broken Stripe, Wise & European CSVs before QuickBooks/Xero import (looking for bookkeeper feedback)

**Body:**
> Every month I kept seeing clients send semicolon-delimited Wise/Revolut exports, `1.234,56 €` comma decimals, or raw Stripe exports where QuickBooks/Xero chokes on the headers or lumps gross sales + Stripe fees together.
>
> Instead of uploading sensitive client bank statements to random online converters (or paying $30–$50/mo per client entity for sync apps when you only need a historical catch-up), I built **LedgerScrub** — a 100% client-side CSV cleaner that runs strictly in browser memory.
>
> What it handles out of the box:
> - Auto-detects Stripe, Wise, PayPal, Revolut, Mercury, Shopify, Square, Chase & generic bank CSVs
> - Converts EU comma decimals, accounting parentheses `($450.00)`, and `DD.MM.YYYY` / `MM/DD/YYYY` dates
> - Outputs exact Xero Bank CSV (`*Date,*Amount,Payee,Description,Reference,Check Number`), QuickBooks 3-Col / 4-Col (Credit/Debit), and Wave CSV
> - Splits processor fees into paired expense rows so Gross - Fee = Net reconciles cleanly
> - Merges overlapping monthly exports and strips cross-file duplicates
>
> You can test it immediately with your own file or the 1-click realistic datasets (no signup wall). Would love brutal feedback from working bookkeepers on any weird bank CSV headers I should add next.

### Post 2 — `r/smallbusiness`
**Title:** How to stop QuickBooks & Xero from rejecting European / Stripe / PayPal CSV imports without paying monthly SaaS fees

**Body:**
> Quick tip if you're doing quarterly catch-up bookkeeping and QuickBooks/Xero keeps throwing cryptic CSV import errors:
>
> 90% of import failures come from four things:
> 1. **Semicolon delimiters & comma decimals** (common in EU banks, Wise, and Revolut exports like `1.234,56 €`).
> 2. **Missing `*Date` / `*Amount` headers** required by Xero's bank statement importer.
> 3. **Pending holds & duplicate overlap rows** when exporting adjacent months.
> 4. **Wrapped negative signs** like `($450.00)` or `450.00-` instead of `-450.00`.
>
> You can fix these manually in Excel/LibreOffice, or if you want a 10-second workflow that never uploads your bank file to any server, I built a free-to-try browser utility called **LedgerScrub** (`100%` local JS/TypeScript — inspect your Network tab, zero file data leaves your browser). Happy to add presets for any specific bank format you struggle with.

### Post 3 — `r/stripe` / `r/shopify`
**Title:** Separating Stripe / Shopify processing fees from gross payouts for clean bookkeeping — without a $39/mo sync connector

**Body:**
> If you're reconciling Stripe or Shopify payouts in QuickBooks Online, Xero, or Wave and don't want another monthly SaaS subscription just to log historical transactions:
>
> Exporting your Balance Transactions / Payouts CSV includes both `Amount` (gross) and `Fee`. If you only import net deposits, your revenue is understated and merchant fees disappear.
>
> I built **LedgerScrub** to run locally in your browser: drop your Stripe or Shopify CSV, toggle **Split Processor Fees**, and it automatically creates paired negative `Merchant Processing Fees` lines alongside each charge while preserving exact `Gross - Fee = Net` math. Zero OAuth tokens, zero server uploads, and there's a 1-click example dataset so you can verify the exact CSV output before touching your real ledger.

---

## 3. Product Hunt Launch Kit

- **Product Name:** LedgerScrub
- **Tagline (59 chars):** Clean bank & Stripe CSVs for QuickBooks & Xero locally
- **Short Description:**
  Convert messy Stripe, Wise, PayPal, Revolut, Mercury, Shopify, and European bank CSVs into clean, import-ready QuickBooks, Xero, and Wave spreadsheets — 100% locally in your browser with zero server uploads. Includes automatic fee splitting, duplicate removal, and reconciliation totals.
- **Topics:** Fintech, Productivity, Accounting, SaaS, Developer Tools
- **Gallery Shot Plan (4 Slides):**
  1. **Hero & Instant Workbench:** Clean above-the-fold CSV cleaner showing auto-detected Stripe schema and KPI strip (`Gross Inflows`, `Fees Detected`, `Duplicates Caught`, `Net Cash Flow`).
  2. **European & Messy Format Fix:** Before/after showing `1.234,56 €` + `15.11.2026` semicolon CSV transformed into Xero `*Date,*Amount` format.
  3. **Processor Fee-Split Engine:** Paired `Merchant Processing Fees` expense rows generated automatically from Stripe/PayPal fees.
  4. **Zero-Upload Privacy Proof:** Chrome DevTools Network tab showing `0` file uploads + $19 one-time lifetime pass vs $30/mo sync tools.

- **Maker First Comment:**
  > Hey Product Hunt!
  >
  > Bookkeepers and founders shouldn't have to upload sensitive bank statements to random servers — or pay $30–$50/month forever — just to get a clean CSV into QuickBooks, Xero, or Wave.
  >
  > **LedgerScrub** runs 100% locally inside your browser:
  > - Auto-detects Stripe, Wise, PayPal, Revolut, Mercury, Shopify, Square & Chase exports
  > - Fixes EU semicolons, `1.234,56 €` comma decimals, `(450.00)` parentheses, and mixed date formats
  > - Splits processor fees into separate expense rows and catches cross-file duplicates
  > - Exports exact QuickBooks 3-Col/4-Col, Xero Bank CSV (`*Date, *Amount`), Wave, and Audit JSON
  >
  > No signup wall — click **"Load Realistic Example"** on the homepage to test it in 3 seconds. Would love your feedback!

---

## 4. Three Cold DM Templates

### Template 1 — Freelance QuickBooks / Xero Bookkeepers
> Hi [Name] — saw you manage QuickBooks/Xero cleanups for e-commerce & agency clients. Quick question: how much time do you lose fixing messy Wise, Stripe, or European bank CSVs when clients send raw exports? I built a zero-upload browser tool (LedgerScrub) that splits processor fees, fixes EU comma decimals, and outputs exact Xero `*Date/*Amount` and QuickBooks CSVs in 10 seconds locally. Happy to send you a free lifetime pass in exchange for 2 minutes of feedback on your nastiest client CSV!

### Template 2 — Boutique Accounting Firm Owners
> Hey [Name], love the content you share on monthly close workflows. Instead of paying per-entity monthly fees for historical catch-up syncs, we built LedgerScrub — a $19 one-time, 100% browser-side CSV normalizer for Stripe, PayPal, Mercury, Wise & bank statements (zero client data ever hits a server). Can I share a link so your team can test it on a sample file?

### Template 3 — Shopify / SaaS Founders Doing Quarterly Tax Prep
> Hey [Name] — if you're prepping books for tax/VAT season and exporting historical Stripe, PayPal, or Shopify payouts into Xero/Wave/QuickBooks, I built a small browser-only utility called LedgerScrub that splits merchant fees and strips duplicate rows locally without connecting bank OAuth or paying a monthly sync tool. You can test it in 1 click with zero signup — let me know if any export column behaves weirdly for you!
