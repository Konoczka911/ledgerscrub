import { useState } from 'react';
import { UpgradeModal } from './components/UpgradeModal';
import { Workbench } from './components/Workbench';
import { getEntitlementState, setDemoProMode, type EntitlementState } from './lib/entitlements';

export function App() {
  const [entitlement, setEntitlement] = useState<EntitlementState>(() => getEntitlementState());
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [upgradeReason, setUpgradeReason] = useState<string | undefined>(undefined);

  const handleOpenUpgrade = (reason?: string) => {
    setUpgradeReason(reason);
    setUpgradeOpen(true);
  };

  const handleToggleDemoPro = (enabled: boolean) => {
    setEntitlement(setDemoProMode(enabled));
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">LedgerScrub</h1>
          <p className="mt-1 text-slate-600">
            Private bank &amp; payment CSV cleaner for QuickBooks, Xero &amp; Wave — 100% in your
            browser.
          </p>
        </div>
        <button
          type="button"
          onClick={() => handleOpenUpgrade()}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
        >
          {entitlement.plan === 'pro' ? 'Demo Pro Active' : 'Free Plan · Upgrade'}
        </button>
      </div>

      <Workbench entitlement={entitlement} onOpenUpgrade={handleOpenUpgrade} />

      <UpgradeModal
        isOpen={upgradeOpen}
        onClose={() => setUpgradeOpen(false)}
        entitlement={entitlement}
        onToggleDemoPro={handleToggleDemoPro}
        triggerReason={upgradeReason}
      />
    </main>
  );
}

export default App;
