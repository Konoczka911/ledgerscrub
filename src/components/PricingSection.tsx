import { Check, Sparkles } from 'lucide-react';
import { FREE_ROW_LIMIT, PRO_PRICE_LABEL, type EntitlementState } from '../lib/entitlements';

interface PricingSectionProps {
  entitlement: EntitlementState;
  onOpenUpgrade: () => void;
}

const FREE_FEATURES = [
  '1 CSV file upload or raw CSV paste at a time',
  'Auto-detection for Stripe, Wise, PayPal, Revolut, Mercury & banks',
  'EU comma decimals, accounting parentheses & date normalization',
  'Live reconciliation KPIs & malformed row warning diagnostics',
  `QuickBooks 3-Col & Clean ISO CSV export (up to ${FREE_ROW_LIMIT} rows)`,
];

const PRO_FEATURES = [
  'Unlimited transaction rows per export — zero truncation',
  'Multi-file batch merge with cross-file duplicate removal',
  'Xero Bank CSV (*Date, *Amount), QuickBooks 4-Col & Wave CSV',
  'Automatic payment processor fee-splitting (Gross -> Net + Fee)',
  'Editable auto-categorization rules, Saved Presets Vault & Audit JSON',
];

export function PricingSection({ entitlement, onOpenUpgrade }: PricingSectionProps) {
  const isPro = entitlement.plan === 'pro';

  return (
    <section id="pricing" className="scroll-mt-20 py-14">
      <div className="mx-auto max-w-3xl text-center">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Simple, One-Time Pricing — Zero Monthly Subscriptions
        </h2>
        <p className="mt-2 text-sm text-slate-600 sm:text-base">
          Verify your exact output for free above. Upgrade once for unlimited statements across every
          accounting platform.
        </p>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {/* Free Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
          <div>
            <div className="text-sm font-semibold text-slate-500 uppercase">Starter</div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-4xl font-extrabold text-slate-900">$0</span>
              <span className="text-sm text-slate-500">forever · no signup</span>
            </div>
            <p className="mt-2 text-sm text-slate-600">
              Ideal for testing formats and cleaning short monthly statements.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-slate-700">
              {FREE_FEATURES.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <a
            href="#workbench"
            className="mt-6 inline-flex items-center justify-center rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-100"
          >
            Use Free Workbench Above
          </a>
        </div>

        {/* Pro Card */}
        <div className="flex flex-col justify-between rounded-2xl border-2 border-emerald-600 bg-white p-6 shadow-md">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-emerald-700 uppercase">
                LedgerScrub Pro
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                <Sparkles className="h-3 w-3" />
                Lifetime Pass
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-4xl font-extrabold text-slate-900">$19</span>
              <span className="text-sm text-slate-500">{PRO_PRICE_LABEL} · pay once</span>
            </div>
            <p className="mt-2 text-sm text-slate-600">
              Built for bookkeepers, founders, and EU/US sellers reconciling client ledgers fast.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-slate-700">
              {PRO_FEATURES.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            onClick={onOpenUpgrade}
            className="mt-6 inline-flex items-center justify-center rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            {isPro ? 'Demo Pro Active (Manage Mode)' : 'Unlock Pro / Try Demo Pro'}
          </button>
        </div>
      </div>
    </section>
  );
}
