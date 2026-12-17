import React, { useState, useEffect, useCallback } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { ToastProvider } from './context/ToastContext';
import { Sidebar, TopBar, type ActiveTab, type SidebarBadges } from './components/Navbar';
import { CommandPalette } from './components/CommandPalette';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { ProductsPage } from './pages/ProductsPage';
import { MovementsPage } from './pages/MovementsPage';
import { RequestsPage } from './pages/RequestsPage';
import { AdjustmentsPage } from './pages/AdjustmentsPage';
import { DamagedItemsPage } from './pages/DamagedItemsPage';
import { AlertsPage } from './pages/AlertsPage';
import { ErrorBoundary } from './components/ErrorBoundary';
import { BrandWelcomeSplash } from './components/BrandWelcomeSplash';
import { api } from './lib/api';
import { Anchor, RefreshCw } from 'lucide-react';

const MainLayout: React.FC = () => {
  const { user, loading, justLoggedIn, clearJustLoggedIn } = useAuth();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [productSearchQuery, setProductSearchQuery] = useState<string>('');
  const [productStockStatus, setProductStockStatus] = useState<'all' | 'normal' | 'low_stock' | 'out_of_stock'>('all');
  const [adjustmentFilterStatus, setAdjustmentFilterStatus] = useState<string>('all');
  const [filterNonce, setFilterNonce] = useState<number>(0);
  const [productQuickAction, setProductQuickAction] = useState<'receive' | 'issue' | 'add' | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [commandOpen, setCommandOpen] = useState<boolean>(false);
  const [badges, setBadges] = useState<SidebarBadges>({});

  const refreshBadges = useCallback(async () => {
    if (!user) return;
    try {
      const [stats, pendingRequests, damagedList] = await Promise.all([
        api.getDashboardStats(),
        api.getPendingRequestsCount().catch(() => 0),
        api.listDamagedItems().catch(() => []),
      ]);
      setBadges({
        lowStockCount: (stats.lowStockItems ?? 0) + (stats.outOfStockItems ?? 0),
        pendingRequests,
        pendingAdjustments: stats.pendingAdjustments ?? 0,
        damagedItems: damagedList.filter((d) => d.status === 'damaged').length,
      });
    } catch {
      // ignore background badge refresh failures
    }
  }, [user]);

  useEffect(() => {
    refreshBadges();
  }, [refreshBadges, activeTab]);

  useEffect(() => {
    if (!user) return;
    const handleGlobalShortcut = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalShortcut);
    return () => window.removeEventListener('keydown', handleGlobalShortcut);
  }, [user]);

  const handleSelectTab = (
    tab: ActiveTab,
    query?: string,
    statusFilter?: 'all' | 'normal' | 'low_stock' | 'out_of_stock',
    adjustmentStatus?: string,
  ) => {
    setProductSearchQuery(query ?? '');
    setProductStockStatus(statusFilter ?? 'all');
    setAdjustmentFilterStatus(adjustmentStatus ?? 'all');
    setFilterNonce((n) => n + 1);
    setActiveTab(tab);
  };

  const handleQuickAction = (action: 'receive' | 'issue' | 'add') => {
    setProductSearchQuery('');
    setProductStockStatus('all');
    setProductQuickAction(action);
    setActiveTab('products');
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
      <BrandWelcomeSplash
        show={justLoggedIn}
        userName={user.name}
        onComplete={clearJustLoggedIn}
      />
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
        badges={badges}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenCommand={() => setCommandOpen(true)}
        />

        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 print:max-w-none print:px-0 print:py-0">
          <div key={activeTab} className="animate-page-enter print:animate-none">
            {activeTab === 'dashboard' && <DashboardPage onSelectTab={handleSelectTab} />}
            {activeTab === 'products' && (
              <ProductsPage
                initialSearch={productSearchQuery}
                initialStockStatus={productStockStatus}
                filterNonce={filterNonce}
                initialQuickAction={productQuickAction}
                onQuickActionHandled={() => setProductQuickAction(null)}
              />
            )}
            {activeTab === 'movements' && <MovementsPage />}
            {activeTab === 'requests' && (
              <RequestsPage
                initialStatus={adjustmentFilterStatus}
                filterNonce={filterNonce}
                onStatusChanged={refreshBadges}
              />
            )}
            {activeTab === 'adjustments' && (
              <AdjustmentsPage
                initialFilterStatus={adjustmentFilterStatus}
                filterNonce={filterNonce}
              />
            )}
            {activeTab === 'damaged-items' && <DamagedItemsPage onStatusChanged={refreshBadges} />}
            {activeTab === 'alerts' && <AlertsPage />}
          </div>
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
      <CommandPalette
        isOpen={commandOpen}
        onClose={() => setCommandOpen(false)}
        onSelectTab={(tab, q) => handleSelectTab(tab, q)}
        onQuickAction={handleQuickAction}
      />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <ToastProvider>
          <AuthProvider>
            <MainLayout />
          </AuthProvider>
        </ToastProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
};

export default App;
