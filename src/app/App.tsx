import { useEffect } from 'react';
import { Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { useApp } from './AppContext';
import { IconBook, IconChart, IconClipboard, IconClock, IconHome, IconMore } from '../components/Icons';
import { UpdateBanner, OfflinePill } from '../components/UpdateBanner';
import { HomePage } from '../pages/HomePage';
import { PracticePage } from '../pages/PracticePage';
import { SubjectPage } from '../pages/SubjectPage';
import { QuizPage } from '../pages/QuizPage';
import { ResultPage } from '../pages/ResultPage';
import { SimulationPage } from '../pages/SimulationPage';
import { ReviewPage } from '../pages/ReviewPage';
import { StarredPage } from '../pages/StarredPage';
import { StatsPage } from '../pages/StatsPage';
import { SettingsPage } from '../pages/SettingsPage';
import { OnboardingPage } from '../pages/OnboardingPage';
import { HistoryPage } from '../pages/HistoryPage';
import { T9Page } from '../pages/T9Page';
import { T9TestPage } from '../pages/T9TestPage';

const TABS = [
  { to: '/', label: 'Domov', icon: IconHome, end: true },
  { to: '/precvicovat', label: 'Precvičovať', icon: IconBook },
  { to: '/simulacia', label: 'Simulácia', icon: IconClock },
  { to: '/testovanie9', label: 'Testovanie 9', icon: IconClipboard },
  { to: '/statistiky', label: 'Štatistiky', icon: IconChart },
  { to: '/nastavenia', label: 'Nastavenia', icon: IconMore },
];

/** Vzhľad: svetlý (predvolený), tmavý alebo podľa systému. Uloží sa aj do localStorage kvôli okamžitému použitiu pri štarte. */
export function applyTheme(theme: 'light' | 'dark' | 'system') {
  document.documentElement.dataset.theme = theme;
  const dark = theme === 'dark' || (theme === 'system' && window.matchMedia?.('(prefers-color-scheme: dark)').matches);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#000000' : '#f2f2f7');
  try {
    localStorage.setItem('simona-theme', theme);
  } catch {
    /* súkromný režim */
  }
}

export function App() {
  const { ready, error, settings } = useApp();
  const location = useLocation();
  const inQuiz = location.pathname.startsWith('/test/');
  useEffect(() => applyTheme(settings.theme ?? 'light'), [settings.theme]);
  useEffect(() => {
    if (!inQuiz) window.scrollTo(0, 0);
  }, [location.pathname, inQuiz]);

  if (!ready) return <div className="main center muted" style={{ paddingTop: 80 }}>Načítavam…</div>;
  if (error) {
    return (
      <div className="main">
        <div className="card warn"><h2>Úložisko nie je dostupné</h2><p>{error}</p></div>
      </div>
    );
  }
  if (!settings.onboarded) return <OnboardingPage />;

  return (
    <div className={`app ${inQuiz ? '' : 'with-sidebar'}`}>
      <OfflinePill />
      {!inQuiz && (
        <nav className="sidebar" aria-label="Hlavná navigácia">
          <div className="brand">SIMONA<span>.</span></div>
          {TABS.map((t) => (
            <NavLink key={t.to} to={t.to} end={t.end} className={({ isActive }) => (isActive ? 'active' : '')}>
              <t.icon aria-hidden="true" />
              <span>{t.label}</span>
            </NavLink>
          ))}
          <div className="side-foot xsmall muted">Príprava na prijímacie skúšky</div>
        </nav>
      )}
      <main className={`main ${inQuiz ? 'focus' : ''}`}>
        <div className="page" key={location.pathname}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/precvicovat" element={<PracticePage />} />
          <Route path="/precvicovat/:subjectId" element={<SubjectPage />} />
          <Route path="/simulacia" element={<SimulationPage />} />
          <Route path="/opakovanie" element={<ReviewPage />} />
          <Route path="/oznacene" element={<StarredPage />} />
          <Route path="/statistiky" element={<StatsPage />} />
          <Route path="/historia" element={<HistoryPage />} />
          <Route path="/testovanie9" element={<T9Page />} />
          <Route path="/testovanie9/:testId" element={<T9TestPage />} />
          <Route path="/nastavenia" element={<SettingsPage />} />
          <Route path="/test/:sessionId" element={<QuizPage />} />
          <Route path="/vysledok/:sessionId" element={<ResultPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </div>
      </main>
      {!inQuiz && (
        <nav className="tabbar" aria-label="Navigácia">
          <div className="tabbar-inner">
            {TABS.map((t) => (
              <NavLink key={t.to} to={t.to} end={t.end} className={({ isActive }) => `tab ${isActive ? 'active' : ''}`}>
                <t.icon aria-hidden="true" />
                <span>{t.label}</span>
              </NavLink>
            ))}
          </div>
        </nav>
      )}
      <UpdateBanner />
    </div>
  );
}
