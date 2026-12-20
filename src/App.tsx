import { useState } from 'react';
import { AuthModal } from './components/AuthModal';
import { BottomNav } from './components/BottomNav';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SideMenu } from './components/SideMenu';
import { TopHeader } from './components/TopHeader';
import { AppProvider, useApp } from './contexts/AppContext';
import { AboutContactPage } from './pages/AboutContactPage';
import { AdminAddDonorPage } from './pages/AdminAddDonorPage';
import { DonateBloodPage } from './pages/DonateBloodPage';
import { FindDonorPage } from './pages/FindDonorPage';
import { HomePage } from './pages/HomePage';
import { NeedBloodPage } from './pages/NeedBloodPage';
import { ProfilePage } from './pages/ProfilePage';
import {
  DonateNowPage,
  EmergencyHelpPage,
  FinancialHelpPage,
  MemberPage,
} from './pages/QuickInfoPages';
import { RequestDonorPage } from './pages/RequestDonorPage';

function AppShell() {
  const { page, lang } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className={`min-h-screen flex flex-col bg-[#f1f5f4] text-slate-900 ${lang === 'bn' ? 'lang-bn' : ''}`}>
      <TopHeader onOpenMenu={() => setMenuOpen(true)} />
      <SideMenu open={menuOpen} onClose={() => setMenuOpen(false)} />

      <main className="flex-1 pb-[74px]">
        {page === 'home' && <HomePage />}
        {page === 'donate' && <DonateBloodPage />}
        {page === 'donate-money' && <DonateNowPage />}
        {page === 'member' && <MemberPage />}
        {page === 'help' && <FinancialHelpPage />}
        {page === 'emergency' && <EmergencyHelpPage />}
        {page === 'need' && <NeedBloodPage />}
        {page === 'find' && <FindDonorPage />}
        {page === 'about' && <AboutContactPage />}
        {page === 'profile' && <ProfilePage />}
        {page === 'request-donor' && <RequestDonorPage />}
        {page === 'admin-add-donor' && <AdminAddDonorPage />}
      </main>

      <BottomNav />
      <AuthModal />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </ErrorBoundary>
  );
}
