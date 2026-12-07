import React, { useEffect, useState, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  Search,
  LayoutDashboard,
  Boxes,
  ArrowLeftRight,
  ClipboardList,
  FileCheck2,
  BellRing,
  ShieldAlert,
  PackagePlus,
  PackageMinus,
  Plus,
  RefreshCw,
  ArrowRight,
  Package,
  X,
} from 'lucide-react';
import { api } from '../lib/api';
import type { Product } from '../types';
import type { ActiveTab } from './Navbar';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTab: (tab: ActiveTab, query?: string) => void;
  onQuickAction: (action: 'receive' | 'issue' | 'add') => void;
}

interface PaletteEntry {
  key: string;
  section: 'action' | 'nav' | 'product';
  label: string;
  sublabel?: string;
  badge?: string;
  icon: React.ReactNode;
  onExecute: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onSelectTab,
  onQuickAction,
}) => {
  const { hasPermission } = useAuth();
  const { t, language } = useLanguage();
  const [query, setQuery] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [searching, setSearching] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    setProducts([]);
    setSelectedIndex(0);
    const timer = setTimeout(() => inputRef.current?.focus(), 30);
    return () => clearTimeout(timer);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const trimmed = query.trim();
    if (!trimmed) {
      setProducts([]);
      setSearching(false);
      return;
    }

    let cancelled = false;
    setSearching(true);
    const timer = setTimeout(async () => {
      try {
        const res = await api.searchProducts({ q: trimmed, limit: 6, offset: 0, status: 'active' });
        if (!cancelled) {
          setProducts(res.items);
        }
      } catch {
        if (!cancelled) {
          setProducts([]);
        }
      } finally {
        if (!cancelled) {
          setSearching(false);
        }
      }
    }, 180);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, isOpen]);

  const entries = useMemo<PaletteEntry[]>(() => {
    const q = query.trim().toLowerCase();
    const list: PaletteEntry[] = [];

    // Order MUST match visual sections order: product -> action -> nav
    for (const prod of products) {
      list.push({
        key: `prod-${prod.id}`,
        section: 'product',
        label: prod.partName,
        sublabel: [prod.partNo, prod.categoryName].filter(Boolean).join(' • '),
        badge: `${prod.quantityAvailable ?? prod.quantityOnHand} ${prod.unitAbbreviation || ''}`.trim(),
        icon: <Package className="w-4 h-4 text-slate-500" />,
        onExecute: () => {
          onClose();
          onSelectTab('products', prod.partNo || prod.partName);
        },
      });
    }

    if (hasPermission('inventory.create')) {
      const quickActions: PaletteEntry[] = [
        {
          key: 'action-receive',
          section: 'action',
          label: t.prodBtnReceive,
          sublabel: t.navProducts,
          icon: <PackagePlus className="w-4 h-4 text-teal-600" />,
          onExecute: () => {
            onClose();
            onQuickAction('receive');
          },
        },
        {
          key: 'action-issue',
          section: 'action',
          label: t.prodBtnIssue,
          sublabel: t.navProducts,
          icon: <PackageMinus className="w-4 h-4 text-rose-600" />,
          onExecute: () => {
            onClose();
            onQuickAction('issue');
          },
        },
        {
          key: 'action-add',
          section: 'action',
          label: t.prodBtnAdd,
          sublabel: t.navProducts,
          icon: <Plus className="w-4 h-4 text-sky-600" />,
          onExecute: () => {
            onClose();
            onQuickAction('add');
          },
        },
      ];
      for (const act of quickActions) {
        if (!q || act.label.toLowerCase().includes(q)) {
          list.push(act);
        }
      }
    }

    const navItems: Array<{ id: ActiveTab; label: string; icon: React.ReactNode; keywords?: string[] }> = [
      { id: 'dashboard', label: t.navDashboard, icon: <LayoutDashboard className="w-4 h-4 text-sky-600" /> },
      { id: 'products', label: t.navProducts, icon: <Boxes className="w-4 h-4 text-sky-600" /> },
      { id: 'movements', label: t.navMovements, icon: <ArrowLeftRight className="w-4 h-4 text-sky-600" /> },
      { id: 'requests', label: language === 'en' ? 'Stock Requests' : 'คำขอเบิก / อนุมัติ', icon: <FileCheck2 className="w-4 h-4 text-sky-600" /> },
      { id: 'adjustments', label: t.navAdjustments, icon: <ClipboardList className="w-4 h-4 text-sky-600" /> },
      {
        id: 'damaged-items',
        label: language === 'en' ? 'Damaged Items' : 'สินค้าชำรุด / กักกัน',
        icon: <ShieldAlert className="w-4 h-4 text-rose-600" />,
        keywords: ['damaged', 'quarantine', 'ชำรุด', 'กักกัน'],
      },
      { id: 'alerts', label: t.navAlerts, icon: <BellRing className="w-4 h-4 text-sky-600" /> },
    ];

    for (const nav of navItems) {
      const matchesKeyword = nav.keywords?.some((kw) => kw.includes(q));
      if (!q || nav.label.toLowerCase().includes(q) || nav.id.includes(q) || matchesKeyword) {
        list.push({
          key: `nav-${nav.id}`,
          section: 'nav',
          label: nav.label,
          icon: nav.icon,
          onExecute: () => {
            onClose();
            onSelectTab(nav.id);
          },
        });
      }
    }

    return list;
  }, [query, products, hasPermission, t, language, onClose, onQuickAction, onSelectTab]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [entries.length]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (entries.length > 0 ? (prev + 1) % entries.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (entries.length > 0 ? (prev - 1 + entries.length) % entries.length : 0));
      } else if (e.key === 'Enter' && entries[selectedIndex]) {
        if (e.isComposing) return;
        e.preventDefault();
        entries[selectedIndex].onExecute();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, entries, selectedIndex, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  const sections: Array<{ id: PaletteEntry['section']; title: string }> = [
    { id: 'product', title: t.cmdSectionProducts },
    { id: 'action', title: t.cmdSectionQuickActions },
    { id: 'nav', title: t.cmdSectionNavigation },
  ];

  let runningIdx = 0;

  return createPortal(
    <div
      onClick={onClose}
      className="fixed inset-0 z-[80] flex items-start justify-center pt-[12vh] px-4 bg-slate-900/50 backdrop-blur-[2px] animate-fadeIn print:hidden"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200/90 ring-1 ring-slate-900/10 overflow-hidden animate-scale-up"
      >
        {/* Search Input Header */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200/80 bg-white">
          {searching ? (
            <RefreshCw className="w-4 h-4 text-sky-500 animate-spin shrink-0" />
          ) : (
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
          )}
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.cmdModalPlaceholder}
            className="flex-1 bg-transparent text-sm text-slate-800 placeholder-slate-400 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="p-1 text-slate-400 hover:text-slate-600 rounded-md hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Results */}
        <div className="max-h-[55vh] overflow-y-auto p-2 space-y-2">
          {entries.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">
              {t.cmdNoResults}
            </div>
          ) : (
            sections.map((sec) => {
              const items = entries.filter((e) => e.section === sec.id);
              if (items.length === 0) return null;

              return (
                <div key={sec.id}>
                  <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {sec.title}
                  </div>
                  <div className="space-y-0.5">
                    {items.map((item) => {
                      const flatIndex = entries.indexOf(item);
                      runningIdx = flatIndex;
                      const isActive = runningIdx === selectedIndex;

                      return (
                        <button
                          key={item.key}
                          type="button"
                          onMouseEnter={() => setSelectedIndex(flatIndex)}
                          onClick={item.onExecute}
                          className={`w-full px-3 py-2 rounded-xl flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                            isActive ? 'bg-sky-50 text-sky-900' : 'hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
                                isActive
                                  ? 'bg-white border-sky-200'
                                  : 'bg-slate-50 border-slate-200/70'
                              }`}
                            >
                              {item.icon}
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs sm:text-sm font-semibold truncate">{item.label}</div>
                              {item.sublabel && (
                                <div className="text-[11px] text-slate-400 truncate font-mono">{item.sublabel}</div>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {item.badge && (
                              <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 tabular-nums">
                                {item.badge}
                              </span>
                            )}
                            <ArrowRight
                              className={`w-3.5 h-3.5 transition-opacity ${
                                isActive ? 'text-sky-600 opacity-100' : 'text-slate-300 opacity-0'
                              }`}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Keyboard Shortcut Footer */}
        <div className="px-4 py-2.5 bg-slate-50/90 border-t border-slate-200/80 flex items-center justify-between text-[11px] text-slate-500">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[10px] font-mono text-slate-600">↑↓</kbd>
              <span>{t.cmdHintNavigate}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[10px] font-mono text-slate-600">Enter</kbd>
              <span>{t.cmdHintOpen}</span>
            </span>
          </div>
          <span className="inline-flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[10px] font-mono text-slate-600">Esc</kbd>
            <span>{t.cmdHintClose}</span>
          </span>
        </div>
      </div>
    </div>,
    document.body,
  );
};
