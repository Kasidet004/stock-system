import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { Navbar, type ActiveTab } from './components/Navbar';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { ProductsPage } from './pages/ProductsPage';
import { MovementsPage } from './pages/MovementsPage';
import { AdjustmentsPage } from './pages/AdjustmentsPage';
// import { ChatPage } from './pages/ChatPage'; // ปิดระบบแชตบอทชั่วคราว
import { AlertsPage } from './pages/AlertsPage';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Anchor, RefreshCw } from 'lucide-react';

const MainLayout: React.FC = () => {
  const { user, loading } = useAuth();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [productSearchQuery, setProductSearchQuery] = useState<string>('');
  const [productStockStatus, setProductStockStatus] = useState<'all' | 'normal' | 'low_stock' | 'out_of_stock'>('all');

  const handleSelectTab = (
    tab: ActiveTab,
    query?: string,
    statusFilter?: 'all' | 'normal' | 'low_stock' | 'out_of_stock',
  ) => {
    if (query !== undefined) {
      setProductSearchQuery(query);
    }
    if (statusFilter !== undefined) {
      setProductStockStatus(statusFilter);
    }
    setActiveTab(tab);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A192F] flex flex-col items-center justify-center text-white">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-sky-400 to-blue-600 flex items-center justify-center shadow-xl shadow-sky-500/20 mb-4 animate-bounce">
          <Anchor className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-xl font-bold tracking-tight font-['Plus_Jakarta_Sans',sans-serif]">
          CIRRUS MARINE
        </h2>
        <p className="text-xs text-sky-400 mt-1 flex items-center gap-2">
          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          <span>{t.loadingCheckingAuth}</span>
        </p>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-['Sarabun',sans-serif]">
      <Navbar activeTab={activeTab} onSelectTab={handleSelectTab} />

      <main className="flex-1 w-full max-w-[1600px] mx-auto p-4 sm:p-6 lg:p-8">
        {activeTab === 'dashboard' && <DashboardPage onSelectTab={handleSelectTab} />}
        {activeTab === 'products' && (
          <ProductsPage
            initialSearch={productSearchQuery}
            initialStockStatus={productStockStatus}
          />
        )}
        {activeTab === 'movements' && <MovementsPage />}
        {activeTab === 'adjustments' && <AdjustmentsPage />}
        {/* ปิดระบบแชตบอทชั่วคราว (เก็บโค้ดไว้ ไม่ได้ลบ) */}
        {/* {activeTab === 'chat' && <ChatPage />} */}
        {activeTab === 'alerts' && <AlertsPage />}
      </main>

      <footer className="bg-white border-t border-slate-200 py-4 text-center text-xs text-slate-400">
        <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            © {new Date().getFullYear()} <strong>Cirrus Marine Co., Ltd.</strong> {t.copyright}
          </div>
          <div className="flex items-center gap-2 text-slate-500">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span>{t.systemDescription}</span>
          </div>
        </div>
      </footer>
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
