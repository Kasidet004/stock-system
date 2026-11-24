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
  User,
  Globe,
} from 'lucide-react';
import { NotificationBell } from './NotificationBell';

export type ActiveTab = 'dashboard' | 'products' | 'movements' | 'adjustments' | 'chat' | 'alerts';

interface NavbarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, onSelectTab }) => {
  const { user, logout } = useAuth();
  const { language, toggleLanguage, t } = useLanguage();

  const navItems: Array<{ id: ActiveTab; label: string; icon: React.ReactNode }> = [
    { id: 'dashboard', label: t.navDashboard, icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'products', label: t.navProducts, icon: <Boxes className="w-4 h-4" /> },
    { id: 'movements', label: t.navMovements, icon: <ArrowLeftRight className="w-4 h-4" /> },
    { id: 'adjustments', label: t.navAdjustments, icon: <ClipboardList className="w-4 h-4" /> },
    // ปิดระบบแชตบอทชั่วคราว (เก็บโค้ดไว้ ไม่ได้ลบ)
    // { id: 'chat', label: 'AI ผู้ช่วยสต็อก', icon: <MessageSquareCode className="w-4 h-4" /> },
    { id: 'alerts', label: t.navAlerts, icon: <BellRing className="w-4 h-4" /> },
  ];

  return (
    <header className="bg-[#0B192C] text-white border-b border-slate-800 shadow-md sticky top-0 z-40 w-full">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="relative flex items-center justify-between h-16 gap-4">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3 cursor-pointer shrink-0 z-10" onClick={() => onSelectTab('dashboard')}>
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center shadow-lg shadow-sky-500/20">
              <Anchor className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="text-lg font-bold tracking-tight text-white flex items-center gap-1.5 font-['Plus_Jakarta_Sans',sans-serif]">
                CIRRUS MARINE
              </div>
              <div className="text-xs text-sky-400 font-medium hidden sm:block">
                {t.brandSubtitle}
              </div>
            </div>
          </div>

          {/* Navigation Links (Centered) */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-1.5 xl:gap-2 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-0">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectTab(item.id)}
                  className={`flex items-center gap-2 px-3 lg:px-3.5 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap cursor-pointer ${isActive
                    ? 'bg-sky-500/20 text-sky-300 border border-sky-400/30 shadow-inner'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                    }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Language Switcher, User Profile & Logout */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0 z-10">
            {/* Notification Bell */}
            <NotificationBell onSelectTab={onSelectTab} />

            {/* Language Switcher Button */}
            <button
              onClick={toggleLanguage}
              title={language === 'th' ? 'Switch to English' : 'เปลี่ยนเป็นภาษาไทย'}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 hover:border-sky-500/50 transition-all shadow-sm cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-sky-400" />
              <span>{language === 'th' ? '🇹🇭 TH' : '🇬🇧 EN'}</span>
            </button>

            <div className="hidden xl:flex flex-col text-right">
              <span className="text-sm font-semibold text-slate-100 flex items-center justify-end gap-1.5">
                <User className="w-3.5 h-3.5 text-sky-400" />
                {user?.name || user?.email}
              </span>
              <span className="text-[11px] text-slate-400">
                {user?.roles?.join(', ') || t.userDefaultRole}
              </span>
            </div>

            <button
              onClick={logout}
              title={t.navLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-rose-300 hover:bg-rose-500/10 border border-slate-700 hover:border-rose-500/30 transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.navLogout}</span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation bar */}
        <div className="md:hidden flex items-center justify-around py-2 border-t border-slate-800">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`flex flex-col items-center gap-1 py-1 px-2 text-xs font-medium ${isActive ? 'text-sky-400' : 'text-slate-400'
                  }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
