import { useEffect } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ToastContainer } from './components/ToastContainer';
import { DashboardLayout } from './layouts/DashboardLayout';
import { DashboardPage } from './pages/DashboardPage';
import { LandingPage } from './pages/LandingPage';
import { MarketplacePage } from './pages/MarketplacePage';
import { MentorDeskPage } from './pages/MentorDeskPage';
import { SessionsPage } from './pages/SessionsPage';
import { WalletPage } from './pages/WalletPage';
import { useSkillSwapStore } from './store/useSkillSwapStore';
import type { AppPage } from './types';

function renderWorkspacePage(page: Exclude<AppPage, 'landing'>) {
  switch (page) {
    case 'dashboard':
      return <DashboardPage />;
    case 'marketplace':
      return <MarketplacePage />;
    case 'wallet':
      return <WalletPage />;
    case 'sessions':
      return <SessionsPage />;
    case 'mentor-desk':
      return <MentorDeskPage />;
  }
}

export function App() {
  const currentPage = useSkillSwapStore((s) => s.currentPage);
  const setCurrentPage = useSkillSwapStore((s) => s.setCurrentPage);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (
        hash === 'dashboard' ||
        hash === 'marketplace' ||
        hash === 'wallet' ||
        hash === 'sessions' ||
        hash === 'mentor-desk'
      ) {
        setCurrentPage(hash);
      } else if (!hash || hash === 'landing') {
        setCurrentPage('landing');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [setCurrentPage]);

  return (
    <ErrorBoundary>
      {currentPage === 'landing' ? (
        <LandingPage />
      ) : (
        <DashboardLayout>{renderWorkspacePage(currentPage)}</DashboardLayout>
      )}
      <ToastContainer />
    </ErrorBoundary>
  );
}

export default App;
