import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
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
  const rawBase = import.meta.env.BASE_URL || '/';
  const routerBase = rawBase !== '/' && rawBase.endsWith('/') ? rawBase.slice(0, -1) : rawBase;

  return (
    <BrowserRouter basename={routerBase}>
      <ScrollToTop />
      <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
        <Header />

        <div className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/converters/:slug" element={<ConverterPage />} />
            <Route path="/privacy" element={<LegalPage kind="privacy" />} />
            <Route path="/terms" element={<LegalPage kind="terms" />} />
            <Route path="*" element={<HomePage />} />
          </Routes>
        </div>

        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
