import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Lock, Menu, ShieldCheck, X } from 'lucide-react';
import type { EntitlementState } from '../lib/entitlements';

interface HeaderProps {
  entitlement: EntitlementState;
  onOpenUpgrade: () => void;
}

export function Header({ entitlement, onOpenUpgrade }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isPro = entitlement.plan === 'pro';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Link to="/" className="flex items-center gap-2 text-slate-900">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-emerald-400">
              <CheckCircle2 className="h-5 w-5" />
            </span>
            <span className="text-lg font-bold tracking-tight">LedgerScrub</span>
          </Link>

          <span className="hidden items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 md:inline-flex">
            <ShieldCheck className="h-3.5 w-3.5" />
            100% Local · Zero Uploads
          </span>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
          <Link to="/#converters" className="hover:text-slate-900">
            Converters
          </Link>
          <Link to="/#pricing" className="hover:text-slate-900">
            Pricing
          </Link>
          <Link to="/#faq" className="hover:text-slate-900">
            FAQ
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="header-plan-btn"
            onClick={onOpenUpgrade}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition sm:text-sm ${
              isPro
                ? 'border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                : 'bg-slate-900 text-white hover:bg-slate-800'
            }`}
          >
            {isPro ? (
              <>
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <span>
                  {entitlement.source === 'license' ? 'Pro Active' : 'Demo Pro Active'}
                </span>
              </>
            ) : (
              <>
                <Lock className="h-3.5 w-3.5 text-amber-300" />
                <span>Free · Unlock Pro</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-2 text-sm font-medium text-slate-700">
            <Link
              to="/#converters"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-md px-2 py-1.5 hover:bg-slate-100"
            >
              Converters (10 Platforms)
            </Link>
            <Link
              to="/#pricing"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-md px-2 py-1.5 hover:bg-slate-100"
            >
              Pricing ($19 One-Time)
            </Link>
            <Link
              to="/#faq"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-md px-2 py-1.5 hover:bg-slate-100"
            >
              FAQ
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
