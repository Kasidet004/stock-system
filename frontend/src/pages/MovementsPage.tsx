import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../lib/api';
import { useLanguage } from '../context/LanguageContext';
import type { StockMovementItem, InventoryMetadata } from '../types';
import {
  ArrowLeftRight,
  RefreshCw,
  Search,
  Filter,
  PackagePlus,
  PackageMinus,
  SlidersHorizontal,
  Building2,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  Activity,
  Layers,
  X,
  User,
  RotateCcw,
  ShoppingBag,
} from 'lucide-react';

export const MovementsPage: React.FC = () => {
  const { t, language } = useLanguage();

  const [movements, setMovements] = useState<StockMovementItem[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [warehouseId, setWarehouseId] = useState<string>('');
  const [movementType, setMovementType] = useState<string>('all');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  // Pagination
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(25);

  // Metadata
  const [meta, setMeta] = useState<InventoryMetadata | null>(null);

  // Load Metadata
  useEffect(() => {
    api.getInventoryMeta().then(setMeta).catch(() => {});
  }, []);

  // Fetch Movements
  const fetchMovements = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const offset = (page - 1) * pageSize;
      const res = await api.getStockMovements({
        warehouseId: warehouseId || undefined,
        movementType: movementType !== 'all' ? movementType : undefined,
        q: searchTerm.trim() || undefined,
        startDate: startDate || undefined,
        endDate: endDate ? `${endDate}T23:59:59` : undefined,
        limit: pageSize,
        offset,
      });

      setMovements(res.movements);
      setTotalCount(res.total);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถโหลดประวัติความเคลื่อนไหวสต็อกได้');
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, warehouseId, movementType, searchTerm, startDate, endDate]);

  useEffect(() => {
    fetchMovements();
  }, [fetchMovements]);

  // Quick stats calculation from currently loaded movements
  const totalInflow = movements
    .filter((m) => Number(m.quantity) > 0)
    .reduce((sum, m) => sum + Number(m.quantity), 0);

  const totalOutflow = movements
    .filter((m) => Number(m.quantity) < 0)
    .reduce((sum, m) => sum + Math.abs(Number(m.quantity)), 0);

  const netChange = totalInflow - totalOutflow;

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  const resetFilters = () => {
    setSearchTerm('');
    setWarehouseId('');
    setMovementType('all');
    setStartDate('');
    setEndDate('');
    setPage(1);
  };

  const hasActiveFilters =
    searchTerm !== '' || warehouseId !== '' || movementType !== 'all' || startDate !== '' || endDate !== '';

  const formatDateTime = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString(language === 'th' ? 'th-TH' : 'en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  const getMovementBadge = (type: string) => {
    if (type === 'receipt') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
          <PackagePlus className="w-3.5 h-3.5 text-emerald-600" />
          <span>{t.movBadgeReceipt}</span>
        </span>
      );
    }
    if (type === 'issue' || type === 'requisition') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
          <PackageMinus className="w-3.5 h-3.5 text-rose-600" />
          <span>{t.movBadgeIssue}</span>
        </span>
      );
    }
    if (type === 'adjustment') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">
          <SlidersHorizontal className="w-3.5 h-3.5 text-purple-600" />
          <span>{t.movBadgeAdjustment}</span>
        </span>
      );
    }
    if (type === 'return' || type === 'sales_return') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
          <RotateCcw className="w-3.5 h-3.5 text-indigo-600" />
          <span>{t.movBadgeReturn}</span>
        </span>
      );
    }
    if (type === 'sale') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
          <ShoppingBag className="w-3.5 h-3.5 text-blue-600" />
          <span>{t.movBadgeSale}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
        <span>{type}</span>
      </span>
    );
  };

  const locale = language === 'th' ? 'th-TH' : 'en-US';

  return (
    <div className="space-y-6 pb-12 animate-fadeIn">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-[#0B192C] via-[#1E3E62] to-[#0B192C] text-white p-6 sm:p-8 rounded-2xl shadow-xl shadow-slate-900/10 border border-slate-800">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-400/30 flex items-center justify-center text-sky-300">
              <ArrowLeftRight className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
                {t.movTitle}
              </h1>
              <p className="text-xs sm:text-sm text-sky-200/80">
                {t.movSubtitle}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => fetchMovements()}
            disabled={loading}
            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            title={t.refresh}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{t.refresh}</span>
          </button>
        </div>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Inflow */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500">{t.movInflow}</div>
            <div className="text-xl font-bold text-emerald-600">
              +{totalInflow.toLocaleString(locale, { minimumFractionDigits: 0, maximumFractionDigits: 3 })}
            </div>
            <div className="text-[11px] text-slate-400">{t.movUnitText}</div>
          </div>
        </div>

        {/* Card 2: Total Outflow */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 shrink-0">
            <TrendingDown className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500">{t.movOutflow}</div>
            <div className="text-xl font-bold text-rose-600">
              -{totalOutflow.toLocaleString(locale, { minimumFractionDigits: 0, maximumFractionDigits: 3 })}
            </div>
            <div className="text-[11px] text-slate-400">{t.movUnitText}</div>
          </div>
        </div>

        {/* Card 3: Net Balance Change */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-sky-50 border border-sky-100 flex items-center justify-center text-sky-600 shrink-0">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500">{t.movNetChange}</div>
            <div className={`text-xl font-bold ${netChange >= 0 ? 'text-sky-600' : 'text-amber-600'}`}>
              {netChange >= 0 ? `+${netChange.toLocaleString(locale)}` : netChange.toLocaleString(locale)}
            </div>
            <div className="text-[11px] text-slate-400">{t.movUnitText}</div>
          </div>
        </div>

        {/* Card 4: Total Records */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500">{t.movTotalRecords}</div>
            <div className="text-xl font-bold text-slate-800">
              {totalCount.toLocaleString(locale)}
            </div>
            <div className="text-[11px] text-slate-400">{t.movLedgerEntries}</div>
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm space-y-3.5">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2 text-slate-700 font-semibold text-sm">
            <Filter className="w-4 h-4 text-sky-600" />
            <span>{t.movFilterTitle}</span>
          </div>
          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="text-xs text-rose-600 hover:text-rose-700 font-medium flex items-center gap-1 cursor-pointer transition-colors"
            >
              <X className="w-3.5 h-3.5" />
              <span>{t.movClearFilters}</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search Input */}
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={t.movSearchPlaceholder}
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all bg-white"
            />
          </div>

          {/* Warehouse Dropdown */}
          <div>
            <select
              value={warehouseId}
              onChange={(e) => {
                setWarehouseId(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all bg-white text-slate-700"
            >
              <option value="">{t.movAllWarehouses}</option>
              {meta?.warehouses.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name} ({w.code})
                </option>
              ))}
            </select>
          </div>

          {/* Movement Type Filter */}
          <div>
            <select
              value={movementType}
              onChange={(e) => {
                setMovementType(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all bg-white text-slate-700"
            >
              <option value="all">{t.movAllTypes}</option>
              <option value="receipt">{t.movTypeReceipt}</option>
              <option value="issue">{t.movTypeIssue}</option>
              <option value="return">{t.movTypeReturn}</option>
              <option value="sale">{t.movTypeSale}</option>
              <option value="adjustment">{t.movTypeAdjustment}</option>
            </select>
          </div>

          {/* Date Picker Range */}
          <div className="flex items-center gap-1.5">
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setPage(1);
              }}
              className="w-1/2 px-2 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all bg-white text-slate-700"
              title={t.movStartDate}
            />
            <span className="text-slate-400 text-xs">-</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setPage(1);
              }}
              className="w-1/2 px-2 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all bg-white text-slate-700"
              title={t.movEndDate}
            />
          </div>
        </div>
      </div>

      {/* Movements Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
        {error && (
          <div className="p-4 bg-rose-50 border-b border-rose-200 text-rose-800 text-xs">
            {error}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
                <th className="py-3 px-4">{t.movColDateTime}</th>
                <th className="py-3 px-4">{t.movColItem}</th>
                <th className="py-3 px-4">{t.movColWarehouse}</th>
                <th className="py-3 px-4">{t.movColType}</th>
                <th className="py-3 px-4 text-right">{t.movColQty}</th>
                <th className="py-3 px-4 text-right">{t.movColBalance}</th>
                <th className="py-3 px-4">{t.movColPerformer}</th>
                <th className="py-3 px-4">{t.movColRefNotes}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-sky-600" />
                    <span>{t.movLoading}</span>
                  </td>
                </tr>
              ) : movements.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <ArrowLeftRight className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                    <p className="font-medium text-slate-600">{t.movEmptyTitle}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {hasActiveFilters ? t.movEmptyDescFiltered : t.movEmptyDescNone}
                    </p>
                  </td>
                </tr>
              ) : (
                movements.map((m) => {
                  const qtyNum = Number(m.quantity);
                  const isPositive = qtyNum > 0;
                  const isNegative = qtyNum < 0;

                  return (
                    <tr key={m.id} className="hover:bg-slate-50/80 transition-colors">
                      {/* Date */}
                      <td className="py-3.5 px-4 whitespace-nowrap text-slate-600">
                        <div className="font-medium text-slate-800">{formatDateTime(m.createdAt)}</div>
                      </td>

                      {/* Item */}
                      <td className="py-3.5 px-4 min-w-[200px]">
                        <div className="font-semibold text-slate-900">{m.partName}</div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                          {m.partNo && <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-[10px] text-slate-600">{m.partNo}</span>}
                          {m.categoryName && <span>• {m.categoryName}</span>}
                        </div>
                      </td>

                      {/* Warehouse */}
                      <td className="py-3.5 px-4 whitespace-nowrap text-slate-700">
                        <div className="flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{m.warehouseName}</span>
                        </div>
                      </td>

                      {/* Type Badge */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {getMovementBadge(m.movementType)}
                      </td>

                      {/* Quantity (+/-) */}
                      <td className="py-3.5 px-4 whitespace-nowrap text-right">
                        <span
                          className={`font-bold font-mono px-2 py-0.5 rounded-lg text-xs ${
                            isPositive
                              ? 'text-emerald-700 bg-emerald-50'
                              : isNegative
                              ? 'text-rose-700 bg-rose-50'
                              : 'text-slate-700 bg-slate-50'
                          }`}
                        >
                          {isPositive ? `+${qtyNum.toFixed(3)}` : qtyNum.toFixed(3)}
                        </span>
                        {m.unitAbbreviation && (
                          <span className="text-[10px] text-slate-400 ml-1">{m.unitAbbreviation}</span>
                        )}
                      </td>

                      {/* Running Balance */}
                      <td className="py-3.5 px-4 whitespace-nowrap text-right">
                        {m.runningBalance !== undefined && m.runningBalance !== null ? (
                          <div className="font-mono font-bold text-slate-900">
                            {Number(m.runningBalance).toLocaleString(locale, { minimumFractionDigits: 3, maximumFractionDigits: 3 })}
                            {m.unitAbbreviation && (
                              <span className="text-[10px] text-slate-400 font-normal ml-1">{m.unitAbbreviation}</span>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                        <div className="text-[10px] text-slate-400">{t.movInThisWarehouse}</div>
                      </td>

                      {/* Performed By */}
                      <td className="py-3.5 px-4 whitespace-nowrap text-slate-600">
                        <div className="flex items-center gap-1">
                          <User className="w-3 h-3 text-slate-400 shrink-0" />
                          <span>{m.performerName || t.movDefaultStaff}</span>
                        </div>
                      </td>

                      {/* Notes / Reference */}
                      <td className="py-3.5 px-4 max-w-[280px]">
                        {m.notes ? (
                          <div className="text-slate-700 truncate" title={m.notes}>
                            {m.notes}
                          </div>
                        ) : (
                          <span className="text-slate-300">-</span>
                        )}
                        {m.referenceType && (
                          <div className="text-[10px] text-slate-400">
                            {t.movRef}: {m.referenceType}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table Pagination Footer */}
        <div className="p-4 bg-slate-50/80 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <span>{t.movShowing}</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="px-2 py-1 bg-white border border-slate-300 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-sky-500"
            >
              <option value={25}>25 {t.movPerPage}</option>
              <option value={50}>50 {t.movPerPage}</option>
              <option value={100}>100 {t.movPerPage}</option>
            </select>
            <span>{t.movFromTotal} <b>{totalCount.toLocaleString(locale)}</b> {t.movPerPage}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1 || loading}
              className="p-1.5 rounded-lg border border-slate-300 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none cursor-pointer transition-colors"
              title={t.prevText}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <span className="px-3 py-1 font-medium text-slate-700">
              {t.pageText} {page} / {totalPages}
            </span>

            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages || loading}
              className="p-1.5 rounded-lg border border-slate-300 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none cursor-pointer transition-colors"
              title={t.nextText}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
