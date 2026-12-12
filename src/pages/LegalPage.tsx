import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';

interface LegalPageProps {
  kind: 'privacy' | 'terms';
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
                only to auto-save your active workbench state, custom categorization rules, and saved
                presets on your own device. Clearing browser data or clicking Reset deletes this
                state immediately.
              </p>
            </section>
            <section>
              <h2 className="text-base font-bold text-slate-900">3. Contact</h2>
              <p className="mt-1">
                For privacy questions or feedback, contact [CONTACT_EMAIL].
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
        title="Terms of Service | LedgerScrub"
        description="Terms of Service for using LedgerScrub free client-side CSV cleaning and accounting formatting tools."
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
              LedgerScrub provides free client-side CSV parsing, normalization, and formatting
              utilities for QuickBooks Online, Xero, Wave, and standard spreadsheets.
            </p>
          </section>
          <section>
            <h2 className="text-base font-bold text-slate-900">2. Not Financial or Tax Advice</h2>
            <p className="mt-1">
              LedgerScrub is a formatting utility, not a licensed CPA, tax advisor, or accounting
              firm. Always review reconciliation summaries and verify imported balances inside your
              accounting software prior to tax or financial filings.
            </p>
          </section>
          <section>
            <h2 className="text-base font-bold text-slate-900">3. Support &amp; Contact</h2>
            <p className="mt-1">
              LedgerScrub is provided &ldquo;as is&rdquo; without warranties of any kind. For
              questions or bug reports, contact [CONTACT_EMAIL].
            </p>
          </section>
        </div>
      </main>
    </>
  );
}
