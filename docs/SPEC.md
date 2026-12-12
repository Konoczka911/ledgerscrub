# MVP Product Specification — LedgerScrub

## 1. Core Value Loop (1 Killer Workflow)
**Upload / Paste CSV (or 1-Click "Load Realistic Example") -> Auto-Detect Platform & Normalize Dates/Numbers/Signs -> Inspect Reconciliation KPIs & Warnings -> Download Accounting-Ready CSV.**

Zero sign-up required. Zero network calls for transaction data.

---

## 2. Strict Scope: Free vs Pro (`$19 One-Time`)

### Free Tier ($0 Forever)
- Single CSV file upload (drag & drop / file picker), raw CSV paste, or 1-click realistic example loader.
- Automatic delimiter detection (`,`, `;`, `\t`, `|`), BOM stripping, RFC 4180 quote handling.
- Smart source profile detection (`Stripe`, `Wise`, `PayPal`, `Revolut`, `Mercury`, `Shopify`, `Square`, `Chase`, `Generic`).
- Flexible date parsing (`ISO`, `US`, `EU`, named months, dataset-level ambiguity inference) & European/US currency/decimal parsing (`1.234,56 €`, `($450.00)`, `450.00-`).
- Bank description noise cleanup, sign inversion, duplicate detection & filtering, pending/failed status row skipping.
- Full interactive preview table, KPI reconciliation summary, row warnings/errors diagnostics, and manual column mapping override.
- **Exports included Free:** `QuickBooks Online (3-Column)` & `Clean ISO CSV`, capped at **`FREE_ROW_LIMIT = 25` transactions per export**.

### Pro Unlock #1 — Unlimited Rows & Multi-File Batch Deduplicator
- Export **unlimited rows** (lifts the 25-row cap).
- **Multi-file upload & merge** (e.g., overlapping monthly Chase/Wise/Stripe statements) with deterministic **cross-file deduplication**.

### Pro Unlock #2 — Full Accounting Suite, Fee-Split Engine & Preset Vault
- **Pro Export Formats:**
  - `Xero Bank Statement CSV`: `*Date,*Amount,Payee,Description,Reference,Check Number` (`DD/MM/YYYY`)
  - `QuickBooks Online (4-Column)`: `Date,Description,Credit,Debit` (`MM/DD/YYYY`)
  - `Wave Accounting CSV`: `Date,Description,Amount,Category` (`YYYY-MM-DD`)
- **Processor Fee-Split Engine:** Automatically splits non-zero `Fee` columns into paired negative expense transactions (`<Platform> Processing Fee — <Description>` categorized as `Merchant Processing Fees`) so Gross Revenue - Fees = Exact Net Deposit.
- **Auto-Categorization Rules & Saved Preset Vault:** Editable regex/keyword rules + named presets saved in `localStorage` with JSON export/import.
- **Reconciliation Audit Report (JSON):** Complete summary totals, currency breakdown, warnings, and normalized ledger JSON download.

### Deferred Billing / Demo Pro Mode
- Implemented via `src/lib/entitlements.ts`.
- `"Activate Demo Pro (Test Mode)"` toggle inside the Upgrade Modal (and reflected in the header badge) switches seamlessly between Free and Pro locally.
- Explicit `// ADAPTER HOOK: Lemon Squeezy / Paddle / Stripe` comments mark checkout URL and license verification integration points.

---

## 3. Exact Export Schemas

| Format ID | Tier | Exact Header Row | Date Format | Amount Rules |
| :--- | :--- | :--- | :--- | :--- |
| `quickbooks-3col` | Free (<=25) | `Date,Description,Amount` | `MM/DD/YYYY` | Signed decimal `1234.56` / `-45.00` |
| `clean-iso` | Free (<=25) | `Date,Payee,Description,Category,Reference,Currency,Amount` | `YYYY-MM-DD` | Signed decimal |
| `quickbooks-4col` | Pro | `Date,Description,Credit,Debit` | `MM/DD/YYYY` | Positive `Credit` for inflows, positive `Debit` for outflows |
| `xero-bank` | Pro | `*Date,*Amount,Payee,Description,Reference,Check Number` | `DD/MM/YYYY` | Signed decimal; `*Date` & `*Amount` required by Xero |
| `wave` | Pro | `Date,Description,Amount,Category` | `YYYY-MM-DD` | Signed decimal + Category |

---

## 4. Programmatic SEO Routes (10 Converters + 3 Legal + Home)
1. `/converters/stripe-to-quickbooks`
2. `/converters/wise-to-xero`
3. `/converters/paypal-to-quickbooks`
4. `/converters/revolut-to-quickbooks`
5. `/converters/mercury-to-xero`
6. `/converters/shopify-payouts-to-xero`
7. `/converters/square-to-quickbooks`
8. `/converters/chase-bank-to-xero`
9. `/converters/european-csv-decimal-converter`
10. `/converters/merge-bank-csv-statements`
11. Legal pages: `/privacy`, `/terms`, `/refund-policy`

---

## 5. Edge Cases & Safety Guarantees
- Malformed date or amount rows never crash the parser; they emit clear per-row warnings (`RowIssue`) and are inspectable under the `Warnings` filter tab.
- Formula-injection protection prefixes text cells starting with `=`, `+`, `-`, `@`, `\t`, `\r` when quoting non-numeric strings, without altering valid negative numeric fields.
- Zero IEEE-754 `-0.00` or floating-point rounding drift (all math converted through integer cents).
- Safe `localStorage` reads/writes wrapped in `try/catch` with undo & reset actions.

## 6. Non-Goals for MVP
- No live bank OAuth/Plaid connectors, no user database/accounts, no server-side storage, no live payment webhooks yet.
