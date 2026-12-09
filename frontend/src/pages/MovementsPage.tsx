import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { api } from '../lib/api';
import { exportMovementsToXlsx } from '../lib/xlsxExport';
import { useLanguage } from '../context/LanguageContext';
import type { StockMovementItem, InventoryMetadata } from '../types';
import FilterToolbar, {
  type FilterChip,
  type FilterField,
} from '@/components/ui/filter-toolbar';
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
  Download,
} from 'lucide-react';

export const MovementsPage: React.FC = () => {
  const { t, language } = useLanguage();

  const [movements, setMovements] = useState<StockMovementItem[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [exporting, setExporting] = useState<boolean>(false);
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

  const fetchReqIdRef = useRef(0);

  // Fetch Movements
  const fetchMovements = useCallback(async () => {
    const reqId = ++fetchReqIdRef.current;
    setLoading(true);
    setError(null);
    try {
      const offset = (page - 1) * pageSize;
      const res = await api.getStockMovements({
        warehouseId: warehouseId || undefined,
        movementType: movementType !== 'all' ? movementType : undefined,
        q: searchTerm.trim() || undefined,
        startDate: startDate ? `${startDate}T00:00:00` : undefined,
        endDate: endDate ? `${endDate}T23:59:59.999` : undefined,
        limit: pageSize,
        offset,
      });

      if (fetchReqIdRef.current !== reqId) return;
      setMovements(res.movements);
      setTotalCount(res.total);
    } catch (err: unknown) {
      if (fetchReqIdRef.current !== reqId) return;
      setError(err instanceof Error ? err.message : t.movErrLoad);
    } finally {
      if (fetchReqIdRef.current === reqId) {
        setLoading(false);
      }
    }
  }, [page, pageSize, warehouseId, movementType, searchTerm, startDate, endDate, t.movErrLoad]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchMovements();
    }, searchTerm ? 250 : 0);
    return () => window.clearTimeout(timer);
  }, [fetchMovements, searchTerm]);

  // Quick stats calculation from currently loaded movements (rounded to 3 decimals)
  const roundQty = (n: number) => Math.round(n * 1000) / 1000;
  const totalInflow = roundQty(
    movements
      .filter((m) => Number(m.quantity) > 0)
      .reduce((sum, m) => sum + Number(m.quantity), 0),
  );

  const totalOutflow = roundQty(
    movements
      .filter((m) => Number(m.quantity) < 0)
      .reduce((sum, m) => sum + Math.abs(Number(m.quantity)), 0),
  );

  const netChange = roundQty(totalInflow - totalOutflow);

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

  const isEn = language === 'en';

  const movementFilterFields = useMemo<FilterField[]>(() => {
    const fields: FilterField[] = [
      {
        id: 'movementType',
        label: isEn ? 'Movement Type' : 'ประเภทรายการ',
        icon: <ArrowLeftRight size={14} />,
        options: [
          {
            value: 'receipt',
            label: t.movTypeReceipt,
            icon: <span className="w-2 h-2 rounded-full bg-emerald-500" />,
          },
          {
            value: 'issue',
            label: t.movTypeIssue,
            icon: <span className="w-2 h-2 rounded-full bg-rose-500" />,
          },
          {
            value: 'return',
            label: t.movTypeReturn,
            icon: <span className="w-2 h-2 rounded-full bg-violet-500" />,
          },
          {
            value: 'sale',
            label: t.movTypeSale,
            icon: <span className="w-2 h-2 rounded-full bg-blue-500" />,
          },
          {
            value: 'adjustment',
            label: t.movTypeAdjustment,
            icon: <span className="w-2 h-2 rounded-full bg-amber-500" />,
          },
        ],
      },
    ];
    if (meta?.warehouses && meta.warehouses.length > 0) {
      fields.push({
        id: 'warehouse',
        label: isEn ? 'Warehouse' : 'คลังสินค้า',
        icon: <Building2 size={14} />,
        options: meta.warehouses.map((w) => ({
          value: w.id,
          label: `${w.name} (${w.code})`,
        })),
      });
    }
    return fields;
  }, [isEn, meta, t]);

  const activeMovementFilters = useMemo<FilterChip[]>(() => {
    const chips: FilterChip[] = [];
    if (movementType !== 'all') {
      const labelMap: Record<string, string> = {
        receipt: t.movTypeReceipt,
        issue: t.movTypeIssue,
        return: t.movTypeReturn,
        sale: t.movTypeSale,
        adjustment: t.movTypeAdjustment,
      };
      chips.push({
        id: 'movementType',
        label: isEn ? 'Type' : 'ประเภท',
        value: labelMap[movementType] ?? movementType,
        optionValue: movementType,
      });
    }
    if (warehouseId) {
      const wh = meta?.warehouses.find((w) => w.id === warehouseId);
      chips.push({
        id: 'warehouse',
        label: isEn ? 'Warehouse' : 'คลังสินค้า',
        value: wh ? `${wh.name} (${wh.code})` : warehouseId,
        optionValue: warehouseId,
      });
    }
    return chips;
  }, [movementType, warehouseId, meta, isEn, t]);

  const handleAddMovementFilter = (chip: FilterChip) => {
    const raw = chip.optionValue ?? chip.value ?? '';
    if (chip.id === 'movementType') {
      setMovementType(raw || 'all');
    } else if (chip.id === 'warehouse') {
      setWarehouseId(raw);
    }
    setPage(1);
  };

  const handleRemoveMovementFilter = (id: string) => {
    if (id === 'movementType') setMovementType('all');
    else if (id === 'warehouse') setWarehouseId('');
    setPage(1);
  };

  const formatDateTime = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      if (Number.isNaN(d.getTime())) return dateStr || '-';
      return d.toLocaleDateString(language === 'th' ? 'th-TH' : 'en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateStr || '-';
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

  const handleExportExcel = async () => {
    setExporting(true);
    setError(null);
    try {
      const res = await api.getStockMovements({
        warehouseId: warehouseId || undefined,
        movementType: movementType !== 'all' ? movementType : undefined,
        q: searchTerm.trim() || undefined,
        startDate: startDate ? `${startDate}T00:00:00` : undefined,
        endDate: endDate ? `${endDate}T23:59:59.999` : undefined,
        limit: 5000,
        offset: 0,
      });

      const d = new Date();
      const ymd = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const filterParts: string[] = [];
      if (movementType !== 'all') {
        filterParts.push(isEn ? `Type: ${movementType}` : `ประเภท: ${movementType}`);
      }
      if (startDate || endDate) {
        filterParts.push(
          isEn
            ? `Period: ${startDate || '...'} to ${endDate || '...'}`
            : `ช่วงวันที่: ${startDate || '...'} ถึง ${endDate || '...'}`,
        );
      }
      if (searchTerm.trim()) {
        filterParts.push(isEn ? `Search: "${searchTerm.trim()}"` : `ค้นหา: "${searchTerm.trim()}"`);
      }

      exportMovementsToXlsx(res.movements, `cirrus-stock-movements-${ymd}.xlsx`, {
        isEn,
        filterSummary: filterParts.join('  |  ') || undefined,
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t.movErrLoad);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6 pb-8 animate-fadeIn">
      {/* Unified Workspace Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight font-display flex items-center gap-2.5">
            <ArrowLeftRight className="w-6 h-6 text-sky-600 shrink-0" />
            <span>{t.movTitle}</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {t.movSubtitle}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleExportExcel}
            disabled={exporting || loading}
            className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            title={isEn ? 'Export filtered movements to Excel' : 'ส่งออกประวัติเคลื่อนไหวเป็นไฟล์ Excel (.xlsx)'}
          >
            {exporting ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            <span>{exporting ? (isEn ? 'Exporting...' : 'กำลังส่งออก...') : 'Export Excel'}</span>
          </button>
          <button
            onClick={() => fetchMovements()}
            disabled={loading}
            className="px-3.5 py-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-200/90 text-slate-600 text-xs sm:text-sm font-medium shadow-sm transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            title={t.refresh}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>{t.refresh}</span>
          </button>
        </div>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Inflow */}
        <div className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex items-center gap-4">
          <div className="w-11 h-11 rounded-lg bg-slate-50 border border-slate-200/70 flex items-center justify-center text-emerald-600 shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">{t.movInflow}</div>
            <div className="text-xl font-bold text-emerald-600 font-mono tabular-nums mt-0.5">
              +{totalInflow.toLocaleString(locale, { minimumFractionDigits: 0, maximumFractionDigits: 3 })}
            </div>
            <div className="text-[11px] text-slate-400">{t.movUnitText}</div>
          </div>
        </div>

        {/* Card 2: Total Outflow */}
        <div className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex items-center gap-4">
          <div className="w-11 h-11 rounded-lg bg-slate-50 border border-slate-200/70 flex items-center justify-center text-rose-600 shrink-0">
            <TrendingDown className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">{t.movOutflow}</div>
            <div className="text-xl font-bold text-rose-600 font-mono tabular-nums mt-0.5">
              -{totalOutflow.toLocaleString(locale, { minimumFractionDigits: 0, maximumFractionDigits: 3 })}
            </div>
            <div className="text-[11px] text-slate-400">{t.movUnitText}</div>
          </div>
        </div>

        {/* Card 3: Net Balance Change */}
        <div className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex items-center gap-4">
          <div className="w-11 h-11 rounded-lg bg-slate-50 border border-slate-200/70 flex items-center justify-center text-sky-600 shrink-0">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">{t.movNetChange}</div>
            <div className={`text-xl font-bold font-mono tabular-nums mt-0.5 ${netChange >= 0 ? 'text-slate-900' : 'text-amber-600'}`}>
              {netChange >= 0
                ? `+${netChange.toLocaleString(locale, { maximumFractionDigits: 3 })}`
                : netChange.toLocaleString(locale, { maximumFractionDigits: 3 })}
            </div>
            <div className="text-[11px] text-slate-400">{t.movUnitText}</div>
          </div>
        </div>

        {/* Card 4: Total Records */}
        <div className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex items-center gap-4">
          <div className="w-11 h-11 rounded-lg bg-slate-50 border border-slate-200/70 flex items-center justify-center text-indigo-600 shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">{t.movTotalRecords}</div>
            <div className="text-xl font-bold text-slate-900 font-mono tabular-nums mt-0.5">
              {totalCount.toLocaleString(locale)}
            </div>
            <div className="text-[11px] text-slate-400">{t.movLedgerEntries}</div>
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2 text-slate-700 font-semibold text-sm">
            <Filter className="w-4 h-4 text-sky-600" />
            <span>{t.movFilterTitle}</span>
          </div>
          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="text-xs text-rose-600 hover:text-rose-700 font-semibold flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 cursor-pointer transition-colors self-start sm:self-auto"
            >
              <X className="w-3.5 h-3.5" />
              <span>{t.movClearFilters}</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-3">
          {/* Search Input */}
          <div className="lg:col-span-3 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder={t.movSearchPlaceholder}
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              className="w-full h-9 pl-9 pr-3 text-xs sm:text-sm rounded-lg border border-slate-200/90 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all bg-white text-slate-800 placeholder-slate-400"
            />
          </div>

          {/* Date Picker Range */}
          <div className="lg:col-span-2 flex items-center gap-1.5">
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setPage(1);
              }}
              className="w-1/2 h-9 px-2 text-xs rounded-lg border border-slate-200/90 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all bg-white text-slate-700 tabular-nums"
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
              className="w-1/2 h-9 px-2 text-xs rounded-lg border border-slate-200/90 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all bg-white text-slate-700 tabular-nums"
              title={t.movEndDate}
            />
          </div>
        </div>

        {/* Animated Filter Toolbar for Movement Type & Warehouse */}
        <div className="pt-2.5 border-t border-slate-100">
          <FilterToolbar
            filters={activeMovementFilters}
            onRemove={handleRemoveMovementFilter}
            onClearAll={() => {
              setMovementType('all');
              setWarehouseId('');
              setPage(1);
            }}
            label={isEn ? 'Movement filters' : 'ตัวกรองประวัติเคลื่อนไหว'}
            emptyLabel={isEn ? 'All movement types & warehouses' : 'แสดงทุกประเภทรายการและทุกคลัง'}
            clearLabel={t.movClearFilters}
            addFilter={{
              fields: movementFilterFields,
              onAdd: handleAddMovementFilter,
              label: isEn ? 'Add filter' : 'เพิ่มตัวกรอง',
              backLabel: isEn ? 'Back to filters' : 'กลับไปเลือกหัวข้อ',
              align: 'end',
            }}
          />
        </div>
      </div>

      {/* Movements Table */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden flex flex-col">
        {error && (
          <div className="p-4 bg-rose-50 border-b border-rose-200 text-rose-800 text-xs">
            {error}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/90 border-b border-slate-200/80 text-slate-500 font-semibold uppercase tracking-wider">
                <th className="py-3.5 px-4">{t.movColDateTime}</th>
                <th className="py-3.5 px-4">{t.movColItem}</th>
                <th className="py-3.5 px-4">{t.movColWarehouse}</th>
                <th className="py-3.5 px-4">{t.movColType}</th>
                <th className="py-3.5 px-4 text-right">{t.movColQty}</th>
                <th className="py-3.5 px-4 text-right">{t.movColBalance}</th>
                <th className="py-3.5 px-4">{t.movColPerformer}</th>
                <th className="py-3.5 px-4">{t.movColRefNotes}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                [0, 1, 2, 3, 4, 5].map((row) => (
                  <tr key={row}>
                    <td className="py-4 px-4"><div className="h-4 w-28 skeleton" /></td>
                    <td className="py-4 px-4"><div className="h-4 w-44 skeleton" /></td>
                    <td className="py-4 px-4"><div className="h-4 w-28 skeleton" /></td>
                    <td className="py-4 px-4"><div className="h-5 w-20 rounded-full skeleton" /></td>
                    <td className="py-4 px-4"><div className="h-4 w-16 ml-auto skeleton" /></td>
                    <td className="py-4 px-4"><div className="h-4 w-16 ml-auto skeleton" /></td>
                    <td className="py-4 px-4"><div className="h-4 w-24 skeleton" /></td>
                    <td className="py-4 px-4"><div className="h-4 w-32 skeleton" /></td>
                  </tr>
                ))
              ) : movements.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 px-4 text-center text-slate-400">
                    <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
                      <ArrowLeftRight className="w-6 h-6" />
                    </div>
                    <p className="font-semibold text-sm text-slate-600">{t.movEmptyTitle}</p>
                    <p className="text-xs text-slate-400 mt-1">
                      {hasActiveFilters ? t.movEmptyDescFiltered : t.movEmptyDescNone}
                    </p>
                    {hasActiveFilters && (
                      <button
                        type="button"
                        onClick={resetFilters}
                        className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>{t.prodClearFilters}</span>
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                movements.map((m) => {
                  const qtyNum = Number(m.quantity);
                  const isPositive = qtyNum > 0;
                  const isNegative = qtyNum < 0;

                  return (
                    <tr key={m.id} className="hover:bg-slate-50/70 transition-colors">
                      {/* Date */}
                      <td className="py-3.5 px-4 whitespace-nowrap text-slate-600 tabular-nums">
                        <div className="font-medium text-slate-700 font-mono">{formatDateTime(m.createdAt)}</div>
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
                      <td className="py-3.5 px-4 whitespace-nowrap text-right tabular-nums">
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
                      <td className="py-3.5 px-4 whitespace-nowrap text-right tabular-nums">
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
                        <div className="flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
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
        <div className="p-4 bg-slate-50/70 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600 tabular-nums">
          <div className="flex items-center gap-2">
            <span>{t.movShowing}</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-sky-500/20"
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
              className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none cursor-pointer transition-colors"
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
              className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none cursor-pointer transition-colors"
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
