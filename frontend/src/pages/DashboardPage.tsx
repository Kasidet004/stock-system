import React, { useState, useEffect } from 'react';
import { api } from '../lib/api';
import type { DashboardStats, StockMovementItem, Product } from '../types';
import type { ActiveTab } from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import {
  Boxes,
  AlertTriangle,
  XCircle,
  ClipboardList,
  Download,
  RefreshCw,
  Search,
  ArrowRight,
  History,
  Anchor,
  FileSpreadsheet,
  PackageMinus,
  PackagePlus,
  BarChart3,
  PieChart,
  TrendingUp,
  Building2,
  Tag,
} from 'lucide-react';
import { IssueStockModal } from '../components/IssueStockModal';
import { ReceiveStockModal } from '../components/ReceiveStockModal';

interface DashboardPageProps {
  onSelectTab: (
    tab: ActiveTab,
    query?: string,
    statusFilter?: 'all' | 'normal' | 'low_stock' | 'out_of_stock',
  ) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onSelectTab }) => {
  const { hasPermission } = useAuth();
  const { t, locale } = useLanguage();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [barcodeSearch, setBarcodeSearch] = useState('');

  const [showIssueModal, setShowIssueModal] = useState(false);
  const [showReceiveModal, setShowReceiveModal] = useState(false);
  const [dashboardProducts, setDashboardProducts] = useState<Product[]>([]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getDashboardStats();
      setStats(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t.error);
    } finally {
      setLoading(false);
    }
  };

  const loadDashboardProducts = async () => {
    try {
      const res = await api.searchProducts({ limit: 100, offset: 0 });
      setDashboardProducts(res.items);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetchStats();
    loadDashboardProducts();
  }, []);

  const handleExport = async () => {
    try {
      setExporting(true);
      await api.downloadStockExcel();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : t.error);
    } finally {
      setExporting(false);
    }
  };

  const handleBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!barcodeSearch.trim()) return;
    onSelectTab('products', barcodeSearch.trim());
  };

  const formatMovementType = (type: string) => {
    switch (type) {
      case 'receipt':
        return { label: t.movReceipt, bg: 'bg-emerald-100 text-emerald-800 border-emerald-300' };
      case 'issue':
        return { label: t.movIssue, bg: 'bg-rose-100 text-rose-800 border-rose-300' };
      case 'adjustment':
        return { label: t.movAdjustment, bg: 'bg-sky-100 text-sky-800 border-sky-300' };
      case 'transfer_in':
        return { label: t.movTransferIn, bg: 'bg-indigo-100 text-indigo-800 border-indigo-300' };
      case 'transfer_out':
        return { label: t.movTransferOut, bg: 'bg-amber-100 text-amber-800 border-amber-300' };
      case 'return':
        return { label: t.movReturn, bg: 'bg-teal-100 text-teal-800 border-teal-300' };
      case 'disposal':
        return { label: t.movDisposal, bg: 'bg-gray-100 text-gray-800 border-gray-300' };
      default:
        return { label: type, bg: 'bg-slate-100 text-slate-800 border-slate-300' };
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Welcome */}
      <div className="bg-gradient-to-r from-[#0B192C] via-[#1E3E62] to-[#003285] text-white rounded-2xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-sky-500/10 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/20 text-sky-300 text-xs font-semibold mb-3 border border-sky-400/30">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              {t.dashFleetBanner}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-center gap-2.5">
              <Anchor className="w-8 h-8 text-sky-400" />
              <span>{t.dashTitle}</span>
            </h1>
            <p className="text-sky-200/80 text-sm mt-1 max-w-xl">
              {t.dashSubtitle}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {hasPermission('inventory.create') && (
              <>
                <button
                  onClick={() => setShowIssueModal(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-medium text-sm transition-all shadow-lg shadow-rose-950/40"
                >
                  <PackageMinus className="w-4 h-4" />
                  <span>{t.prodBtnIssue}</span>
                </button>
                <button
                  onClick={() => setShowReceiveModal(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-medium text-sm transition-all shadow-lg shadow-teal-950/40"
                >
                  <PackagePlus className="w-4 h-4" />
                  <span>{t.prodBtnReceive}</span>
                </button>
              </>
            )}
            <button
              onClick={handleExport}
              disabled={exporting}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-medium text-sm transition-all shadow-lg shadow-sky-900/40 disabled:opacity-50"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>{exporting ? t.loading : t.prodBtnExport}</span>
            </button>
            <button
              onClick={fetchStats}
              title={t.refresh}
              className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-sky-200 border border-slate-700/60 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Quick Barcode / SKU Search Bar */}
        <form onSubmit={handleBarcodeSubmit} className="relative z-10 mt-6 max-w-xl">
          <div className="flex gap-2 bg-white/10 p-1.5 rounded-xl backdrop-blur-md border border-white/15 focus-within:border-sky-400 transition-colors">
            <div className="flex items-center pl-2 text-sky-300">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              placeholder={t.searchPlaceholder}
              value={barcodeSearch}
              onChange={(e) => setBarcodeSearch(e.target.value)}
              className="w-full bg-transparent px-2 py-1.5 text-sm text-white placeholder-sky-200/60 focus:outline-none"
            />
            <button
              type="submit"
              className="px-4 py-1.5 bg-sky-500 hover:bg-sky-400 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shadow cursor-pointer"
            >
              {t.search}
            </button>
          </div>
        </form>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm flex items-center justify-between">
          <span>{error}</span>
          <button onClick={fetchStats} className="text-xs font-semibold underline hover:text-rose-900">
            {t.refresh}
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total SKUs */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              {t.dashTotalProducts}
            </span>
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <Boxes className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-extrabold text-slate-800">
              {loading ? '-' : stats?.totalItems ?? 0}
            </div>
            <p className="text-xs text-slate-500 mt-1">{t.itemsUnit}</p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100">
            <button
              onClick={() => onSelectTab('products')}
              className="text-xs font-semibold text-sky-600 hover:text-sky-700 inline-flex items-center gap-1"
            >
              {t.details} <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Card 2: Low Stock */}
        <div className="bg-white rounded-2xl p-5 border border-amber-200/80 shadow-sm hover:shadow-md transition-shadow bg-amber-50/20">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-700 uppercase tracking-wider">
              {t.dashLowStockCard}
            </span>
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-extrabold text-amber-600">
              {loading ? '-' : stats?.lowStockItems ?? 0}
            </div>
            <p className="text-xs text-amber-700/80 mt-1">{t.dashLowStockDesc}</p>
          </div>
          <div className="mt-4 pt-3 border-t border-amber-100">
            <button
              onClick={() => onSelectTab('products', undefined, 'low_stock')}
              className="text-xs font-semibold text-amber-700 hover:text-amber-800 inline-flex items-center gap-1"
            >
              {t.dashCheckStock} <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Card 3: Out of Stock */}
        <div className="bg-white rounded-2xl p-5 border border-rose-200/80 shadow-sm hover:shadow-md transition-shadow bg-rose-50/20">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-rose-700 uppercase tracking-wider">
              {t.dashOutOfStockCard}
            </span>
            <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center">
              <XCircle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-extrabold text-rose-600">
              {loading ? '-' : stats?.outOfStockItems ?? 0}
            </div>
            <p className="text-xs text-rose-700/80 mt-1">{t.dashOutOfStockDesc}</p>
          </div>
          <div className="mt-4 pt-3 border-t border-rose-100">
            <button
              onClick={() => onSelectTab('products', undefined, 'out_of_stock')}
              className="text-xs font-semibold text-rose-700 hover:text-rose-800 inline-flex items-center gap-1"
            >
              {t.dashViewOutOfStock} <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Card 4: Pending Adjustments */}
        <div className="bg-white rounded-2xl p-5 border border-indigo-200/80 shadow-sm hover:shadow-md transition-shadow bg-indigo-50/20">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-indigo-700 uppercase tracking-wider">
              {t.dashPendingAdjustments}
            </span>
            <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
              <ClipboardList className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-extrabold text-indigo-600">
              {loading ? '-' : stats?.pendingAdjustments ?? 0}
            </div>
            <p className="text-xs text-indigo-700/80 mt-1">{t.dashPendingAdjustmentsDesc}</p>
          </div>
          <div className="mt-4 pt-3 border-t border-indigo-100">
            <button
              onClick={() => onSelectTab('adjustments')}
              className="text-xs font-semibold text-indigo-700 hover:text-indigo-800 inline-flex items-center gap-1"
            >
              {t.dashGoToAdjustments} <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Analytics & Charts Section (Real Database Data) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Chart 1: Inflow vs Outflow (7-Day Bar Chart) */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-sky-600" />
                  <span>{t.dashStockMovementsTitle}</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {t.dashInflowOutflowDesc}
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs font-semibold">
                <span className="flex items-center gap-1.5 text-slate-600">
                  <span className="w-3 h-3 rounded-md bg-teal-500"></span>
                  <span>{t.dashReceipts}: {stats?.dailyMovements?.reduce((acc, d) => acc + d.receipts, 0).toFixed(0) ?? '0'} {t.itemsUnit}</span>
                </span>
                <span className="flex items-center gap-1.5 text-slate-600">
                  <span className="w-3 h-3 rounded-md bg-rose-500"></span>
                  <span>{t.dashIssues}: {stats?.dailyMovements?.reduce((acc, d) => acc + d.issues, 0).toFixed(0) ?? '0'} {t.itemsUnit}</span>
                </span>
              </div>
            </div>

            {/* Daily Bars */}
            <div className="pt-6">
              <div className="h-56 w-full flex items-end justify-between gap-2 sm:gap-4 px-2">
                {stats?.dailyMovements && stats.dailyMovements.length > 0 ? (
                  (() => {
                    const maxVal = Math.max(
                      ...(stats.dailyMovements.flatMap((d) => [d.receipts, d.issues])),
                      10,
                    );
                    return stats.dailyMovements.map((d, idx) => {
                      const receiptH = d.receipts > 0 ? Math.max(8, (d.receipts / maxVal) * 100) : 0;
                      const issueH = d.issues > 0 ? Math.max(8, (d.issues / maxVal) * 100) : 0;

                      return (
                        <div key={d.date} className="flex-1 flex flex-col items-center gap-2 group">
                          <div className="w-full flex items-end justify-center gap-1.5 h-44 relative">
                            {/* Receipt Bar */}
                            <div
                              className="w-4 sm:w-7 bg-teal-500 hover:bg-teal-400 rounded-t-md transition-all relative cursor-pointer"
                              style={{ height: `${receiptH}%` }}
                            >
                              <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] px-2 py-0.5 rounded shadow pointer-events-none whitespace-nowrap z-20">
                                {t.dashReceipts}: {d.receipts} {t.itemsUnit}
                              </div>
                            </div>
                            {/* Issue Bar */}
                            <div
                              className="w-4 sm:w-7 bg-rose-500 hover:bg-rose-400 rounded-t-md transition-all relative cursor-pointer"
                              style={{ height: `${issueH}%` }}
                            >
                              <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] px-2 py-0.5 rounded shadow pointer-events-none whitespace-nowrap z-20">
                                {t.dashIssues}: {d.issues} {t.itemsUnit}
                              </div>
                            </div>
                          </div>
                          <span className={`text-[11px] whitespace-nowrap ${idx === stats.dailyMovements!.length - 1 ? 'font-bold text-sky-600' : 'text-slate-500'}`}>
                            {d.label}
                          </span>
                        </div>
                      );
                    });
                  })()
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">
                    {t.dashNoMovement}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>{t.dashRealtimeNote}</span>
            <span className="font-semibold text-sky-600">{t.dashDailyAnalysis}</span>
          </div>
        </div>

        {/* Chart 2: Stock Health (Donut Chart) */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <div className="pb-3 border-b border-slate-100">
              <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <PieChart className="w-5 h-5 text-emerald-600" />
                <span>{t.dashStockHealthTitle}</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">{t.dashStockHealthDesc}</p>
            </div>

            {/* Donut SVG */}
            {(() => {
              const total = stats?.totalItems || 0;
              const low = stats?.lowStockItems || 0;
              const out = stats?.outOfStockItems || 0;
              const normal = stats?.normalStockItems ?? Math.max(0, total - low - out);
              const circumference = 251.327; // 2 * pi * 40

              const safeTotal = total > 0 ? total : 1;
              const normalLen = (normal / safeTotal) * circumference;
              const lowLen = (low / safeTotal) * circumference;
              const outLen = (out / safeTotal) * circumference;

              const normalPct = total > 0 ? Math.round((normal / total) * 100) : 0;
              const lowPct = total > 0 ? Math.round((low / total) * 100) : 0;
              const outPct = total > 0 ? Math.round((out / total) * 100) : 0;

              return (
                <div>
                  <div className="py-5 flex flex-col items-center justify-center relative">
                    <svg className="w-40 h-40 transform -rotate-90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="40" fill="transparent" stroke="#F1F5F9" strokeWidth="12" />
                      {normal > 0 && (
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          fill="transparent"
                          stroke="#10B981"
                          strokeWidth="12"
                          strokeDasharray={`${normalLen} ${circumference}`}
                          strokeDashoffset="0"
                          strokeLinecap="round"
                        />
                      )}
                      {low > 0 && (
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          fill="transparent"
                          stroke="#F59E0B"
                          strokeWidth="12"
                          strokeDasharray={`${lowLen} ${circumference}`}
                          strokeDashoffset={`${-normalLen}`}
                          strokeLinecap="round"
                        />
                      )}
                      {out > 0 && (
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          fill="transparent"
                          stroke="#F43F5E"
                          strokeWidth="12"
                          strokeDasharray={`${outLen} ${circumference}`}
                          strokeDashoffset={`${-(normalLen + lowLen)}`}
                          strokeLinecap="round"
                        />
                      )}
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="text-2xl font-black text-slate-800 font-mono">{total}</span>
                      <span className="text-[11px] font-medium text-slate-400">{t.dashTotalProducts}</span>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between p-2 rounded-xl bg-emerald-50/70 border border-emerald-100">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                        <span className="font-medium text-emerald-900">{t.dashNormalStock}</span>
                      </div>
                      <span className="font-mono font-bold text-emerald-800">{normal} {t.itemsUnit} ({normalPct}%)</span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-xl bg-amber-50/70 border border-amber-100">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                        <span className="font-medium text-amber-900">{t.dashLowStock}</span>
                      </div>
                      <span className="font-mono font-bold text-amber-800">{low} {t.itemsUnit} ({lowPct}%)</span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-xl bg-rose-50/70 border border-rose-100">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                        <span className="font-medium text-rose-900">{t.dashOutOfStock}</span>
                      </div>
                      <span className="font-mono font-bold text-rose-800">{out} {t.itemsUnit} ({outPct}%)</span>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>

      </div>

      {/* Analytics Section 2: Fast-Moving Items & Stock Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Chart 3: Top 5 Fast-Moving Items */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-purple-600" />
                <span>{t.dashFastMovingTitle}</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">{t.dashFastMovingSubtitle}</p>
            </div>
            <span className="text-xs font-semibold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-lg">{t.dashAllHistory}</span>
          </div>

          <div className="mt-5 space-y-4">
            {stats?.topFastMovingItems && stats.topFastMovingItems.length > 0 ? (
              (() => {
                const maxMovement = Math.max(...stats.topFastMovingItems.map((i) => i.totalQuantity), 1);
                return stats.topFastMovingItems.map((item, idx) => {
                  const pct = Math.max(8, (item.totalQuantity / maxMovement) * 100);
                  const isOut = item.remainingStock <= 0;

                  return (
                    <div key={item.id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-800 truncate max-w-[280px]">
                          {idx + 1}. {item.partName} {item.partNo ? `(${item.partNo})` : ''}
                        </span>
                        <div className="text-right whitespace-nowrap font-mono text-[11px]">
                          <span className="font-bold text-purple-700">{item.totalQuantity} {item.unitAbbreviation || t.itemsUnit}</span>
                          <span className="text-slate-400 mx-1">|</span>
                          <span className={isOut ? 'text-rose-600 font-bold' : 'text-slate-500'}>
                            {t.dashRemaining} {item.remainingStock}
                          </span>
                        </div>
                      </div>
                      <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                        <div
                          className="bg-purple-600 h-full rounded-full transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                });
              })()
            ) : (
              <div className="py-8 text-center text-slate-400 text-xs">
                {t.dashNoMovementSystem}
              </div>
            )}
          </div>
        </div>

        {/* Chart 4: Warehouse & Category Distribution */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <Building2 className="w-5 h-5 text-sky-600" />
                <span>{t.dashWarehouseDistTitle}</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">{t.dashCategoryDistTitle}</p>
            </div>
            <span className="text-xs font-semibold text-sky-700 bg-sky-50 px-2.5 py-1 rounded-lg">{t.dashWarehouseReal}</span>
          </div>

          <div className="mt-4 space-y-4">
            {/* Warehouses list */}
            {stats?.warehouseDistribution && stats.warehouseDistribution.length > 0 && (
              <div className="space-y-2.5">
                <div className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-sky-600" />
                  <span>{t.dashWarehouseDistTitle} ({stats.warehouseDistribution.length})</span>
                </div>
                {stats.warehouseDistribution.map((w) => (
                  <div key={w.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-slate-800">{w.name}</div>
                      <div className="text-[11px] text-slate-500">{w.itemCount} {t.dashStoredItems}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold font-mono text-sky-700">{w.totalQuantity.toLocaleString()} {t.itemsUnit}</div>
                      <div className="text-[10px] text-slate-400">{t.dashTotalOnHand}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Top Categories */}
            {stats?.categoryDistribution && stats.categoryDistribution.length > 0 && (
              <div className="pt-2 border-t border-slate-100 space-y-2">
                <div className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-indigo-600" />
                  <span>{t.dashMainCategories}</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {stats.categoryDistribution.slice(0, 4).map((c) => (
                    <div key={c.categoryName} className="p-2.5 rounded-lg bg-indigo-50/50 border border-indigo-100/60">
                      <div className="font-semibold text-slate-800 truncate" title={c.categoryName}>
                        {c.categoryName}
                      </div>
                      <div className="text-[11px] text-indigo-700 font-mono mt-0.5">
                        {c.itemCount} {t.itemsUnit} ({c.totalQuantity} {t.itemsUnit})
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Quick Access Shortcuts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          onClick={() => onSelectTab('products')}
          className="group text-left p-5 bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:border-sky-300 hover:shadow-md transition-all flex items-center gap-4"
        >
          <div className="w-12 h-12 rounded-xl bg-sky-50 text-sky-600 group-hover:bg-sky-600 group-hover:text-white transition-colors flex items-center justify-center">
            <Boxes className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800 group-hover:text-sky-600 transition-colors">
              {t.dashSparesCard}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {t.dashSparesCardDesc}
            </p>
          </div>
        </button>

        <button
          onClick={() => onSelectTab('adjustments')}
          className="group text-left p-5 bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:border-indigo-300 hover:shadow-md transition-all flex items-center gap-4"
        >
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors flex items-center justify-center">
            <ClipboardList className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">
              {t.dashAdjustmentCard}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {t.dashAdjustmentCardDesc}
            </p>
          </div>
        </button>

        <button
          onClick={handleExport}
          className="group text-left p-5 bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:border-emerald-300 hover:shadow-md transition-all flex items-center gap-4"
        >
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors flex items-center justify-center">
            <Download className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800 group-hover:text-emerald-600 transition-colors">
              {t.dashDownloadExcelCard}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {t.dashDownloadExcelCardDesc}
            </p>
          </div>
        </button>
      </div>

      {/* Recent Movements Section (Stock Card Feed) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <History className="w-5 h-5 text-sky-600" />
              <span>{t.dashRecentMovements}</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {t.dashRecentMovementsDesc}
            </p>
          </div>
          <button
            onClick={() => onSelectTab('movements')}
            className="text-xs font-semibold text-sky-600 hover:text-sky-700 flex items-center gap-1"
          >
            <span>{t.dashViewAllMovements}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {loading ? (
          <div className="p-8 text-center text-slate-400 text-sm flex flex-col items-center gap-2">
            <RefreshCw className="w-5 h-5 animate-spin text-sky-500" />
            <span>{t.dashLoadingMovements}</span>
          </div>
        ) : !stats?.recentMovements || stats.recentMovements.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-sm">
            {t.dashNoMovementsTable}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/80 text-slate-600">
                  <th className="py-3 px-4 font-semibold whitespace-nowrap min-w-[130px]">{t.dashColDateTime}</th>
                  <th className="py-3 px-4 font-semibold whitespace-nowrap min-w-[120px]">{t.dashColType}</th>
                  <th className="py-3 px-4 font-semibold min-w-[220px]">{t.dashColItem}</th>
                  <th className="py-3 px-4 font-semibold whitespace-nowrap min-w-[140px]">{t.dashColWarehouse}</th>
                  <th className="py-3 px-4 font-semibold text-right whitespace-nowrap min-w-[100px]">{t.dashColQty}</th>
                  <th className="py-3 px-4 font-semibold whitespace-nowrap min-w-[120px]">{t.dashColPerformer}</th>
                  <th className="py-3 px-4 font-semibold min-w-[160px]">{t.dashColNotes}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stats.recentMovements.map((m: StockMovementItem) => {
                  const badge = formatMovementType(m.movementType);
                  const isPositive = Number(m.quantity) > 0;
                  return (
                    <tr key={m.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3 px-4 text-slate-500 whitespace-nowrap font-mono">
                        {new Date(m.createdAt).toLocaleString(locale, {
                          dateStyle: 'short',
                          timeStyle: 'short',
                        })}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className={`inline-flex items-center justify-center px-2.5 py-1 rounded-full border text-[11px] font-semibold whitespace-nowrap leading-none ${badge.bg}`}>
                          {badge.label}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-800 leading-snug">{m.partName}</div>
                        {m.partNo && <div className="text-[11px] text-slate-400 mt-0.5 font-mono">P/N: {m.partNo}</div>}
                      </td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">{m.warehouseName}</td>
                      <td className="py-3 px-4 text-right whitespace-nowrap font-mono font-semibold">
                        <span className={isPositive ? 'text-emerald-600' : 'text-rose-600'}>
                          {isPositive ? `+${m.quantity}` : m.quantity}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">{m.performerName || '-'}</td>
                      <td className="py-3 px-4 text-slate-500 max-w-xs truncate">{m.notes || '-'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <IssueStockModal
        isOpen={showIssueModal}
        onClose={() => setShowIssueModal(false)}
        onSuccess={() => {
          fetchStats();
          loadDashboardProducts();
        }}
        products={dashboardProducts}
      />

      <ReceiveStockModal
        isOpen={showReceiveModal}
        onClose={() => setShowReceiveModal(false)}
        onSuccess={() => {
          fetchStats();
          loadDashboardProducts();
        }}
        products={dashboardProducts}
      />
    </div>
  );
};
