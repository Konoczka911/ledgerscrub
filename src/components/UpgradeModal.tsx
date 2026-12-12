import { useEffect, useState } from 'react';
import { Check, KeyRound, ShieldCheck, Sparkles, X } from 'lucide-react';
import {
  PRO_PRICE_LABEL,
  getCheckoutUrl,
  isDemoProAvailable,
  verifyLicenseKey,
  type EntitlementState,
} from '../lib/entitlements';

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  entitlement: EntitlementState;
  onToggleDemoPro: (enabled: boolean) => void;
  onLicenseActivated: (nextState: EntitlementState) => void;
  triggerReason?: string;
}

const PRO_BENEFITS = [
  'Export unlimited rows per file (lifts the 25-row Free export cap)',
  'Multi-file CSV batch merge with cross-file duplicate removal',
  'Xero Bank CSV (*Date, *Amount), QuickBooks 4-Col (Credit/Debit) & Wave CSV',
  'Processor Fee-Split Engine (automatically separates Stripe/PayPal/Square fees)',
  'Editable auto-categorization rules, Saved Presets Vault & Audit JSON report',
];

export function UpgradeModal({
  isOpen,
  onClose,
  entitlement,
  onToggleDemoPro,
  onLicenseActivated,
  triggerReason,
}: UpgradeModalProps) {
  const [checkoutMessage, setCheckoutMessage] = useState<string | null>(null);
  const [licenseKey, setLicenseKey] = useState('');
  const [licenseFeedback, setLicenseFeedback] = useState<string | null>(null);
  const [verifyingLicense, setVerifyingLicense] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setCheckoutMessage(null);
    setLicenseFeedback(null);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const showDemoPro = isDemoProAvailable();

  const handleCheckout = () => {
    const url = getCheckoutUrl(window.location.href);
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
      return;
    }
    setCheckoutMessage(
      'Live payment checkout is deferred for local MVP testing. Use the "Activate Demo Pro (Test Mode)" switch below to unlock every Pro feature immediately.',
    );
  };

  const handleVerifyLicense = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifyingLicense(true);
    try {
      const res = await verifyLicenseKey(licenseKey);
      setLicenseFeedback(res.reason ?? 'License check complete.');
      if (res.valid && res.state) {
        onLicenseActivated(res.state);
      }
    } finally {
      setVerifyingLicense(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upgrade-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close upgrade modal"
          className="absolute top-4 right-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          <Sparkles className="h-3.5 w-3.5" />
          LedgerScrub Pro · {PRO_PRICE_LABEL}
        </div>

        <h2 id="upgrade-modal-title" className="mt-3 text-xl font-bold text-slate-900">
          Unlock Unlimited Exports &amp; Full Accounting Suite
        </h2>

        {triggerReason ? (
          <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-900">
            {triggerReason}
          </div>
        ) : (
          <p className="mt-2 text-sm text-slate-600">
            Pay once, clean unlimited statements forever — 100% locally in your browser with zero
            recurring SaaS fees.
          </p>
        )}

        <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
          {PRO_BENEFITS.map((item) => (
            <li key={item} className="flex items-start gap-2.5">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <Check className="h-3.5 w-3.5" />
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>

        {/* Demo Pro Mode Toggle (shown in local/test mode or ?demo=1) */}
        {showDemoPro && (
          <div className="mt-5 rounded-xl border-2 border-emerald-200 bg-emerald-50/70 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="text-sm font-semibold text-slate-900">
                  Activate Demo Pro (Test Mode)
                </div>
                <p className="text-xs text-slate-600">
                  Test all Pro formats, unlimited rows, fee splitting, and batch merge locally with
                  no payment required.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={entitlement.demoProEnabled}
                data-testid="demo-pro-toggle"
                onClick={() => onToggleDemoPro(!entitlement.demoProEnabled)}
                className={`inline-flex shrink-0 items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold transition ${
                  entitlement.demoProEnabled
                    ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                    : 'bg-slate-900 text-white hover:bg-slate-800'
                }`}
              >
                {entitlement.demoProEnabled ? 'Demo Pro Active (Turn Off)' : 'Activate Demo Pro'}
              </button>
            </div>
          </div>
        )}

        {/* Checkout Button */}
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={handleCheckout}
            className="flex-1 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            Continue to Checkout ({PRO_PRICE_LABEL})
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-200"
          >
            Done
          </button>
        </div>

        {checkoutMessage && (
          <p className="mt-2.5 rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-700">
            {checkoutMessage}
          </p>
        )}

        {/* License Key Hook */}
        <form onSubmit={(e) => void handleVerifyLicense(e)} className="mt-4 border-t border-slate-200 pt-4">
          <label
            htmlFor="license-key-input"
            className="flex items-center gap-1.5 text-xs font-medium text-slate-600"
          >
            <KeyRound className="h-3.5 w-3.5" />
            Already purchased a lifetime key?
          </label>
          <div className="mt-2 flex gap-2">
            <input
              id="license-key-input"
              type="text"
              value={licenseKey}
              onChange={(e) => setLicenseKey(e.target.value)}
              placeholder="LSCRUB-XXXX-XXXX-XXXX"
              className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={verifyingLicense}
              className="shrink-0 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
            >
              {verifyingLicense ? 'Checking...' : 'Verify Key'}
            </button>
          </div>
          {licenseFeedback && <p className="mt-1.5 text-xs text-slate-600">{licenseFeedback}</p>}
        </form>

        <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-500">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          100% browser-side · Your financial CSV data never leaves your device.
        </div>
      </div>
    </div>
  );
}
