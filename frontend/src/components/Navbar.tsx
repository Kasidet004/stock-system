import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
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
  ChevronDown,
  Search,
  FileCheck2,
  ShieldAlert,
} from 'lucide-react';
import { NotificationBell } from './NotificationBell';

export type ActiveTab =
  | 'dashboard'
  | 'products'
  | 'movements'
  | 'requests'
  | 'adjustments'
  | 'damaged-items'
  | 'alerts';

export interface SidebarBadges {
  lowStockCount?: number;
  pendingRequests?: number;
  pendingAdjustments?: number;
  damagedItems?: number;
}

interface SidebarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  badges?: SidebarBadges;
}

interface TopBarProps {
  activeTab: ActiveTab;
  onSelectTab: (
    tab: ActiveTab,
    query?: string,
    statusFilter?: 'all' | 'normal' | 'low_stock' | 'out_of_stock',
    adjustmentStatus?: string,
  ) => void;
  onOpenMobileMenu: () => void;
  onOpenCommand?: () => void;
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
  badges,
}) => {
  const { t, language } = useLanguage();

  const navGroups: Array<{
    title: string;
    items: Array<{
      id: ActiveTab;
      label: string;
      icon: React.ReactNode;
      badgeCount?: number;
      badgeTone?: 'amber' | 'sky';
    }>;
  }> = [
    {
      title: t.navGroupOverview,
      items: [
        { id: 'dashboard', label: t.navDashboard, icon: <LayoutDashboard className="w-[18px] h-[18px] shrink-0" /> },
      ],
    },
    {
      title: t.navGroupInventory,
      items: [
        {
          id: 'products',
          label: t.navProducts,
          icon: <Boxes className="w-[18px] h-[18px] shrink-0" />,
          badgeCount: badges?.lowStockCount,
          badgeTone: 'amber',
        },
        { id: 'movements', label: t.navMovements, icon: <ArrowLeftRight className="w-[18px] h-[18px] shrink-0" /> },
        {
          id: 'requests',
          label: language === 'en' ? 'Stock Requests' : 'คำขอเบิก / อนุมัติ',
          icon: <FileCheck2 className="w-[18px] h-[18px] shrink-0" />,
          badgeCount: badges?.pendingRequests,
          badgeTone: 'amber',
        },
        {
          id: 'adjustments',
          label: t.navAdjustments,
          icon: <ClipboardList className="w-[18px] h-[18px] shrink-0" />,
          badgeCount: badges?.pendingAdjustments,
          badgeTone: 'sky',
        },
        {
          id: 'damaged-items',
          label: language === 'en' ? 'Damaged Items' : 'สินค้าชำรุด / กักกัน',
          icon: <ShieldAlert className="w-[18px] h-[18px] shrink-0" />,
          badgeCount: badges?.damagedItems,
          badgeTone: 'amber',
        },
      ],
    },
    {
      title: t.navGroupControl,
      items: [
        { id: 'alerts', label: t.navAlerts, icon: <BellRing className="w-[18px] h-[18px] shrink-0" /> },
      ],
    },
  ];

  const renderSidebarBody = (isMobile: boolean) => {
    const isCompact = !isMobile && collapsed;

    return (
      <div className="flex flex-col h-full bg-gradient-to-b from-[#0B192C] via-[#0D1E36] to-[#081322] text-slate-300 select-none">
        {/* Brand Header */}
        <div className="h-14 px-3.5 border-b border-slate-800/80 flex items-center justify-between shrink-0 overflow-hidden">
          <div
            className={`flex items-center min-w-0 overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isCompact ? 'max-w-0 opacity-0 -translate-x-2 pointer-events-none' : 'max-w-[190px] opacity-100 translate-x-0'
            }`}
          >
            <button
              type="button"
              onClick={() => onSelectTab('dashboard')}
              tabIndex={isCompact ? -1 : 0}
              className="flex items-center gap-2.5 min-w-0 text-left group cursor-pointer focus:outline-none whitespace-nowrap"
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
          </div>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
              aria-label="Close navigation"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              title={isCompact ? 'Expand sidebar' : 'Collapse sidebar'}
              className={`p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 active:scale-95 transition-all duration-200 cursor-pointer shrink-0 ${
                isCompact ? 'mx-auto' : ''
              }`}
              aria-label={isCompact ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {isCompact ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-2.5 py-4 space-y-3 overflow-y-auto overflow-x-hidden">
          {navGroups.map((group, groupIdx) => (
            <div key={group.title} className="space-y-1">
              {/* Fixed-height group header crossfade so icons never jump vertically */}
              <div className="relative h-5 flex items-center px-3">
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider text-slate-400/70 whitespace-nowrap transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isCompact ? 'opacity-0 -translate-x-2 pointer-events-none' : 'opacity-100 translate-x-0 delay-75'
                  }`}
                >
                  {group.title}
                </span>
                {groupIdx > 0 && (
                  <span
                    className={`absolute left-2 right-2 top-1/2 -translate-y-1/2 border-t border-slate-500/50 transition-opacity duration-200 ${
                      isCompact ? 'opacity-100 delay-75' : 'opacity-0 pointer-events-none'
                    }`}
                  />
                )}
              </div>

              {group.items.map((item) => {
                const isActive = activeTab === item.id;
                const count = item.badgeCount ?? 0;
                const badgeClass =
                  item.badgeTone === 'amber'
                    ? 'bg-amber-400/20 text-amber-300 border-amber-400/30'
                    : 'bg-sky-400/20 text-sky-300 border-sky-400/30';
                const dotClass = item.badgeTone === 'amber' ? 'bg-amber-400' : 'bg-sky-400';

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectTab(item.id)}
                    title={isCompact ? item.label : undefined}
                    className={`relative w-full h-10 flex items-center pl-[17px] pr-3 rounded-lg text-[13px] transition-colors duration-200 cursor-pointer group ${
                      isActive
                        ? 'bg-white/10 text-white font-semibold shadow-sm'
                        : 'text-slate-300/90 hover:text-white hover:bg-white/5 font-medium'
                    }`}
                  >
                    <span
                      className={`absolute left-0 top-1/2 -translate-y-1/2 w-1 rounded-r-full bg-sky-400 transition-all duration-200 ${
                        isActive ? 'h-5 opacity-100' : 'h-0 opacity-0'
                      }`}
                    />
                    <span
                      className={`shrink-0 transition-colors duration-200 ${
                        isActive ? 'text-sky-400' : 'text-slate-400 group-hover:text-slate-200'
                      }`}
                    >
                      {item.icon}
                    </span>

                    <span
                      className={`ml-3 flex-1 text-left truncate whitespace-nowrap transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isCompact
                          ? 'opacity-0 -translate-x-2 max-w-0 ml-0 pointer-events-none'
                          : 'opacity-100 translate-x-0 max-w-[160px] delay-75'
                      }`}
                    >
                      {item.label}
                    </span>

                    {count > 0 && (
                      <>
                        <span
                          className={`ml-2 px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold border tabular-nums shrink-0 transition-all duration-200 ${badgeClass} ${
                            isCompact ? 'opacity-0 scale-75 w-0 px-0 ml-0 overflow-hidden border-0 pointer-events-none' : 'opacity-100 scale-100 delay-75'
                          }`}
                        >
                          {count > 99 ? '99+' : count}
                        </span>
                        <span
                          className={`absolute top-2 right-2 w-2 h-2 rounded-full ring-2 ring-[#0B192C] transition-all duration-200 ${dotClass} ${
                            isCompact ? 'opacity-100 scale-100 delay-100' : 'opacity-0 scale-0 pointer-events-none'
                          }`}
                        />
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside
        className={`hidden lg:flex lg:flex-col h-screen sticky top-0 shrink-0 border-r border-slate-800/80 transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[width] z-30 print:hidden ${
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
  onOpenCommand,
}) => {
  const { user, logout } = useAuth();
  const { language, toggleLanguage, t } = useLanguage();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const displayName = user?.name || user?.email || '';
  const userInitial = displayName ? displayName.trim().charAt(0).toUpperCase() : 'U';
  const roleLabel = user?.roles?.join(', ') || t.userDefaultRole;
  const isEn = language === 'en';

  useEffect(() => {
    if (!userMenuOpen && !showLogoutConfirm) return;
    const handleMouseDown = (e: MouseEvent) => {
      if (userMenuOpen && userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (userMenuOpen) setUserMenuOpen(false);
        if (showLogoutConfirm && !loggingOut) setShowLogoutConfirm(false);
      }
    };
    document.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [userMenuOpen, showLogoutConfirm, loggingOut]);

  const handleConfirmLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      setLoggingOut(false);
      setShowLogoutConfirm(false);
    }
  };

  const tabLabelMap: Record<ActiveTab, string> = {
    dashboard: t.navDashboard,
    products: t.navProducts,
    movements: t.navMovements,
    requests: isEn ? 'Stock Requests' : 'คำขอเบิก / อนุมัติ',
    adjustments: t.navAdjustments,
    'damaged-items': isEn ? 'Damaged Items' : 'สินค้าชำรุด / กักกัน',
    alerts: t.navAlerts,
  };

  return (
    <>
      <header className="h-14 bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-40 shrink-0 print:hidden">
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

          {/* Right: Quick Command Trigger, Notification Bell, Language Segmented Toggle, User Profile & Logout */}
          <div className="flex items-center gap-2 shrink-0">
            {onOpenCommand && (
              <>
                <button
                  type="button"
                  onClick={onOpenCommand}
                  className="hidden md:flex items-center justify-between gap-4 w-56 lg:w-64 px-3 py-1.5 rounded-lg bg-slate-100/80 hover:bg-slate-100 border border-slate-200/80 hover:border-slate-300 text-xs text-slate-500 transition-all cursor-pointer"
                >
                  <span className="flex items-center gap-2 truncate">
                    <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{t.cmdSearchPlaceholder}</span>
                  </span>
                  <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-mono text-slate-400 shrink-0">
                    Ctrl K
                  </kbd>
                </button>
                <button
                  type="button"
                  onClick={onOpenCommand}
                  title={t.cmdSearchPlaceholder}
                  aria-label={t.cmdSearchPlaceholder}
                  className="md:hidden p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <Search className="w-4 h-4" />
                </button>
              </>
            )}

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

            <div className="h-5 w-px bg-slate-200/80 hidden sm:block" />

            {/* User Profile Dropdown */}
            <div className="relative" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                aria-expanded={userMenuOpen}
                aria-haspopup="menu"
                title={displayName ? `${displayName} (${roleLabel})` : t.navLogout}
                className={`flex items-center gap-2 pl-1.5 pr-2 py-1 rounded-xl border transition-all cursor-pointer ${
                  userMenuOpen
                    ? 'bg-slate-100 border-slate-300/90 shadow-xs'
                    : 'bg-white/80 hover:bg-slate-100/90 border-slate-200/80 hover:border-slate-300/80'
                }`}
              >
                <div className="w-7 h-7 rounded-full bg-sky-50 border border-sky-200/80 text-sky-700 flex items-center justify-center text-xs font-bold shrink-0">
                  {userInitial}
                </div>
                <div className="hidden sm:block text-left leading-tight max-w-[130px]">
                  <div className="text-xs font-semibold text-slate-800 truncate">
                    {displayName || 'User'}
                  </div>
                  <div className="text-[10px] text-slate-400 truncate">
                    {roleLabel}
                  </div>
                </div>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 hidden sm:block shrink-0 ${
                    userMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {userMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-60 rounded-2xl bg-white border border-slate-200/90 shadow-xl ring-1 ring-slate-900/5 z-50 overflow-hidden animate-scale-up"
                >
                  <div className="p-3.5 bg-slate-50/80 border-b border-slate-200/80 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-sky-50 border border-sky-200/80 text-sky-700 flex items-center justify-center text-sm font-bold shrink-0">
                      {userInitial}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-slate-900 truncate">
                        {displayName || 'User'}
                      </div>
                      {user?.email && user.email !== displayName && (
                        <div className="text-[11px] text-slate-500 truncate">
                          {user.email}
                        </div>
                      )}
                      <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-sky-100/80 text-sky-700 border border-sky-200/70 truncate max-w-full">
                        {roleLabel}
                      </span>
                    </div>
                  </div>

                  <div className="p-1.5">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setUserMenuOpen(false);
                        setShowLogoutConfirm(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4 shrink-0" />
                      <span>{t.navLogout}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Confirm Logout Modal */}
      {showLogoutConfirm &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            onClick={(e) => {
              if (e.target === e.currentTarget && !loggingOut) {
                setShowLogoutConfirm(false);
              }
            }}
            className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px] animate-fadeIn print:hidden"
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="logout-confirm-title"
              className="bg-white rounded-2xl shadow-2xl border border-slate-200/90 ring-1 ring-slate-900/5 w-full max-w-sm overflow-hidden animate-scale-up"
            >
              <div className="h-1 w-full bg-rose-500" />
              <div className="p-5 space-y-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200/80 text-rose-600 flex items-center justify-center shrink-0">
                    <LogOut className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 id="logout-confirm-title" className="text-base font-bold text-slate-900">
                      {isEn ? 'Confirm Sign Out' : 'ยืนยันการออกจากระบบ'}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {isEn
                        ? `Are you sure you want to sign out from "${displayName || 'your account'}"? Any unsaved changes will be lost.`
                        : `คุณต้องการออกจากระบบจากบัญชี "${displayName || 'ผู้ใช้งาน'}" ใช่หรือไม่? ข้อมูลที่ยังไม่ได้บันทึกอาจสูญหาย`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    disabled={loggingOut}
                    onClick={() => setShowLogoutConfirm(false)}
                    className="px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {isEn ? 'Cancel' : 'ยกเลิก'}
                  </button>
                  <button
                    type="button"
                    disabled={loggingOut}
                    onClick={() => void handleConfirmLogout()}
                    className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-sm flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Sign Out' : 'ออกจากระบบ'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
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
