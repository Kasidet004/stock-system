import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import {
  LayoutDashboard,
  Boxes,
  ArrowLeftRight,
  ClipboardList,
  // MessageSquareCode,
  BellRing,
  LogOut,
  Anchor,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  ChevronRight,
} from 'lucide-react';
import { NotificationBell } from './NotificationBell';

export type ActiveTab = 'dashboard' | 'products' | 'movements' | 'adjustments' | 'alerts';

interface SidebarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface TopBarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenMobileMenu: () => void;
}

interface NavbarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) => {
  const { user, logout } = useAuth();
  const { t } = useLanguage();

  const navItems: Array<{ id: ActiveTab; label: string; icon: React.ReactNode }> = [
    { id: 'dashboard', label: t.navDashboard, icon: <LayoutDashboard className="w-[18px] h-[18px] shrink-0" /> },
    { id: 'products', label: t.navProducts, icon: <Boxes className="w-[18px] h-[18px] shrink-0" /> },
    { id: 'movements', label: t.navMovements, icon: <ArrowLeftRight className="w-[18px] h-[18px] shrink-0" /> },
    { id: 'adjustments', label: t.navAdjustments, icon: <ClipboardList className="w-[18px] h-[18px] shrink-0" /> },
    { id: 'alerts', label: t.navAlerts, icon: <BellRing className="w-[18px] h-[18px] shrink-0" /> },
  ];

  const displayName = user?.name || user?.email || '';
  const userInitial = displayName ? displayName.trim().charAt(0).toUpperCase() : 'U';

  const renderSidebarBody = (isMobile: boolean) => {
    const isCompact = !isMobile && collapsed;

    return (
      <div className="flex flex-col h-full bg-[#0B192C] text-slate-300 select-none">
        {/* Brand Header */}
        <div className={`h-14 px-3.5 border-b border-slate-800/80 flex items-center ${isCompact ? 'justify-center' : 'justify-between'} shrink-0`}>
          {!isCompact && (
            <button
              type="button"
              onClick={() => onSelectTab('dashboard')}
              className="flex items-center gap-2.5 min-w-0 text-left group cursor-pointer focus:outline-none"
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center shadow-md shadow-sky-500/20 ring-1 ring-white/15 shrink-0">
                <Anchor className="w-4 h-4 text-white" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold tracking-tight text-white font-display leading-tight truncate">
                  CIRRUS MARINE
                </div>
                <div className="text-[10px] text-sky-300/80 font-medium leading-tight truncate">
                  {t.brandSubtitle}
                </div>
              </div>
            </button>
          )}

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Close navigation"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              title={isCompact ? 'Expand sidebar' : 'Collapse sidebar'}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
              aria-label={isCompact ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {isCompact ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-2.5 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                title={isCompact ? item.label : undefined}
                className={`relative w-full flex items-center ${isCompact ? 'justify-center px-2' : 'gap-3 px-3'} py-2.5 rounded-lg text-[13px] transition-all cursor-pointer group ${
                  isActive
                    ? 'bg-white/10 text-white font-semibold shadow-sm'
                    : 'text-slate-300/90 hover:text-white hover:bg-white/5 font-medium'
                }`}
              >
                {isActive && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full bg-sky-400" />
                )}
                <span className={isActive ? 'text-sky-400' : 'text-slate-400 group-hover:text-slate-200 transition-colors'}>
                  {item.icon}
                </span>
                {!isCompact && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Bottom User Profile & Logout */}
        <div className="p-3 border-t border-slate-800/80 shrink-0">
          {isCompact ? (
            <div className="flex flex-col items-center gap-2">
              <div
                title={`${displayName} (${user?.roles?.join(', ') || t.userDefaultRole})`}
                className="w-8 h-8 rounded-full bg-sky-500/20 border border-sky-400/25 text-sky-300 flex items-center justify-center text-xs font-bold"
              >
                {userInitial}
              </div>
              <button
                type="button"
                onClick={logout}
                title={t.navLogout}
                className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-full bg-sky-500/20 border border-sky-400/25 text-sky-300 flex items-center justify-center text-xs font-bold shrink-0">
                  {userInitial}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-100 truncate">
                    {displayName}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">
                    {user?.roles?.join(', ') || t.userDefaultRole}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={logout}
                title={t.navLogout}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer shrink-0"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside
        className={`hidden lg:flex lg:flex-col h-screen sticky top-0 shrink-0 border-r border-slate-800/80 transition-[width] duration-200 z-30 print:hidden ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        {renderSidebarBody(false)}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex animate-fadeIn print:hidden">
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-[2px]"
          />
          <aside className="relative w-64 max-w-[80vw] h-full shadow-2xl z-10 border-r border-slate-800/80">
            {renderSidebarBody(true)}
          </aside>
        </div>
      )}
    </>
  );
};

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  onSelectTab,
  onOpenMobileMenu,
}) => {
  const { logout } = useAuth();
  const { language, toggleLanguage, t } = useLanguage();

  const tabLabelMap: Record<ActiveTab, string> = {
    dashboard: t.navDashboard,
    products: t.navProducts,
    movements: t.navMovements,
    adjustments: t.navAdjustments,
    alerts: t.navAlerts,
  };

  return (
    <header className="h-14 bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-30 shrink-0 print:hidden">
      <div className="h-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
        {/* Left: Mobile Drawer Trigger + Breadcrumb */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-1.5 text-xs sm:text-sm min-w-0">
            <button
              type="button"
              onClick={() => onSelectTab('dashboard')}
              className="font-semibold text-slate-400 hover:text-slate-700 transition-colors hidden sm:inline cursor-pointer"
            >
              Cirrus Marine
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300 hidden sm:inline shrink-0" />
            <span className="font-semibold text-slate-900 truncate">
              {tabLabelMap[activeTab]}
            </span>
          </div>
        </div>

        {/* Right: Notification Bell, Language Segmented Toggle, Mobile Logout */}
        <div className="flex items-center gap-2 shrink-0">
          <NotificationBell onSelectTab={onSelectTab} />

          {/* Language Segmented Pill */}
          <button
            type="button"
            onClick={toggleLanguage}
            title={language === 'th' ? 'Switch to English' : 'เปลี่ยนเป็นภาษาไทย'}
            className="inline-flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200/70 text-[11px] font-semibold cursor-pointer"
          >
            <span
              className={`px-2 py-1 rounded-md transition-all ${
                language === 'th'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              TH
            </span>
            <span
              className={`px-2 py-1 rounded-md transition-all ${
                language === 'en'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              EN
            </span>
          </button>

          <button
            type="button"
            onClick={logout}
            title={t.navLogout}
            className="lg:hidden p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};

export const Navbar: React.FC<NavbarProps> = ({ activeTab, onSelectTab }) => {
  return (
    <TopBar
      activeTab={activeTab}
      onSelectTab={onSelectTab}
      onOpenMobileMenu={() => {}}
    />
  );
};
