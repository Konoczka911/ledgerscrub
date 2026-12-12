import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { UpgradeModal } from './components/UpgradeModal';
import { getEntitlementState, setDemoProMode, type EntitlementState } from './lib/entitlements';
import { ConverterPage } from './pages/ConverterPage';
import { HomePage } from './pages/HomePage';
import { LegalPage } from './pages/LegalPage';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const targetId = hash.slice(1);
      requestAnimationFrame(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
      });
      return;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);
  return null;
}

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

  const rawBase = import.meta.env.BASE_URL || '/';
  const routerBase = rawBase !== '/' && rawBase.endsWith('/') ? rawBase.slice(0, -1) : rawBase;

  return (
    <BrowserRouter basename={routerBase}>
      <ScrollToTop />
      <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
        <Header entitlement={entitlement} onOpenUpgrade={() => handleOpenUpgrade()} />

        <div className="flex-1">
          <Routes>
            <Route
              path="/"
              element={<HomePage entitlement={entitlement} onOpenUpgrade={handleOpenUpgrade} />}
            />
            <Route
              path="/converters/:slug"
              element={
                <ConverterPage entitlement={entitlement} onOpenUpgrade={handleOpenUpgrade} />
              }
            />
            <Route path="/privacy" element={<LegalPage kind="privacy" />} />
            <Route path="/terms" element={<LegalPage kind="terms" />} />
            <Route path="/refund-policy" element={<LegalPage kind="refund-policy" />} />
            <Route
              path="*"
              element={<HomePage entitlement={entitlement} onOpenUpgrade={handleOpenUpgrade} />}
            />
          </Routes>
        </div>

        <Footer />

        <UpgradeModal
          isOpen={upgradeOpen}
          onClose={() => setUpgradeOpen(false)}
          entitlement={entitlement}
          onToggleDemoPro={handleToggleDemoPro}
          onLicenseActivated={(nextState) => setEntitlement(nextState)}
          triggerReason={upgradeReason}
        />
      </div>
    </BrowserRouter>
  );
}

export default App;
