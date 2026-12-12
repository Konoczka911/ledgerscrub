import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, FileSpreadsheet, Lock, ShieldCheck, Zap } from 'lucide-react';
import { ComparisonSection } from '../components/ComparisonSection';
import { FaqSection } from '../components/FaqSection';
import { PricingSection } from '../components/PricingSection';
import { SeoHead } from '../components/SeoHead';
import { Workbench } from '../components/Workbench';
import { CONVERTERS } from '../data/converters';
import type { EntitlementState } from '../lib/entitlements';

interface HomePageProps {
  entitlement: EntitlementState;
  onOpenUpgrade: (reason?: string) => void;
}

const HOME_FAQS = [
  {
    q: 'Are my bank statements or Stripe exports uploaded to a server?',
    a: 'No. LedgerScrub runs 100% locally in your browser using client-side TypeScript. Your CSV files never leave your computer, and zero API keys or accounts are needed.',
  },
  {
    q: 'Which CSV formats and delimiters are supported?',
    a: 'Comma (,), semicolon (;), tab, and pipe (|) exports are detected automatically with UTF-8 BOM stripping and full RFC 4180 quote support. EU comma decimals (1.234,56 €) and accounting parentheses (($450.00)) convert cleanly.',
  },
  {
    q: 'How does processor fee splitting work?',
    a: 'When your Stripe, PayPal, Shopify, or Square CSV includes a Fee column, enabling Split Processor Fees (Pro) generates a paired negative expense transaction for each non-zero fee so gross income minus fees equals your exact net payout.',
  },
  {
    q: 'Why charge $19 one-time instead of a monthly subscription?',
    a: 'Because everything runs locally in your browser without server storage or expensive bank APIs, we pass those zero hosting costs to you as a simple one-time pass.',
  },
];

export function HomePage({ entitlement, onOpenUpgrade }: HomePageProps) {
  return (
    <>
      <SeoHead
        title="LedgerScrub — Private Bank & Payment CSV Cleaner for QuickBooks, Xero & Wave"
        description="Clean, normalize, deduplicate, and split processor fees from Stripe, Wise, PayPal, Revolut, and bank CSVs into QuickBooks, Xero, and Wave formats — 100% locally in your browser."
        path="/"
        faqs={HOME_FAQS}
      />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {/* Hero */}
        <section className="mb-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" />
            Zero Server Uploads · Zero API Keys · Built for US &amp; EU Bookkeeping
          </div>

          <h1 className="mt-3 max-w-3xl text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.6rem] lg:leading-tight">
            Clean Messy Bank &amp; Stripe CSVs for QuickBooks, Xero &amp; Wave —{' '}
            <span className="text-emerald-700">100% in Your Browser.</span>
          </h1>

          <p className="mt-3 max-w-2xl text-base text-slate-600">
            Stop fixing broken EU comma decimals, inverted signs, raw ACH prefixes, and missing
            processor fees in Excel. Drop any statement below or load an example in one click.
          </p>

          <div className="mt-4 flex flex-wrap gap-4 text-xs font-medium text-slate-600 sm:text-sm">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Auto-detects 9 fintech &amp; bank schemas
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Zap className="h-4 w-4 text-emerald-600" />
              Instant live reconciliation KPIs
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-4 w-4 text-emerald-600" />
              No signup required to test or export
            </span>
          </div>
        </section>

        {/* Immediate Working Utility Above the Fold */}
        <Workbench entitlement={entitlement} onOpenUpgrade={onOpenUpgrade} />

        {/* Value Breakdown Strip */}
        <section className="mt-14 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h2 className="mt-3 text-base font-bold text-slate-900">True Financial Privacy</h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Your client bank statements, PayPal balances, and customer emails never touch a
              server. Inspect the Network tab — zero file payloads are ever transmitted.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <h2 className="mt-3 text-base font-bold text-slate-900">
              EU &amp; US Format Normalization
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Fixes semicolon delimiters, <code className="font-mono text-xs">1.234,56 €</code>{' '}
              commas, accounting parentheses, and ambiguous dates before QuickBooks or Xero rejects
              your upload.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-100 text-amber-800">
              <Zap className="h-5 w-5" />
            </div>
            <h2 className="mt-3 text-base font-bold text-slate-900">
              Fee Splitting &amp; Deduplication
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Separate Stripe/PayPal/Square processing fees into paired expense lines and strip
              overlapping rows across multiple monthly bank exports.
            </p>
          </div>
        </section>

        {/* Programmatic SEO Converter Directory */}
        <section id="converters" className="scroll-mt-20 pt-14">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                Dedicated Platform Converters
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Pre-configured presets, realistic sample CSVs, and step-by-step import guides.
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CONVERTERS.map((conv) => (
              <Link
                key={conv.slug}
                to={`/converters/${conv.slug}`}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition hover:border-emerald-500 hover:shadow-sm"
              >
                <div>
                  <span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                    {conv.badgeLabel}
                  </span>
                  <h3 className="mt-2.5 text-base font-bold text-slate-900 group-hover:text-emerald-700">
                    {conv.h1}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{conv.subtitle}</p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  Open converter preset
                  <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </div>
              </Link>
            ))}
          </div>
        </section>

        <ComparisonSection />

        <PricingSection entitlement={entitlement} onOpenUpgrade={() => onOpenUpgrade()} />

        <FaqSection faqs={HOME_FAQS} />
      </main>
    </>
  );
}
