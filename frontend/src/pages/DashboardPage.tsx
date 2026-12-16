import React, { useState, useEffect } from 'react';
import { api } from '../lib/api';
import type { DashboardStats, StockMovementItem, Product, PendingRequisitionSummary } from '../types';
import type { ActiveTab } from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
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
  FileText,
  PackageMinus,
  PackagePlus,
  BarChart3,
  PieChart,
  TrendingUp,
  Building2,
  Tag,
  Clock,
  RotateCcw,
} from 'lucide-react';
import { IssueStockModal } from '../components/IssueStockModal';
import { ReceiveStockModal } from '../components/ReceiveStockModal';
import { ReturnStockModal } from '../components/ReturnStockModal';

interface DashboardPageProps {
  onSelectTab: (
    tab: ActiveTab,
    query?: string,
    statusFilter?: 'all' | 'normal' | 'low_stock' | 'out_of_stock',
  ) => void;
}

function formatMonthLabel(ym: string, localeStr: string): string {
  const parts = ym.split('-').map(Number);
  if (parts.length !== 2 || Number.isNaN(parts[0]) || Number.isNaN(parts[1])) {
    return ym;
  }
  return new Date(Date.UTC(parts[0], parts[1] - 1, 15)).toLocaleDateString(localeStr, {
    month: 'short',
    year: '2-digit',
    timeZone: 'UTC',
  });
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onSelectTab }) => {
  const { user, hasPermission } = useAuth();
  const { t, locale } = useLanguage();
  const { showToast } = useToast();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [barcodeSearch, setBarcodeSearch] = useState('');
  const [chartPeriod, setChartPeriod] = useState<'daily' | 'monthly6' | 'monthly12'>('daily');
  const [printedAt, setPrintedAt] = useState<string>('');

  const [showIssueModal, setShowIssueModal] = useState(false);
  const [showReceiveModal, setShowReceiveModal] = useState(false);
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [dashboardProducts, setDashboardProducts] = useState<Product[]>([]);
  const [urgentReturns, setUrgentReturns] = useState<PendingRequisitionSummary[]>([]);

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
      const res = await api.searchProducts({ limit: 100, offset: 0, status: 'active' });
      setDashboardProducts(res.items);
    } catch {
      // ignore
    }
  };

  const loadUrgentReturns = async () => {
    try {
      const res = await api.getPendingRequisitions();
      const urgent = res.requisitions
        .filter((r) => Boolean(r.expectedReturnDate) && (r.isOverdue || r.daysDiff === 0))
        .sort((a, b) => b.daysDiff - a.daysDiff);
      setUrgentReturns(urgent);
    } catch {
      setUrgentReturns([]);
    }
  };

  useEffect(() => {
    fetchStats();
    loadDashboardProducts();
    loadUrgentReturns();
  }, []);

  const handleExport = async () => {
    try {
      setExporting(true);
      await api.downloadStockExcel();
      showToast({ type: 'success', title: t.prodToastExportSuccess });
    } catch (err: unknown) {
      showToast({ type: 'error', title: err instanceof Error ? err.message : t.error });
    } finally {
      setExporting(false);
    }
  };

  const activePeriodLabel =
    chartPeriod === 'daily'
      ? t.dashPeriodDaily
      : chartPeriod === 'monthly6'
      ? t.dashPeriodMonthly6
      : t.dashPeriodMonthly12;

  const handleExportPdf = () => {
    const now = new Date();
    setPrintedAt(now.toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' }));

    const prevTitle = document.title;
    const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
    document.title = `Cirrus_Marine_Dashboard_${chartPeriod}_${ymd}`;

    let restored = false;
    const restoreTitle = () => {
      if (restored) return;
      restored = true;
      document.title = prevTitle;
      window.removeEventListener('afterprint', restoreTitle);
    };
    window.addEventListener('afterprint', restoreTitle);

    requestAnimationFrame(() => {
      window.print();
      window.setTimeout(restoreTitle, 60000);
    });
  };

  const handleBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!barcodeSearch.trim()) return;
    onSelectTab('products', barcodeSearch.trim());
  };

  const formatMovementType = (type: string) => {
    switch (type) {
      case 'receipt':
        return { label: t.movReceipt, bg: 'bg-emerald-50 text-emerald-700 border-emerald-200/80' };
      case 'issue':
      case 'requisition':
        return { label: t.movIssue, bg: 'bg-rose-50 text-rose-700 border-rose-200/80' };
      case 'sale':
        return { label: t.movBadgeSale, bg: 'bg-blue-50 text-blue-700 border-blue-200/80' };
      case 'adjustment':
        return { label: t.movAdjustment, bg: 'bg-sky-50 text-sky-700 border-sky-200/80' };
      case 'transfer_in':
        return { label: t.movTransferIn, bg: 'bg-indigo-50 text-indigo-700 border-indigo-200/80' };
      case 'transfer_out':
        return { label: t.movTransferOut, bg: 'bg-amber-50 text-amber-700 border-amber-200/80' };
      case 'return':
        return { label: t.movReturn, bg: 'bg-teal-50 text-teal-700 border-teal-200/80' };
      case 'disposal':
        return { label: t.movDisposal, bg: 'bg-slate-100 text-slate-700 border-slate-200/80' };
      default:
        return { label: type, bg: 'bg-slate-100 text-slate-700 border-slate-200/80' };
    }
  };

  return (
    <div className="space-y-6 print:px-4 print:py-1 print:space-y-1.5">
      {/* Print-Only Executive Report Header */}
      <div className="hidden print:flex items-center justify-between px-4 py-2 rounded-xl bg-marine-navy text-white">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-400/30 text-sky-300 flex items-center justify-center shrink-0">
            <Anchor className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[9px] font-bold tracking-widest uppercase text-sky-300">
              CIRRUS MARINE • {t.dashFleetBanner}
            </div>
            <h1 className="text-base font-bold text-white font-display leading-tight mt-0.5">
              {t.dashPdfReportTitle}
            </h1>
          </div>
        </div>
        <div className="text-right text-[10px] leading-snug text-slate-300 space-y-0.5 tabular-nums">
          <div>
            <span className="font-semibold text-white">{t.dashPdfGeneratedAt}:</span>{' '}
            {printedAt || new Date().toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' })}
          </div>
          <div>
            <span className="font-semibold text-white">{t.dashPdfGeneratedBy}:</span>{' '}
            {user?.name || user?.email || '-'}
          </div>
          <div>
            <span className="font-semibold text-white">{t.dashPdfChartPeriod}:</span>{' '}
            {activePeriodLabel}
          </div>
        </div>
      </div>

      {/* Minimal Top Command Strip */}
      <div className="bg-white rounded-xl px-5 py-4 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-3 print:hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-marine-navy text-sky-400 flex items-center justify-center shrink-0 shadow-sm">
              <Anchor className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>{t.dashFleetBanner}</span>
              </div>
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 font-display">
                {t.dashTitle}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {hasPermission('inventory.create') && (
              <>
                <button
                  type="button"
                  onClick={() => setShowReceiveModal(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-marine-navy hover:bg-marine-deep text-white font-semibold text-xs sm:text-sm transition-[color,background-color,border-color,box-shadow,transform] shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-1"
                >
                  <PackagePlus className="w-4 h-4 text-teal-400" />
                  <span>{t.prodBtnReceive}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowIssueModal(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200/90 font-semibold text-xs sm:text-sm transition-[color,background-color,border-color,box-shadow,transform] shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-1"
                >
                  <PackageMinus className="w-4 h-4 text-rose-600" />
                  <span>{t.prodBtnIssue}</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={handleExport}
              disabled={exporting}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200/90 font-medium text-xs sm:text-sm transition-[color,background-color,border-color,box-shadow,transform] shadow-sm disabled:opacity-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-1"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              <span>{exporting ? t.loading : t.prodBtnExport}</span>
            </button>
            <button
              type="button"
              onClick={handleExportPdf}
              disabled={loading || !stats}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200/90 font-medium text-xs sm:text-sm transition-[color,background-color,border-color,box-shadow,transform] shadow-sm disabled:opacity-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-1"
            >
              <FileText className="w-4 h-4 text-rose-600" />
              <span>{t.dashBtnExportPdf}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                fetchStats();
                loadUrgentReturns();
              }}
              title={t.refresh}
              aria-label={t.refresh}
              className="h-9 w-9 inline-flex items-center justify-center rounded-lg bg-white hover:bg-slate-50 text-slate-600 border border-slate-200/90 shadow-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-1"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Quick Barcode / SKU Search */}
        <form onSubmit={handleBarcodeSubmit} className="max-w-md pt-3 border-t border-slate-100">
          <div className="flex items-center gap-1.5 bg-slate-50/80 p-1 rounded-lg border border-slate-200/90 focus-within:border-sky-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-sky-500/15 transition-[color,background-color,border-color,box-shadow]">
            <div className="flex items-center pl-2 text-slate-400">
              <Search className="w-3.5 h-3.5" />
            </div>
            <input
              type="text"
              aria-label={t.searchPlaceholder}
              placeholder={t.searchPlaceholder}
              value={barcodeSearch}
              onChange={(e) => setBarcodeSearch(e.target.value)}
              className="w-full bg-transparent px-1 py-1 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-sky-500/40 rounded"
            />
            <button
              type="submit"
              className="px-3 py-1 bg-marine-navy hover:bg-marine-deep text-white text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-1"
            >
              {t.search}
            </button>
          </div>
        </form>
      </div>

      {error && (
        <div role="alert" className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm flex items-center justify-between gap-3 print:hidden">
          <span>{error}</span>
          <button type="button" onClick={fetchStats} className="text-xs font-semibold underline hover:text-rose-900 cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 rounded">
            {t.refresh}
          </button>
        </div>
      )}

      {/* Asymmetric Hero Bento Row: Stock Movements (2/3) + Navy Stock Health & Right Rail Action (1/3) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 print:grid-cols-3 print:gap-2.5">

        {/* Left 2/3: Inflow vs Outflow Hero Bar Chart */}
        {(() => {
          const isMonthly = chartPeriod !== 'daily';
          const activeChartData = isMonthly
            ? (chartPeriod === 'monthly6'
                ? (stats?.monthlyMovements ?? []).slice(-6)
                : (stats?.monthlyMovements ?? [])
              ).map((m) => ({
                key: m.month,
                label: formatMonthLabel(m.month, locale),
                receipts: m.receipts,
                issues: m.issues,
              }))
            : (stats?.dailyMovements ?? []).map((d) => ({
                key: d.date,
                label: d.label,
                receipts: d.receipts,
                issues: d.issues,
              }));

          const totalReceipts = activeChartData.reduce((acc, d) => acc + d.receipts, 0);
          const totalIssues = activeChartData.reduce((acc, d) => acc + d.issues, 0);
          const isDense = chartPeriod === 'monthly12';

          return (
            <div className="lg:col-span-2 bg-white rounded-xl p-6 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col justify-between print:col-span-2 print-avoid-break print:p-3">
              <div>
                <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 pb-4 border-b border-slate-100 print:pb-2">
                  <div>
                    <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 print:text-sm">
                      <BarChart3 className="w-4 h-4 text-sky-600" />
                      <span>{t.dashStockMovementsTitle}</span>
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5 print:text-[10px]">
                      {isMonthly ? t.dashInflowOutflowMonthlyDesc : t.dashInflowOutflowDesc}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between xl:justify-end gap-3 print:gap-2">
                    {/* Period Selector Pills */}
                    <div
                      role="group"
                      aria-label={t.dashPdfChartPeriod}
                      className="bg-slate-100 p-1 rounded-lg inline-flex items-center gap-0.5 print:hidden"
                    >
                      {([
                        { id: 'daily', label: t.dashPeriodDaily },
                        { id: 'monthly6', label: t.dashPeriodMonthly6 },
                        { id: 'monthly12', label: t.dashPeriodMonthly12 },
                      ] as const).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={chartPeriod === opt.id}
                          onClick={() => setChartPeriod(opt.id)}
                          className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-[color,background-color,box-shadow] cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-1 ${
                            chartPeriod === opt.id
                              ? 'bg-white text-slate-900 shadow-sm'
                              : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                    <span className="hidden print:inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-semibold">
                      {activePeriodLabel}
                    </span>

                    <div className="flex items-center gap-4 text-xs font-semibold tabular-nums print:gap-2.5 print:text-[10px]">
                      <span className="flex items-center gap-1.5 text-slate-600">
                        <span className="w-2.5 h-2.5 rounded-sm bg-teal-500"></span>
                        <span>{t.dashReceipts}: {totalReceipts.toLocaleString(locale, { maximumFractionDigits: 2 })} {t.itemsUnit}</span>
                      </span>
                      <span className="flex items-center gap-1.5 text-slate-600">
                        <span className="w-2.5 h-2.5 rounded-sm bg-rose-500"></span>
                        <span>{t.dashIssues}: {totalIssues.toLocaleString(locale, { maximumFractionDigits: 2 })} {t.itemsUnit}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Movement Bars */}
                <div className="pt-12 overflow-x-auto overflow-y-hidden print:pt-3.5 print:overflow-visible">
                  {(() => {
                    const rawMax = Math.max(
                      ...activeChartData.flatMap((d) => [d.receipts, d.issues]),
                      4,
                    );
                    const roughStep = rawMax / 4;
                    const magnitude = Math.pow(10, Math.floor(Math.log10(roughStep)));
                    const normalized = roughStep / magnitude;
                    const niceNormalized =
                      normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 2.5 ? 2.5 : normalized <= 5 ? 5 : 10;
                    const step = Math.max(1, Math.ceil(niceNormalized * magnitude));
                    const maxVal = step * 4;
                    const yTicks = [maxVal, step * 3, step * 2, step, 0];

                    return (
                      // 21st-review-disable-next-line responsive-min-width -- Intentional horizontal scroll inside overflow-x-auto for 12-month chart legibility
                      <div className={`flex items-stretch gap-1 ${isDense ? 'min-w-[560px] print:min-w-0' : 'w-full'}`}>
                        {/* Y-Axis Scale Labels */}
                        <div className="w-8 sm:w-10 pr-1.5 flex flex-col justify-between items-end pb-8 text-[10px] font-mono text-slate-500 tabular-nums select-none shrink-0 print:w-7 print:pb-5 print:text-[8px]">
                          {yTicks.map((tick, i) => (
                            <span key={i} className="leading-none">
                              {tick.toLocaleString(locale, { maximumFractionDigits: 0 })}
                            </span>
                          ))}
                        </div>

                        <div className="relative flex-1 min-w-0">
                          {/* Subtle dashed gridlines */}
                          <div className="absolute inset-x-2 top-0 bottom-8 flex flex-col justify-between pointer-events-none print:bottom-5">
                            <div className="border-b border-dashed border-slate-200/70 w-full" />
                            <div className="border-b border-dashed border-slate-200/70 w-full" />
                            <div className="border-b border-dashed border-slate-200/70 w-full" />
                            <div className="border-b border-dashed border-slate-200/70 w-full" />
                            <div className="border-b border-slate-200 w-full" />
                          </div>

                          <div className="h-56 print:h-28 w-full flex items-end justify-between gap-1.5 sm:gap-2 print:gap-1 px-2 print:px-0 relative z-10">
                            {activeChartData.length > 0 ? (
                              activeChartData.map((d, idx) => {
                                const receiptH = d.receipts > 0 ? Math.max(8, (d.receipts / maxVal) * 100) : 0;
                                const issueH = d.issues > 0 ? Math.max(8, (d.issues / maxVal) * 100) : 0;
                                const netVal = d.receipts - d.issues;

                                return (
                                  <div
                                    key={d.key}
                                    tabIndex={0}
                                    role="group"
                                    aria-label={`${d.label}: ${t.dashReceipts} ${d.receipts.toLocaleString(locale, { maximumFractionDigits: 1 })}, ${t.dashIssues} ${d.issues.toLocaleString(locale, { maximumFractionDigits: 1 })}`}
                                    className="flex-1 flex flex-col items-center gap-2 print:gap-1 group min-w-0 relative rounded-lg hover:bg-slate-50/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 transition-colors print:hover:bg-transparent"
                                  >
                                    {/* Unified Hover / Focus Tooltip */}
                                    <div
                                      className={`opacity-0 group-hover:opacity-100 group-focus:opacity-100 group-focus-within:opacity-100 transition-opacity pointer-events-none absolute -top-11 ${
                                        idx === 0
                                          ? 'left-0'
                                          : idx === activeChartData.length - 1
                                          ? 'right-0'
                                          : 'left-1/2 -translate-x-1/2'
                                      } bg-slate-900/95 text-white text-[10px] px-2.5 py-1.5 rounded-lg shadow-lg whitespace-nowrap z-30 tabular-nums print:hidden`}
                                    >
                                      <div className="font-semibold text-sky-300 mb-0.5">{d.label}</div>
                                      <div className="flex items-center gap-2">
                                        <span className="text-emerald-300">+{d.receipts.toLocaleString(locale, { maximumFractionDigits: 1 })}</span>
                                        <span className="text-rose-300">-{d.issues.toLocaleString(locale, { maximumFractionDigits: 1 })}</span>
                                        <span className="text-slate-300 border-l border-slate-700 pl-2">
                                          {t.dashNetMovement}: {netVal >= 0 ? '+' : ''}
                                          {netVal.toLocaleString(locale, { maximumFractionDigits: 1 })}
                                        </span>
                                      </div>
                                    </div>

                                    <div className={`w-full flex items-end justify-center ${isDense ? 'gap-1 print:gap-0.5' : 'gap-1.5 print:gap-1'} h-44 print:h-24 relative`}>
                                      {/* Receipt Bar */}
                                      <div
                                        className={`${isDense ? 'w-3 sm:w-4 print:w-2' : 'w-4 sm:w-6 print:w-3.5'} bg-teal-500 group-hover:bg-teal-400 rounded-t-md transition-[height,background-color] duration-500 ease-out animate-bar-rise relative`}
                                        style={{ height: `${receiptH}%`, animationDelay: `${Math.min(idx * 30, 240)}ms` }}
                                      >
                                        {d.receipts > 0 && (
                                          <span className="hidden print:block text-[8px] font-mono font-semibold text-teal-800 absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap tabular-nums">
                                            {d.receipts.toLocaleString(locale, { maximumFractionDigits: 1 })}
                                          </span>
                                        )}
                                      </div>
                                      {/* Issue Bar */}
                                      <div
                                        className={`${isDense ? 'w-3 sm:w-4 print:w-2' : 'w-4 sm:w-6 print:w-3.5'} bg-rose-500 group-hover:bg-rose-400 rounded-t-md transition-[height,background-color] duration-500 ease-out animate-bar-rise relative`}
                                        style={{ height: `${issueH}%`, animationDelay: `${Math.min(idx * 30 + 40, 280)}ms` }}
                                      >
                                        {d.issues > 0 && (
                                          <span className="hidden print:block text-[8px] font-mono font-semibold text-rose-800 absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap tabular-nums">
                                            {d.issues.toLocaleString(locale, { maximumFractionDigits: 1 })}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                    <span className={`text-[11px] print:text-[9px] whitespace-nowrap tabular-nums ${idx === activeChartData.length - 1 ? 'font-bold text-sky-600' : 'text-slate-500'}`}>
                                      {d.label}
                                    </span>
                                  </div>
                                );
                              })
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-slate-500 text-xs">
                                {t.dashNoMovement}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 print:mt-2 print:pt-1.5 print:text-[9px]">
                <span>{t.dashRealtimeNote}</span>
                <span className="font-semibold text-sky-600">{isMonthly ? t.dashMonthlyAnalysis : t.dashDailyAnalysis}</span>
              </div>
            </div>
          );
        })()}

        {/* Right 1/3: Navy Stock Health Hero Card + Right Rail Action / Urgent Returns */}
        <div className="flex flex-col gap-4 print:gap-2">
          {/* Card A: Navy Stock Health Hero */}
          {(() => {
            const total = stats?.totalItems || 0;
            const low = stats?.lowStockItems || 0;
            const out = stats?.outOfStockItems || 0;
            const normal = stats?.normalStockItems ?? Math.max(0, total - low - out);
            const safeTotal = total > 0 ? total : 1;

            const normalPct = total > 0 ? Math.round((normal / total) * 100) : 0;
            const lowPct = total > 0 ? Math.round((low / total) * 100) : 0;
            const outPct = total > 0 ? Math.round((out / total) * 100) : 0;

            return (
              <div className="bg-white rounded-xl p-5 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex-1 flex flex-col justify-between print-avoid-break print:p-3">
                <div>
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 print:pb-1.5">
                    <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 print:text-xs">
                      <PieChart className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{t.dashStockHealthTitle}</span>
                    </h2>
                    <span className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 whitespace-nowrap shrink-0 tabular-nums print:text-[9px]">
                      {total.toLocaleString(locale)} {t.itemsUnit}
                    </span>
                  </div>

                  <div className="mt-4 print:mt-2">
                    <div className="flex items-baseline gap-2.5">
                      {loading ? (
                        <div className="h-9 w-24 skeleton" />
                      ) : (
                        <>
                          <span className="text-3xl sm:text-4xl font-bold font-display tabular-nums text-slate-900 leading-none print:text-xl">
                            {normalPct}%
                          </span>
                          <span className="text-xs text-slate-600 font-medium">{t.dashNormalStock}</span>
                        </>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1.5 print:text-[9px] print:mt-0.5">
                      {t.dashStockHealthDesc}
                    </p>

                    {/* Segmented Horizontal Health Bar */}
                    <div className="mt-3.5 h-2.5 w-full rounded-full bg-slate-100 overflow-hidden flex gap-0.5 print:mt-2 print:h-2">
                      {normal > 0 && (
                        <div
                          className="h-full bg-emerald-500 transition-[width]"
                          style={{ width: `${(normal / safeTotal) * 100}%` }}
                        />
                      )}
                      {low > 0 && (
                        <div
                          className="h-full bg-amber-500 transition-[width]"
                          style={{ width: `${(low / safeTotal) * 100}%` }}
                        />
                      )}
                      {out > 0 && (
                        <div
                          className="h-full bg-rose-500 transition-[width]"
                          style={{ width: `${(out / safeTotal) * 100}%` }}
                        />
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-4 space-y-1.5 text-xs print:mt-2 print:space-y-1 print:text-[10px]">
                  <button
                    type="button"
                    onClick={() => onSelectTab('products', undefined, 'normal')}
                    className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-50/80 hover:bg-slate-100/80 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 print:bg-transparent print:px-1.5 print:py-0.5"
                  >
                    <span className="flex items-center gap-2 text-slate-700 font-medium">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      <span>{t.dashNormalStock}</span>
                    </span>
                    <span className="font-mono font-semibold text-slate-800 tabular-nums">
                      {normal} {t.itemsUnit} ({normalPct}%)
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectTab('products', undefined, 'low_stock')}
                    className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-amber-50/50 hover:bg-amber-50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 print:bg-transparent print:px-1.5 print:py-0.5"
                  >
                    <span className="flex items-center gap-2 text-slate-700 font-medium">
                      <span className="w-2 h-2 rounded-full bg-amber-500" />
                      <span>{t.dashLowStock}</span>
                    </span>
                    <span className="font-mono font-semibold text-amber-700 tabular-nums">
                      {low} {t.itemsUnit} ({lowPct}%)
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectTab('products', undefined, 'out_of_stock')}
                    className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-rose-50/50 hover:bg-rose-50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 print:bg-transparent print:px-1.5 print:py-0.5"
                  >
                    <span className="flex items-center gap-2 text-slate-700 font-medium">
                      <span className="w-2 h-2 rounded-full bg-rose-500" />
                      <span>{t.dashOutOfStock}</span>
                    </span>
                    <span className="font-mono font-semibold text-rose-700 tabular-nums">
                      {out} {t.itemsUnit} ({outPct}%)
                    </span>
                  </button>
                </div>
              </div>
            );
          })()}

          {/* Card B: Right Rail Urgent Returns (when active) or Quick Access */}
          {urgentReturns.length > 0 ? (() => {
            const overdueCount = urgentReturns.filter((r) => r.isOverdue).length;
            const dueTodayCount = urgentReturns.filter((r) => !r.isOverdue && r.daysDiff === 0).length;
            const hasOverdue = overdueCount > 0;
            return (
              <div
                className={`rounded-xl p-4 border shadow-sm print:hidden space-y-3 ${
                  hasOverdue
                    ? 'bg-rose-50/90 border-rose-200/90 text-rose-950'
                    : 'bg-amber-50/90 border-amber-200/90 text-amber-950'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      hasOverdue
                        ? 'bg-rose-100 text-rose-600 border border-rose-200/80'
                        : 'bg-amber-100 text-amber-600 border border-amber-200/80'
                    }`}
                  >
                    <Clock className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-xs font-bold leading-snug">{t.dashUrgentReturnTitle}</h2>
                    <div className="flex flex-wrap items-center gap-1.5 mt-1">
                      {overdueCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-600 text-white tabular-nums">
                          {t.dashUrgentOverdueBadge.replace('{count}', String(overdueCount))}
                        </span>
                      )}
                      {dueTodayCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-white tabular-nums">
                          {t.dashUrgentDueTodayBadge.replace('{count}', String(dueTodayCount))}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  {urgentReturns.slice(0, 2).map((r) => {
                    const remainQty = r.items.reduce((sum, it) => sum + Number(it.remainingQuantity || 0), 0);
                    return (
                      <div
                        key={r.id}
                        className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white/90 border border-slate-200/80 text-[11px] text-slate-700"
                      >
                        <div className="truncate">
                          <span className="font-mono font-bold text-slate-900">{r.requisitionNo}</span>
                          <span className="mx-1">•</span>
                          <span>{r.borrowerName}</span>
                          <span className="text-slate-500 ml-1">({remainQty} {t.unitPieces})</span>
                        </div>
                        <span className={`shrink-0 ${r.isOverdue ? 'text-rose-600 font-bold' : 'text-amber-600 font-semibold'}`}>
                          {r.isOverdue
                            ? t.dashUrgentOverdueDays.replace('{days}', String(r.daysDiff))
                            : t.dashUrgentToday}
                        </span>
                      </div>
                    );
                  })}
                  {urgentReturns.length > 2 && (
                    <div className="text-[11px] font-medium opacity-80 px-1">
                      {t.dashUrgentMoreCount.replace('{count}', String(urgentReturns.length - 2))}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  {hasPermission('inventory.create') && (
                    <button
                      type="button"
                      onClick={() => setShowReturnModal(true)}
                      className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-1 ${
                        hasOverdue ? 'bg-rose-600 hover:bg-rose-700' : 'bg-amber-600 hover:bg-amber-700'
                      }`}
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{t.dashUrgentRecordReturn}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onSelectTab('requests')}
                    className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200/90 text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-1"
                  >
                    <span>{t.dashUrgentViewAll}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })() : (
            <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-2 print:hidden">
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider px-1">
                {t.cmdSectionQuickActions}
              </div>
              <button
                type="button"
                onClick={() => onSelectTab('products')}
                className="group w-full text-left px-2.5 py-2 rounded-lg hover:bg-slate-50 transition-colors flex items-center justify-between gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200/70 text-sky-600 group-hover:bg-marine-navy group-hover:text-white group-hover:border-marine-navy transition-colors flex items-center justify-center shrink-0">
                    <Boxes className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-800 truncate">{t.dashSparesCard}</div>
                    <div className="text-[11px] text-slate-500 truncate">{t.dashSparesCardDesc}</div>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-600 group-hover:translate-x-0.5 transition-[color,transform] shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => onSelectTab('adjustments')}
                className="group w-full text-left px-2.5 py-2 rounded-lg hover:bg-slate-50 transition-colors flex items-center justify-between gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200/70 text-indigo-600 group-hover:bg-marine-navy group-hover:text-white group-hover:border-marine-navy transition-colors flex items-center justify-center shrink-0">
                    <ClipboardList className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-800 truncate">{t.dashAdjustmentCard}</div>
                    <div className="text-[11px] text-slate-500 truncate">{t.dashAdjustmentCardDesc}</div>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-600 group-hover:translate-x-0.5 transition-[color,transform] shrink-0" />
              </button>

              <button
                type="button"
                onClick={handleExport}
                disabled={exporting}
                className="group w-full text-left px-2.5 py-2 rounded-lg hover:bg-slate-50 transition-colors flex items-center justify-between gap-3 cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200/70 text-emerald-600 group-hover:bg-marine-navy group-hover:text-white group-hover:border-marine-navy transition-colors flex items-center justify-center shrink-0">
                    <Download className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-800 truncate">{t.dashDownloadExcelCard}</div>
                    <div className="text-[11px] text-slate-500 truncate">{t.dashDownloadExcelCardDesc}</div>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-600 group-hover:translate-x-0.5 transition-[color,transform] shrink-0" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Compact KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 print:grid-cols-4 print:gap-2.5">
        {/* Card 1: Total SKUs */}
        <button
          type="button"
          onClick={() => onSelectTab('products')}
          className="group w-full text-left bg-white rounded-xl p-4 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:border-slate-300 hover:shadow-md hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 transition-[color,background-color,border-color,box-shadow,transform] flex flex-col justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 print-avoid-break print:p-2.5 print:hover:translate-y-0 print:hover:shadow-none"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {t.dashTotalProducts}
            </span>
            <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-600 border border-sky-200/70 flex items-center justify-center shrink-0 print:w-6 print:h-6">
              <Boxes className="w-4 h-4 print:w-3.5 print:h-3.5" />
            </div>
          </div>
          <div className="mt-2.5 flex items-baseline gap-2 print:mt-1.5">
            {loading ? (
              <div className="h-7 w-20 skeleton" />
            ) : (
              <>
                <span className="text-2xl leading-none font-bold text-slate-900 tabular-nums font-display print:text-xl">
                  {stats?.totalItems ?? 0}
                </span>
                <span className="text-xs text-slate-500 font-medium">{t.itemsUnit}</span>
              </>
            )}
          </div>
          <div className="mt-3 pt-2.5 border-t border-slate-100 print:hidden">
            <span className="text-xs font-semibold text-slate-600 group-hover:text-sky-600 inline-flex items-center gap-1 transition-colors">
              {t.details} <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </div>
        </button>

        {/* Card 2: Low Stock */}
        <button
          type="button"
          onClick={() => onSelectTab('products', undefined, 'low_stock')}
          className="group w-full text-left bg-white rounded-xl p-4 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:border-slate-300 hover:shadow-md hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 transition-[color,background-color,border-color,box-shadow,transform] flex flex-col justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 print-avoid-break print:p-2.5 print:hover:translate-y-0 print:hover:shadow-none"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {t.dashLowStockCard}
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 border border-amber-200/70 flex items-center justify-center shrink-0 print:w-6 print:h-6">
              <AlertTriangle className="w-4 h-4 print:w-3.5 print:h-3.5" />
            </div>
          </div>
          <div className="mt-2.5 print:mt-1.5">
            {loading ? (
              <div className="h-7 w-16 skeleton" />
            ) : (
              <div className="flex items-baseline gap-2 flex-wrap">
                <span className={`text-2xl leading-none font-bold tabular-nums font-display print:text-xl ${(stats?.lowStockItems ?? 0) > 0 ? 'text-amber-600' : 'text-slate-900'}`}>
                  {stats?.lowStockItems ?? 0}
                </span>
                {stats && stats.totalItems > 0 && (
                  <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200/70 tabular-nums print:text-[9px]">
                    {Math.round(((stats.lowStockItems ?? 0) / stats.totalItems) * 100)}% {t.dashOfTotalSku}
                  </span>
                )}
              </div>
            )}
            <p className="text-xs text-slate-500 mt-1 print:text-[9px] print:mt-0.5">{t.dashLowStockDesc}</p>
          </div>
          <div className="mt-3 pt-2.5 border-t border-slate-100 print:hidden">
            <span className="text-xs font-semibold text-slate-600 group-hover:text-amber-700 inline-flex items-center gap-1 transition-colors">
              {t.dashCheckStock} <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </div>
        </button>

        {/* Card 3: Out of Stock */}
        <button
          type="button"
          onClick={() => onSelectTab('products', undefined, 'out_of_stock')}
          className="group w-full text-left bg-white rounded-xl p-4 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:border-slate-300 hover:shadow-md hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 transition-[color,background-color,border-color,box-shadow,transform] flex flex-col justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 print-avoid-break print:p-2.5 print:hover:translate-y-0 print:hover:shadow-none"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {t.dashOutOfStockCard}
            </span>
            <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 border border-rose-200/70 flex items-center justify-center shrink-0 print:w-6 print:h-6">
              <XCircle className="w-4 h-4 print:w-3.5 print:h-3.5" />
            </div>
          </div>
          <div className="mt-2.5 print:mt-1.5">
            {loading ? (
              <div className="h-7 w-16 skeleton" />
            ) : (
              <div className="flex items-baseline gap-2 flex-wrap">
                <span className={`text-2xl leading-none font-bold tabular-nums font-display print:text-xl ${(stats?.outOfStockItems ?? 0) > 0 ? 'text-rose-600' : 'text-slate-900'}`}>
                  {stats?.outOfStockItems ?? 0}
                </span>
                {stats && stats.totalItems > 0 && (
                  <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200/70 tabular-nums print:text-[9px]">
                    {Math.round(((stats.outOfStockItems ?? 0) / stats.totalItems) * 100)}% {t.dashOfTotalSku}
                  </span>
                )}
              </div>
            )}
            <p className="text-xs text-slate-500 mt-1 print:text-[9px] print:mt-0.5">{t.dashOutOfStockDesc}</p>
          </div>
          <div className="mt-3 pt-2.5 border-t border-slate-100 print:hidden">
            <span className="text-xs font-semibold text-slate-600 group-hover:text-rose-700 inline-flex items-center gap-1 transition-colors">
              {t.dashViewOutOfStock} <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </div>
        </button>

        {/* Card 4: Pending Adjustments */}
        <button
          type="button"
          onClick={() => onSelectTab('adjustments')}
          className="group w-full text-left bg-white rounded-xl p-4 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:border-slate-300 hover:shadow-md hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 transition-[color,background-color,border-color,box-shadow,transform] flex flex-col justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 print-avoid-break print:p-2.5 print:hover:translate-y-0 print:hover:shadow-none"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {t.dashPendingAdjustments}
            </span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 border border-indigo-200/70 flex items-center justify-center shrink-0 print:w-6 print:h-6">
              <ClipboardList className="w-4 h-4 print:w-3.5 print:h-3.5" />
            </div>
          </div>
          <div className="mt-2.5 print:mt-1.5">
            {loading ? (
              <div className="h-7 w-16 skeleton" />
            ) : (
              <div className="text-2xl leading-none font-bold text-slate-900 tabular-nums font-display print:text-xl">
                {stats?.pendingAdjustments ?? 0}
              </div>
            )}
            <p className="text-xs text-slate-500 mt-1 print:text-[9px] print:mt-0.5">{t.dashPendingAdjustmentsDesc}</p>
          </div>
          <div className="mt-3 pt-2.5 border-t border-slate-100 print:hidden">
            <span className="text-xs font-semibold text-slate-600 group-hover:text-indigo-700 inline-flex items-center gap-1 transition-colors">
              {t.dashGoToAdjustments} <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </div>
        </button>
      </div>

      {/* Analytics Section 2: Fast-Moving Items & Stock Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 print:grid-cols-2 print:gap-2.5">

        {/* Chart 3: Top 5 Fast-Moving Items */}
        <div className="bg-white rounded-xl p-6 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] print-avoid-break print:p-3">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 print:pb-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 print:text-sm">
                <TrendingUp className="w-4 h-4 text-sky-600" />
                <span>{t.dashFastMovingTitle}</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5 print:text-[10px]">{t.dashFastMovingSubtitle}</p>
            </div>
            <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg print:text-[10px] print:px-2 print:py-0.5">{t.dashAllHistory}</span>
          </div>

          <div className="mt-4 space-y-1.5 print:mt-2 print:space-y-1.5">
            {stats?.topFastMovingItems && stats.topFastMovingItems.length > 0 ? (
              (() => {
                const maxMovement = Math.max(...stats.topFastMovingItems.map((i) => i.totalQuantity), 1);
                return stats.topFastMovingItems.map((item, idx) => {
                  const pct = Math.max(8, (item.totalQuantity / maxMovement) * 100);
                  const isOut = item.remainingStock <= 0;
                  const unit = item.unitAbbreviation || t.itemsUnit;
                  const showPartNo = Boolean(
                    item.partNo && !item.partName.toLowerCase().includes(item.partNo.toLowerCase()),
                  );

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectTab('products', item.partNo || item.partName)}
                      className="group w-full text-left block rounded-lg px-2.5 py-2 hover:bg-slate-50/90 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 space-y-1.5 print:px-0 print:py-0 print:rounded-none print:hover:bg-transparent print:space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs print:text-[10px]">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`w-5 h-5 rounded-md font-mono font-bold text-[11px] flex items-center justify-center shrink-0 tabular-nums print:w-4 print:h-4 print:text-[9px] ${
                              idx === 0 ? 'bg-marine-navy text-white' : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <span className="font-semibold text-slate-800 group-hover:text-sky-700 transition-colors truncate">
                            {item.partName}
                          </span>
                          {showPartNo && (
                            <span className="text-[10px] font-mono font-medium text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded shrink-0 print:bg-transparent print:p-0 print:text-[9px]">
                              {item.partNo}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center justify-end gap-2 whitespace-nowrap font-mono text-[11px] tabular-nums shrink-0 print:text-[10px] print:gap-1.5">
                          <span className="font-bold text-sky-700 min-w-[4.5rem] print:min-w-[3.5rem] text-right">
                            {item.totalQuantity.toLocaleString(locale)} {unit}
                          </span>
                          <span className="text-slate-300 select-none">|</span>
                          <span className={`min-w-[6.75rem] print:min-w-[5rem] text-right ${isOut ? 'text-rose-600 font-bold' : 'text-slate-500'}`}>
                            {t.dashRemaining} {item.remainingStock.toLocaleString(locale)} {unit}
                          </span>
                        </div>
                      </div>
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden print:h-1.5">
                        <div
                          className="bg-sky-600 h-full rounded-full transition-[width]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </button>
                  );
                });
              })()
            ) : (
              <div className="py-8 text-center text-slate-500 text-xs">
                {t.dashNoMovementSystem}
              </div>
            )}
          </div>
        </div>

        {/* Chart 4: Warehouse & Category Distribution */}
        <div className="bg-white rounded-xl p-6 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] print-avoid-break print:p-3">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 print:pb-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 print:text-sm">
                <Building2 className="w-4 h-4 text-sky-600" />
                <span>{t.dashWarehouseDistTitle}</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5 print:text-[10px]">{t.dashCategoryDistTitle}</p>
            </div>
            <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg print:text-[10px] print:px-2 print:py-0.5">{t.dashWarehouseReal}</span>
          </div>

          <div className="mt-4 space-y-4 print:mt-2 print:space-y-2">
            {/* Warehouses list */}
            {stats?.warehouseDistribution && stats.warehouseDistribution.length > 0 && (
              <div className="space-y-2 print:space-y-1">
                <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5 print:text-[10px]">
                  <Building2 className="w-3.5 h-3.5 text-sky-600" />
                  <span>{t.dashWarehouseDistTitle} ({stats.warehouseDistribution.length})</span>
                </div>
                <div className="divide-y divide-slate-100 border border-slate-200/70 rounded-xl bg-slate-50/40">
                  {stats.warehouseDistribution.map((w) => (
                    <div key={w.id} className="px-3.5 py-2.5 flex items-center justify-between print:px-2.5 print:py-1.5">
                      <div>
                        <div className="text-xs font-semibold text-slate-800 print:text-[11px]">{w.name}</div>
                        <div className="text-[11px] text-slate-500 tabular-nums print:text-[9px]">{w.itemCount} {t.dashStoredItems}</div>
                      </div>
                      <div className="text-right tabular-nums">
                        <div className="text-sm font-bold font-mono text-slate-900 print:text-xs">{w.totalQuantity.toLocaleString()} {t.itemsUnit}</div>
                        <div className="text-[10px] text-slate-500 print:text-[9px]">{t.dashTotalOnHand}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Top Categories */}
            {stats?.categoryDistribution && stats.categoryDistribution.length > 0 && (
              <div className="pt-3 border-t border-slate-100 space-y-2.5 print:pt-2 print:space-y-1.5">
                <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5 print:text-[10px]">
                  <Tag className="w-3.5 h-3.5 text-slate-500" />
                  <span>{t.dashMainCategories}</span>
                </div>
                <div className="grid grid-cols-2 gap-2.5 text-xs print:gap-1.5 print:text-[10px]">
                  {stats.categoryDistribution.slice(0, 4).map((c) => (
                    <div key={c.categoryName} className="p-2.5 rounded-lg bg-slate-50/80 border border-slate-200/60 print:p-1.5">
                      <div className="font-semibold text-slate-800 truncate" title={c.categoryName}>
                        {c.categoryName}
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono mt-0.5 tabular-nums print:text-[9px]">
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

      {/* Quick Access Shortcuts (shown here when Right Rail is showing Urgent Returns) */}
      {urgentReturns.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 print:hidden">
          <button
            type="button"
            onClick={() => onSelectTab('products')}
            className="group text-left p-4 sm:p-5 bg-white rounded-xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:border-slate-300 hover:shadow-sm transition-[color,background-color,border-color,box-shadow] flex items-center justify-between gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-200/70 text-sky-600 group-hover:bg-marine-navy group-hover:text-white group-hover:border-marine-navy transition-colors flex items-center justify-center shrink-0">
                <Boxes className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-slate-800 group-hover:text-slate-900 transition-colors truncate">
                  {t.dashSparesCard}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 truncate">
                  {t.dashSparesCardDesc}
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-slate-600 group-hover:translate-x-0.5 transition-[color,transform] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('adjustments')}
            className="group text-left p-4 sm:p-5 bg-white rounded-xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:border-slate-300 hover:shadow-sm transition-[color,background-color,border-color,box-shadow] flex items-center justify-between gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-200/70 text-indigo-600 group-hover:bg-marine-navy group-hover:text-white group-hover:border-marine-navy transition-colors flex items-center justify-center shrink-0">
                <ClipboardList className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-slate-800 group-hover:text-slate-900 transition-colors truncate">
                  {t.dashAdjustmentCard}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 truncate">
                  {t.dashAdjustmentCardDesc}
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-slate-600 group-hover:translate-x-0.5 transition-[color,transform] shrink-0" />
          </button>

          <button
            type="button"
            onClick={handleExport}
            disabled={exporting}
            className="group text-left p-4 sm:p-5 bg-white rounded-xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:border-slate-300 hover:shadow-sm transition-[color,background-color,border-color,box-shadow] flex items-center justify-between gap-4 cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-200/70 text-emerald-600 group-hover:bg-marine-navy group-hover:text-white group-hover:border-marine-navy transition-colors flex items-center justify-center shrink-0">
                <Download className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-slate-800 group-hover:text-slate-900 transition-colors truncate">
                  {t.dashDownloadExcelCard}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 truncate">
                  {t.dashDownloadExcelCardDesc}
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-slate-600 group-hover:translate-x-0.5 transition-[color,transform] shrink-0" />
          </button>
        </div>
      )}

      {/* Recent Movements Section (Stock Card Feed) */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden print:hidden">
        <div className="p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <History className="w-4 h-4 text-sky-600" />
              <span>{t.dashRecentMovements}</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {t.dashRecentMovementsDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectTab('movements')}
            className="text-xs font-semibold text-sky-600 hover:text-sky-700 flex items-center gap-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-md px-1.5 py-1 print:hidden"
          >
            <span>{t.dashViewAllMovements}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {loading ? (
          <div className="p-5 space-y-3">
            {[0, 1, 2, 3, 4].map((row) => (
              <div key={row} className="grid grid-cols-7 gap-4 items-center py-2">
                <div className="h-4 skeleton col-span-1" />
                <div className="h-5 w-20 rounded-full skeleton col-span-1" />
                <div className="h-4 skeleton col-span-1" />
                <div className="h-4 skeleton col-span-1" />
                <div className="h-4 skeleton col-span-1" />
                <div className="h-4 skeleton col-span-1" />
                <div className="h-4 skeleton col-span-1" />
              </div>
            ))}
          </div>
        ) : !stats?.recentMovements || stats.recentMovements.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-sm">
            {t.dashNoMovementsTable}
          </div>
        ) : (
          <div className="overflow-x-auto print:overflow-visible">
            <table className="w-full text-left border-collapse text-xs print:text-[10px]">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-200/80 text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4 font-semibold whitespace-nowrap min-w-[130px] print:min-w-0 print:py-2 print:px-2">{t.dashColDateTime}</th>
                  <th className="py-3 px-4 font-semibold whitespace-nowrap min-w-[120px] print:min-w-0 print:py-2 print:px-2">{t.dashColType}</th>
                  <th className="py-3 px-4 font-semibold min-w-[220px] print:min-w-0 print:py-2 print:px-2">{t.dashColItem}</th>
                  <th className="py-3 px-4 font-semibold whitespace-nowrap min-w-[140px] print:min-w-0 print:whitespace-normal print:py-2 print:px-2">{t.dashColWarehouse}</th>
                  <th className="py-3 px-4 font-semibold text-right whitespace-nowrap min-w-[100px] print:min-w-0 print:py-2 print:px-2">{t.dashColQty}</th>
                  <th className="py-3 px-4 font-semibold whitespace-nowrap min-w-[120px] print:min-w-0 print:whitespace-normal print:py-2 print:px-2">{t.dashColPerformer}</th>
                  <th className="py-3 px-4 font-semibold min-w-[160px] print:min-w-0 print:py-2 print:px-2">{t.dashColNotes}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stats.recentMovements.map((m: StockMovementItem) => {
                  const badge = formatMovementType(m.movementType);
                  const isPositive = Number(m.quantity) > 0;
                  return (
                    <tr key={m.id} className="hover:bg-slate-50/70 transition-colors print-avoid-break">
                      <td className="py-3 px-4 text-slate-500 whitespace-nowrap font-mono tabular-nums print:py-2 print:px-2">
                        {new Date(m.createdAt).toLocaleString(locale, {
                          dateStyle: 'short',
                          timeStyle: 'short',
                        })}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap print:py-2 print:px-2">
                        <span className={`inline-flex items-center justify-center px-2.5 py-1 rounded-full border text-[11px] font-semibold whitespace-nowrap leading-none print:text-[9px] print:px-2 print:py-0.5 ${badge.bg}`}>
                          {badge.label}
                        </span>
                      </td>
                      <td className="py-3 px-4 print:py-2 print:px-2">
                        <div className="font-semibold text-slate-800 leading-snug">{m.partName}</div>
                        {m.partNo && <div className="text-[11px] text-slate-500 mt-0.5 font-mono print:text-[9px]">P/N: {m.partNo}</div>}
                      </td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap print:whitespace-normal print:py-2 print:px-2">{m.warehouseName}</td>
                      <td className="py-3 px-4 text-right whitespace-nowrap font-mono font-semibold tabular-nums print:py-2 print:px-2">
                        <span className={isPositive ? 'text-emerald-600' : 'text-rose-600'}>
                          {isPositive ? `+${m.quantity}` : m.quantity}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap print:whitespace-normal print:py-2 print:px-2">{m.performerName || '-'}</td>
                      <td className="py-3 px-4 text-slate-500 max-w-xs truncate print:whitespace-normal print:max-w-none print:py-2 print:px-2">{m.notes || '-'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Print-Only Report Footer */}
      <div className="hidden print:flex print-avoid-break items-end justify-between pt-3 mt-4 border-t border-slate-200 text-[9px] text-slate-500">
        <div className="space-y-0.5">
          <div className="font-semibold text-slate-700">{t.dashPdfFooterNote}</div>
          <div>© {new Date().getFullYear()} Cirrus Marine Co., Ltd. • Confidential Internal Inventory Report</div>
        </div>
        <div className="flex items-end gap-8 text-center text-slate-600">
          <div>
            <div className="w-36 h-5 border-b border-slate-300 mb-1" />
            <span>{t.dashPdfPreparedBy}</span>
          </div>
          <div>
            <div className="w-36 h-5 border-b border-slate-300 mb-1" />
            <span>{t.dashPdfReviewedBy}</span>
          </div>
        </div>
      </div>

      <IssueStockModal
        isOpen={showIssueModal}
        onClose={() => setShowIssueModal(false)}
        onSuccess={() => {
          fetchStats();
          loadDashboardProducts();
          loadUrgentReturns();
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

      <ReturnStockModal
        isOpen={showReturnModal}
        onClose={() => setShowReturnModal(false)}
        onSuccess={() => {
          fetchStats();
          loadDashboardProducts();
          loadUrgentReturns();
        }}
      />
    </div>
  );
};
