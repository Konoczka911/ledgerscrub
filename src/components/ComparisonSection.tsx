import { Check, Minus, X } from 'lucide-react';

interface ComparisonRow {
  feature: string;
  ledgerScrub: string | boolean;
  manualExcel: string | boolean;
  syncApps: string | boolean;
  serverConverters: string | boolean;
}

const ROWS: ComparisonRow[] = [
  {
    feature: '100% Local Privacy (Zero Server Uploads)',
    ledgerScrub: true,
    manualExcel: true,
    syncApps: false,
    serverConverters: false,
  },
  {
    feature: 'Fixes EU Comma Decimals (1.234,56 €) & ; Delimiters',
    ledgerScrub: true,
    manualExcel: 'Manual formulas',
    syncApps: true,
    serverConverters: 'Partial',
  },
  {
    feature: 'Exact Xero (*Date, *Amount) & QB 3/4-Col Export',
    ledgerScrub: true,
    manualExcel: 'Manual headers',
    syncApps: true,
    serverConverters: true,
  },
  {
    feature: 'Automatic Stripe/PayPal Fee Splitting',
    ledgerScrub: true,
    manualExcel: false,
    syncApps: true,
    serverConverters: false,
  },
  {
    feature: 'Cross-File Duplicate Removal',
    ledgerScrub: true,
    manualExcel: 'Error-prone',
    syncApps: true,
    serverConverters: false,
  },
  {
    feature: 'Typical Annual Cost',
    ledgerScrub: '$19 once',
    manualExcel: 'Hours/month',
    syncApps: '$180–$600/yr',
    serverConverters: '$60–$120/yr',
  },
];

function CellValue({ value, highlight = false }: { value: string | boolean; highlight?: boolean }) {
  if (value === true) {
    return (
      <span
        className={`inline-flex h-6 w-6 items-center justify-center rounded-full ${
          highlight ? 'bg-emerald-600 text-white' : 'bg-emerald-100 text-emerald-700'
        }`}
      >
        <Check className="h-3.5 w-3.5" />
      </span>
    );
  }
  if (value === false) {
    return (
      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-slate-400">
        <X className="h-3.5 w-3.5" />
      </span>
    );
  }
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-semibold ${highlight ? 'text-emerald-800' : 'text-slate-600'}`}>
      {value === 'Partial' && <Minus className="h-3 w-3 text-slate-400" />}
      {value}
    </span>
  );
}

export function ComparisonSection() {
  return (
    <section className="pt-14">
      <div className="mx-auto max-w-3xl text-center">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Why Bookkeepers Switch to LedgerScrub
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Keep full custody of client bank files while eliminating monthly sync subscriptions.
        </p>
      </div>

      <div className="mt-8 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-2xs">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
            <tr>
              <th className="px-4 py-3.5">Capability</th>
              <th className="bg-emerald-50/80 px-4 py-3.5 text-center text-emerald-900">
                LedgerScrub
              </th>
              <th className="px-4 py-3.5 text-center">Manual Excel</th>
              <th className="px-4 py-3.5 text-center">API Sync Apps</th>
              <th className="px-4 py-3.5 text-center">Upload Converters</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {ROWS.map((row) => (
              <tr key={row.feature} className="hover:bg-slate-50/70">
                <td className="px-4 py-3 font-medium text-slate-900">{row.feature}</td>
                <td className="bg-emerald-50/40 px-4 py-3 text-center">
                  <CellValue value={row.ledgerScrub} highlight />
                </td>
                <td className="px-4 py-3 text-center">
                  <CellValue value={row.manualExcel} />
                </td>
                <td className="px-4 py-3 text-center">
                  <CellValue value={row.syncApps} />
                </td>
                <td className="px-4 py-3 text-center">
                  <CellValue value={row.serverConverters} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
