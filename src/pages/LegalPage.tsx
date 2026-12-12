import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';

interface LegalPageProps {
  kind: 'privacy' | 'terms' | 'refund-policy';
}

export function LegalPage({ kind }: LegalPageProps) {
  if (kind === 'privacy') {
    return (
      <>
        <SeoHead
          title="Privacy Policy | LedgerScrub"
          description="LedgerScrub processes all bank, Stripe, Wise, PayPal, and accounting CSV files 100% locally in your browser with zero server uploads."
          path="/privacy"
          includeSoftwareSchema={false}
        />
        <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Workbench
          </Link>

          <h1 className="mt-4 text-3xl font-bold text-slate-900">Privacy Policy</h1>
          <p className="mt-2 text-sm text-slate-500">
            Operator: [YOUR_BRAND] · Contact: [CONTACT_EMAIL]
          </p>

          <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
            <ShieldCheck className="mr-1.5 inline h-4 w-4" />
            <strong>Zero-Upload Guarantee:</strong> All CSV parsing, normalization, deduplication,
            and accounting export generation execute 100% locally inside your web browser. Your
            financial files are never transmitted to our servers.
          </div>

          <div className="mt-6 space-y-5 text-sm leading-relaxed text-slate-700">
            <section>
              <h2 className="text-base font-bold text-slate-900">1. Data We Do Not Collect</h2>
              <p className="mt-1">
                We do not receive, inspect, log, or store any bank statements, Stripe exports, Wise
                ledgers, customer email addresses, or financial numbers you process in LedgerScrub.
              </p>
            </section>
            <section>
              <h2 className="text-base font-bold text-slate-900">2. Local Browser Storage</h2>
              <p className="mt-1">
                LedgerScrub uses your browser&apos;s <code className="font-mono">localStorage</code>{' '}
                only to auto-save your active workbench state, custom categorization rules, saved
                presets, and local Pro entitlement flag on your own device. Clearing browser data or
                clicking Reset deletes this state immediately.
              </p>
            </section>
            <section>
              <h2 className="text-base font-bold text-slate-900">3. Payments &amp; Contact</h2>
              <p className="mt-1">
                When paid checkout is enabled via our Merchant of Record ([YOUR_BRAND] via Lemon
                Squeezy / Paddle / Stripe), billing details are handled strictly by the payment
                processor. For privacy requests, email [CONTACT_EMAIL].
              </p>
            </section>
          </div>
        </main>
      </>
    );
  }

  if (kind === 'terms') {
    return (
      <>
        <SeoHead
          title="Terms of Service | LedgerScrub"
          description="Terms of Service for using LedgerScrub client-side CSV cleaning and accounting formatting tools."
          path="/terms"
          includeSoftwareSchema={false}
        />
        <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Workbench
          </Link>

          <h1 className="mt-4 text-3xl font-bold text-slate-900">Terms of Service</h1>
          <p className="mt-2 text-sm text-slate-500">
            Operator: [YOUR_BRAND] · Contact: [CONTACT_EMAIL]
          </p>

          <div className="mt-6 space-y-5 text-sm leading-relaxed text-slate-700">
            <section>
              <h2 className="text-base font-bold text-slate-900">1. Utility Scope</h2>
              <p className="mt-1">
                LedgerScrub provides client-side CSV parsing, normalization, and formatting utilities
                for QuickBooks Online, Xero, Wave, and standard spreadsheets.
              </p>
            </section>
            <section>
              <h2 className="text-base font-bold text-slate-900">
                2. Not Financial or Tax Advice
              </h2>
              <p className="mt-1">
                LedgerScrub is a formatting utility, not a licensed CPA, tax advisor, or accounting
                firm. Always review reconciliation summaries and verify imported balances inside your
                accounting software prior to tax or financial filings.
              </p>
            </section>
            <section>
              <h2 className="text-base font-bold text-slate-900">3. Pro Lifetime License</h2>
              <p className="mt-1">
                A LedgerScrub Pro pass grants a non-transferable license for unlimited browser-side
                exports and batch processing features for personal or single-practice bookkeeping
                use. Support questions may be sent to [CONTACT_EMAIL].
              </p>
            </section>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <SeoHead
        title="14-Day Refund Policy | LedgerScrub"
        description="Simple 14-day no-questions-asked refund policy for LedgerScrub Pro one-time lifetime passes."
        path="/refund-policy"
        includeSoftwareSchema={false}
      />
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Workbench
        </Link>

        <h1 className="mt-4 text-3xl font-bold text-slate-900">14-Day Refund Policy</h1>
        <p className="mt-2 text-sm text-slate-500">
          Operator: [YOUR_BRAND] · Contact: [CONTACT_EMAIL]
        </p>

        <div className="mt-6 space-y-5 text-sm leading-relaxed text-slate-700">
          <section>
            <h2 className="text-base font-bold text-slate-900">No-Questions-Asked Guarantee</h2>
            <p className="mt-1">
              If LedgerScrub Pro does not cleanly convert your bank or payment processor CSVs as
              expected, request a full refund within 14 days of purchase.
            </p>
          </section>
          <section>
            <h2 className="text-base font-bold text-slate-900">How to Request a Refund</h2>
            <p className="mt-1">
              Reply to your order receipt or email [CONTACT_EMAIL] with your purchase email or
              order ID. Refunds are processed back to your original payment method within 3–5
              business days.
            </p>
          </section>
        </div>
      </main>
    </>
  );
}
