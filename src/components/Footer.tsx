import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { CONVERTERS } from '../data/converters';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="text-base font-bold text-slate-900">LedgerScrub</div>
            <p className="mt-2 text-sm text-slate-600">
              Privacy-first bank &amp; payment CSV cleaner for QuickBooks Online, Xero, and Wave.
            </p>
            <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
              <ShieldCheck className="h-4 w-4" />
              100% Browser-Side · Zero Server Uploads
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Popular CSV Converters
            </div>
            <ul className="mt-3 grid grid-cols-1 gap-1.5 text-sm text-slate-600 sm:grid-cols-2">
              {CONVERTERS.map((conv) => (
                <li key={conv.slug}>
                  <Link
                    to={`/converters/${conv.slug}`}
                    className="hover:text-slate-900 hover:underline"
                  >
                    {conv.badgeLabel}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Legal &amp; Trust
            </div>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link to="/privacy" className="hover:text-slate-900 hover:underline">
                  Privacy Policy (Zero-Upload Guarantee)
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-slate-900 hover:underline">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/refund-policy" className="hover:text-slate-900 hover:underline">
                  14-Day Refund Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-200 pt-6 text-xs text-slate-500">
          © {new Date().getFullYear()} LedgerScrub. Client-side financial formatting utility. Always
          reconcile exported ledger files inside QuickBooks, Xero, or Wave before filing.
        </div>
      </div>
    </footer>
  );
}
