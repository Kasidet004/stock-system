import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { Sidebar, TopBar, type ActiveTab } from './components/Navbar';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { ProductsPage } from './pages/ProductsPage';
import { MovementsPage } from './pages/MovementsPage';
import { AdjustmentsPage } from './pages/AdjustmentsPage';
import { AlertsPage } from './pages/AlertsPage';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Anchor, RefreshCw } from 'lucide-react';

const MainLayout: React.FC = () => {
  const { user, loading } = useAuth();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [productSearchQuery, setProductSearchQuery] = useState<string>('');
  const [productStockStatus, setProductStockStatus] = useState<'all' | 'normal' | 'low_stock' | 'out_of_stock'>('all');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const handleSelectTab = (
    tab: ActiveTab,
    query?: string,
    statusFilter?: 'all' | 'normal' | 'low_stock' | 'out_of_stock',
  ) => {
    setProductSearchQuery(query ?? '');
    setProductStockStatus(statusFilter ?? 'all');
    setActiveTab(tab);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B192C] flex flex-col items-center justify-center text-white px-4">
        <div className="relative flex items-center justify-center mb-5">
          <div className="w-20 h-20 rounded-full border-2 border-sky-500/20 border-t-sky-400 animate-spin" />
          <div className="absolute w-14 h-14 rounded-2xl bg-gradient-to-tr from-sky-500 to-blue-600 flex items-center justify-center shadow-lg shadow-sky-500/25">
            <Anchor className="w-7 h-7 text-white" />
          </div>
        </div>
        <h2 className="text-lg font-bold tracking-wide font-display text-white">
          CIRRUS MARINE
        </h2>
        <p className="text-xs text-sky-300/90 mt-1.5 flex items-center gap-2">
          <RefreshCw className="w-3.5 h-3.5 animate-spin text-sky-400" />
          <span>{t.loadingCheckingAuth}</span>
        </p>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  return (
    <div className="min-h-screen bg-[#F6F8FA] flex font-sans text-slate-800 print:bg-white print:block">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          handleSelectTab(tab);
          setMobileMenuOpen(false);
        }}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 print:max-w-none print:px-0 print:py-0">
          {activeTab === 'dashboard' && <DashboardPage onSelectTab={handleSelectTab} />}
          {activeTab === 'products' && (
            <ProductsPage
              initialSearch={productSearchQuery}
              initialStockStatus={productStockStatus}
            />
          )}
          {activeTab === 'movements' && <MovementsPage />}
          {activeTab === 'adjustments' && <AdjustmentsPage />}
          {activeTab === 'alerts' && <AlertsPage />}
        </main>

        <footer className="bg-white/80 border-t border-slate-200/80 py-3.5 text-xs text-slate-500 print:hidden">
          <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
            <div>
              © {new Date().getFullYear()} <strong className="font-semibold text-slate-700">Cirrus Marine Co., Ltd.</strong> {t.copyright}
            </div>
            <div className="flex items-center gap-2 text-slate-500">
              <span className="w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-emerald-500/20"></span>
              <span>{t.systemDescription}</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <AuthProvider>
          <MainLayout />
        </AuthProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
};

export default App;
