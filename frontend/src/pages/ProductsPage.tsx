import React, { useEffect, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../lib/api';
import type { Product, ProductStockDetail, StockMovementItem } from '../types';
import {
  Search,
  Package,
  AlertTriangle,
  Building2,
  X,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  FileSpreadsheet,
  History,
  Plus,
  PackageMinus,
  PackagePlus,
  CheckCircle2,
  Filter,
  XCircle,
  RotateCcw,
  ShoppingBag,
  Pencil,
  Eye,
} from 'lucide-react';
import { IssueStockModal } from '../components/IssueStockModal';
import { ReceiveStockModal } from '../components/ReceiveStockModal';
import { ReturnStockModal } from '../components/ReturnStockModal';
import { SaleStockModal } from '../components/SaleStockModal';
import { AddProductModal } from '../components/AddProductModal';
import { EditProductModal } from '../components/EditProductModal';

export interface ProductsPageProps {
  initialSearch?: string;
  initialStockStatus?: 'all' | 'normal' | 'low_stock' | 'out_of_stock';
}

export const ProductsPage: React.FC<ProductsPageProps> = ({
  initialSearch = '',
  initialStockStatus = 'all',
}) => {
  const { hasPermission } = useAuth();
  const { t, locale } = useLanguage();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [stockStatus, setStockStatus] = useState<'all' | 'normal' | 'low_stock' | 'out_of_stock'>(initialStockStatus);
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>('all');
  const [companies, setCompanies] = useState<{ id: string; name: string; code: string }[]>([]);
  const [exporting, setExporting] = useState(false);
  const [page, setPage] = useState(0);
  const limit = 15;

  // Add Product Modal
  const [showAddModal, setShowAddModal] = useState(false);

  // Edit Product Modal
  const [showEditModal, setShowEditModal] = useState(false);
  const [editTargetProduct, setEditTargetProduct] = useState<Product | null>(null);

  // Stock Detail Modal
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [stockDetail, setStockDetail] = useState<ProductStockDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [modalTab, setModalTab] = useState<'warehouses' | 'movements'>('warehouses');
  const [movements, setMovements] = useState<StockMovementItem[]>([]);

  // Issue & Receive Modals
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [issueTargetProduct, setIssueTargetProduct] = useState<Product | null>(null);
  const [showReceiveModal, setShowReceiveModal] = useState(false);
  const [receiveTargetProduct, setReceiveTargetProduct] = useState<Product | null>(null);

  // Return & Sale Modals
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [showSaleModal, setShowSaleModal] = useState(false);
  const [saleTargetProduct, setSaleTargetProduct] = useState<Product | null>(null);

  useEffect(() => {
    setSearchTerm(initialSearch);
    setPage(0);
  }, [initialSearch]);

  useEffect(() => {
    api.getInventoryMeta()
      .then((m) => {
        if (m.companies) setCompanies(m.companies);
      })
      .catch((err) => console.error('Failed to load companies for filter', err));
  }, []);

  const loadProducts = useCallback(async (query: string, pageNum: number, status: string = 'all', companyId: string = 'all') => {
    setLoading(true);
    try {
      const data = await api.searchProducts({
        q: query || undefined,
        companyId: companyId !== 'all' ? companyId : undefined,
        stockStatus: status !== 'all' ? status : undefined,
        limit,
        offset: pageNum * limit,
      });
      setProducts(data.items);
    } catch (err) {
      console.error('Failed to load products', err);
    } finally {
      setLoading(false);
    }
  }, [limit]);

  useEffect(() => {
    setStockStatus(initialStockStatus);
    setPage(0);
  }, [initialStockStatus]);

  useEffect(() => {
    loadProducts(searchTerm, page, stockStatus, selectedCompanyId);
  }, [loadProducts, searchTerm, page, stockStatus, selectedCompanyId]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(0);
    loadProducts(searchTerm, 0, stockStatus, selectedCompanyId);
  };

  const handleOpenStockDetail = async (product: Product) => {
    setSelectedProduct(product);
    setModalTab('warehouses');
    setLoadingDetail(true);
    setMovements([]);
    try {
      const [detail, movs] = await Promise.all([
        api.getProductStock(product.id),
        api.getStockMovements({ itemId: product.id, limit: 30 }),
      ]);
      setStockDetail(detail);
      setMovements(movs.movements);
    } catch (err) {
      console.error('Failed to load stock detail or movements', err);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleCloseDetail = () => {
    setSelectedProduct(null);
    setStockDetail(null);
    setMovements([]);
  };

  const handleExport = async () => {
    try {
      setExporting(true);
      await api.downloadStockExcel({
        q: searchTerm || undefined,
        stockStatus: stockStatus !== 'all' ? stockStatus : undefined,
      });
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : t.prodErrExport);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Page Header */}
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-white border border-slate-200/90 text-sky-600 shadow-sm flex items-center justify-center shrink-0">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight font-display">
              {t.prodTitle}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              {t.prodSubtitle}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasPermission('inventory.create') && (
            <>
              {/* Stock Operations Segmented Group */}
              <div className="bg-white border border-slate-200/90 rounded-lg p-0.5 shadow-sm inline-flex flex-wrap items-center gap-0.5">
                <button
                  onClick={() => {
                    setIssueTargetProduct(null);
                    setShowIssueModal(true);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-md transition-colors cursor-pointer"
                >
                  <PackageMinus className="w-3.5 h-3.5 text-rose-600" />
                  <span>{t.prodBtnIssue}</span>
                </button>
                <button
                  onClick={() => setShowReturnModal(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-md transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-violet-600" />
                  <span>{t.prodBtnReturn}</span>
                </button>
                <button
                  onClick={() => {
                    setSaleTargetProduct(null);
                    setShowSaleModal(true);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-md transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5 text-blue-600" />
                  <span>{t.prodBtnSale}</span>
                </button>
                <button
                  onClick={() => {
                    setReceiveTargetProduct(null);
                    setShowReceiveModal(true);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-md transition-colors cursor-pointer"
                >
                  <PackagePlus className="w-3.5 h-3.5 text-teal-600" />
                  <span>{t.prodBtnReceive}</span>
                </button>
              </div>

              <button
                onClick={() => setShowAddModal(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-[#0B192C] hover:bg-[#162D4C] text-white text-xs sm:text-sm font-semibold rounded-lg shadow-sm transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4 text-sky-400" />
                <span>{t.prodBtnAdd}</span>
              </button>
            </>
          )}

          <button
            onClick={handleExport}
            disabled={exporting}
            className="flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200/90 text-xs sm:text-sm font-medium rounded-lg shadow-sm transition-all disabled:opacity-50 cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>{exporting ? t.loading : t.prodBtnExport}</span>
          </button>

          <button
            onClick={() => loadProducts(searchTerm, page, stockStatus)}
            className="flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 text-slate-600 border border-slate-200/90 text-xs sm:text-sm font-medium rounded-lg shadow-sm transition-all cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>{t.refresh}</span>
          </button>
        </div>
      </div>

      {/* Search & Stock Status Filters */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex gap-2.5">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t.prodSearchPlaceholder}
              className="w-full h-10 pl-10 pr-4 bg-white border border-slate-200/90 hover:border-slate-300 rounded-lg text-slate-800 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all"
            />
          </div>
          <button
            type="submit"
            className="h-10 px-5 bg-[#0B192C] hover:bg-[#162D4C] text-white font-semibold rounded-lg text-sm shadow-sm transition-all whitespace-nowrap cursor-pointer"
          >
            {t.search}
          </button>
        </form>

        {/* Filter Chips for Stock Status & Company */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-slate-100 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-semibold text-slate-500 mr-1.5 flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <span>{t.prodFilterStock}</span>
            </span>
            <button
              type="button"
              onClick={() => { setStockStatus('all'); setPage(0); }}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                stockStatus === 'all'
                  ? 'bg-[#0B192C] text-white shadow-sm'
                  : 'bg-slate-100/80 text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              {t.prodFilterAll}
            </button>
            <button
              type="button"
              onClick={() => { setStockStatus('normal'); setPage(0); }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                stockStatus === 'normal'
                  ? 'bg-[#0B192C] text-white shadow-sm'
                  : 'bg-slate-100/80 text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>{t.prodFilterNormal}</span>
            </button>
            <button
              type="button"
              onClick={() => { setStockStatus('low_stock'); setPage(0); }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                stockStatus === 'low_stock'
                  ? 'bg-[#0B192C] text-white shadow-sm'
                  : 'bg-slate-100/80 text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              <span>{t.prodFilterLow}</span>
            </button>
            <button
              type="button"
              onClick={() => { setStockStatus('out_of_stock'); setPage(0); }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                stockStatus === 'out_of_stock'
                  ? 'bg-[#0B192C] text-white shadow-sm'
                  : 'bg-slate-100/80 text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
              <span>{t.prodFilterEmpty}</span>
            </button>
          </div>

          {/* Company Filter Dropdown */}
          {companies.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-500 flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-slate-400" />
                <span>บริษัท:</span>
              </span>
              <select
                value={selectedCompanyId}
                onChange={(e) => {
                  setSelectedCompanyId(e.target.value);
                  setPage(0);
                }}
                className="h-8 px-2.5 bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all cursor-pointer"
              >
                <option value="all">ทุกบริษัท (All)</option>
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} - {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Products Table Card */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50/90 border-b border-slate-200/80 text-xs uppercase font-semibold text-slate-500 tracking-wider">
              <tr>
                <th className="px-5 py-3.5 whitespace-nowrap">{t.prodTableSku}</th>
                <th className="px-5 py-3.5 min-w-[200px]">{t.prodTableName}</th>
                <th className="px-5 py-3.5 min-w-[150px]">{t.prodTableCategory}</th>
                <th className="px-5 py-3.5 text-right whitespace-nowrap">{t.prodTableQty}</th>
                <th className="px-5 py-3.5 text-right whitespace-nowrap">{t.prodTableReorderPoint}</th>
                <th className="px-5 py-3.5 text-center whitespace-nowrap">{t.prodTableStatus}</th>
                <th className="px-5 py-3.5 text-center whitespace-nowrap min-w-[175px]">{t.prodTableStockManage}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading && products.length === 0 ? (
                [0, 1, 2, 3, 4, 5].map((row) => (
                  <tr key={row}>
                    <td className="px-5 py-4"><div className="h-5 w-24 skeleton" /></td>
                    <td className="px-5 py-4"><div className="h-4 w-48 skeleton" /></td>
                    <td className="px-5 py-4"><div className="h-4 w-28 skeleton" /></td>
                    <td className="px-5 py-4"><div className="h-4 w-16 ml-auto skeleton" /></td>
                    <td className="px-5 py-4"><div className="h-4 w-14 ml-auto skeleton" /></td>
                    <td className="px-5 py-4"><div className="h-6 w-20 mx-auto rounded-full skeleton" /></td>
                    <td className="px-5 py-4"><div className="h-7 w-36 mx-auto skeleton" /></td>
                  </tr>
                ))
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-slate-400">
                    {t.prodNoData}
                  </td>
                </tr>
              ) : (
                products.map((p) => {
                  const availableNum = Number(p.quantityAvailable ?? p.quantityOnHand);
                  const reorderNum = p.reorderPoint !== null ? Number(p.reorderPoint) : null;
                  const isOutOfStock = availableNum <= 0;
                  const isLowStock = !isOutOfStock && reorderNum !== null && availableNum <= reorderNum;
                  const stockRatioPct =
                    reorderNum !== null && reorderNum > 0
                      ? Math.max(isOutOfStock ? 0 : 8, Math.min(100, Math.round((availableNum / (reorderNum * 2)) * 100)))
                      : null;

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          {p.companyCode && (
                            <span
                              className={`text-[10px] font-bold px-1.5 py-0.5 rounded border uppercase tracking-wider ${
                                p.companyCode === 'CM'
                                  ? 'bg-blue-50 text-blue-700 border-blue-200'
                                  : p.companyCode === 'CA'
                                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                  : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              }`}
                              title={p.companyName || p.companyCode}
                            >
                              {p.companyCode}
                            </span>
                          )}
                          {p.partNo ? (
                            <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200/60 tabular-nums">
                              {p.partNo}
                            </span>
                          ) : (
                            <span className="text-slate-400">-</span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-slate-800">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenStockDetail(p)}
                            className="text-left font-semibold text-slate-800 hover:text-sky-700 hover:underline decoration-sky-300 underline-offset-2 transition-colors cursor-pointer"
                          >
                            {p.partName}
                          </button>
                          {p.returnPolicy === 'none' ? (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 whitespace-nowrap">
                              {t.returnPolicyNoneShort}
                            </span>
                          ) : p.returnPolicy === 'partial' ? (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200/80 whitespace-nowrap">
                              {t.returnPolicyPartialShort}
                            </span>
                          ) : p.returnPolicy === 'full' ? (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/80 whitespace-nowrap">
                              {t.returnPolicyFullShort}
                            </span>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-slate-600 text-xs sm:text-sm">
                        <div>{p.categoryName || '-'}</div>
                        {p.brandName && (
                          <div className="text-xs text-slate-400 mt-0.5">{t.prodTableBrand}: {p.brandName}</div>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap tabular-nums">
                        <div>
                          <span
                            className={`font-mono ${
                              isOutOfStock
                                ? 'font-bold text-rose-600'
                                : isLowStock
                                ? 'font-bold text-amber-600'
                                : 'font-semibold text-slate-800'
                            }`}
                          >
                            {p.quantityOnHand}
                          </span>{' '}
                          <span className="text-xs text-slate-400">{p.unitAbbreviation || t.itemsUnit}</span>
                        </div>
                        {stockRatioPct !== null && (
                          <div className="w-20 ml-auto mt-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                isOutOfStock
                                  ? 'bg-rose-500'
                                  : isLowStock
                                  ? 'bg-amber-500'
                                  : 'bg-emerald-500'
                              }`}
                              style={{ width: `${stockRatioPct}%` }}
                            />
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-slate-500 whitespace-nowrap tabular-nums">
                        {p.reorderPoint ? `${p.reorderPoint} ${p.unitAbbreviation || ''}` : '-'}
                      </td>
                      <td className="px-5 py-3.5 text-center whitespace-nowrap">
                        {isOutOfStock ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200/80 whitespace-nowrap">
                            <XCircle className="w-3.5 h-3.5 text-rose-600" />
                            {t.statusOutOfStock}
                          </span>
                        ) : isLowStock ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200/80 whitespace-nowrap">
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                            {t.statusLowStock}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/80 whitespace-nowrap">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            {t.statusNormal}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-center whitespace-nowrap">
                        <div className="inline-flex items-center justify-center gap-1.5">
                          {hasPermission('inventory.create') && (
                            <>
                              <div className="inline-flex items-center rounded-lg border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden divide-x divide-slate-200/80">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setIssueTargetProduct(p);
                                    setShowIssueModal(true);
                                  }}
                                  title={t.prodQuickIssueTitle}
                                  className="px-2.5 py-1.5 hover:bg-rose-50/70 text-slate-700 hover:text-rose-700 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                                >
                                  <PackageMinus className="w-3.5 h-3.5 text-rose-600" />
                                  <span>{t.prodQuickIssueBtn}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setReceiveTargetProduct(p);
                                    setShowReceiveModal(true);
                                  }}
                                  title={t.prodQuickReceiveTitle}
                                  className="px-2.5 py-1.5 hover:bg-teal-50/70 text-slate-700 hover:text-teal-700 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                                >
                                  <PackagePlus className="w-3.5 h-3.5 text-teal-600" />
                                  <span>{t.prodQuickReceiveBtn}</span>
                                </button>
                              </div>
                              <span className="w-px h-4 bg-slate-200 mx-0.5" aria-hidden="true" />
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() => handleOpenStockDetail(p)}
                            title={t.prodViewStock}
                            aria-label={t.prodViewStock}
                            className="p-1.5 bg-white border border-slate-200/90 rounded-lg text-slate-500 hover:text-sky-700 hover:bg-sky-50 hover:border-sky-200 transition-colors cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {hasPermission('inventory.update') && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditTargetProduct(p);
                                setShowEditModal(true);
                              }}
                              title={t.prodBtnEdit}
                              aria-label={t.prodBtnEdit}
                              className="p-1.5 bg-white border border-slate-200/90 rounded-lg text-slate-500 hover:text-sky-700 hover:bg-sky-50 hover:border-sky-200 transition-colors cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="px-5 py-3.5 bg-slate-50/70 border-t border-slate-200/80 flex items-center justify-between text-xs text-slate-500 tabular-nums">
          <div>
            {t.total} <strong className="font-semibold text-slate-700">{products.length}</strong> {t.itemsUnit} ({t.pageText} {page + 1})
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0 || loading}
              className="p-1.5 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 transition-all cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={products.length < limit || loading}
              className="p-1.5 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 transition-all cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Stock Detail Modal */}
      {selectedProduct && typeof document !== 'undefined' && createPortal(
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) handleCloseDetail();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px] animate-fadeIn"
        >
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200/90 ring-1 ring-slate-900/5 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-scale-up">
            <div className="h-1 w-full bg-sky-600 shrink-0" />
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-200/80 flex items-center justify-between bg-white">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 bg-sky-50 border border-sky-200/70 text-sky-700 rounded-xl flex items-center justify-center shrink-0">
                  <Package className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                      {selectedProduct.partName}
                    </h3>
                    {stockDetail && (
                      Number(stockDetail.quantityAvailable) <= 0 ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                          <XCircle className="w-3 h-3 text-rose-600" />
                          {t.statusOutOfStock}
                        </span>
                      ) : selectedProduct.reorderPoint !== null && Number(stockDetail.quantityAvailable) <= Number(selectedProduct.reorderPoint) ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                          <AlertTriangle className="w-3 h-3 text-amber-600" />
                          {t.statusLowStock}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          {t.statusNormal}
                        </span>
                      )
                    )}
                  </div>
                  <p className="text-xs text-slate-500 font-mono mt-0.5 flex items-center gap-2 flex-wrap">
                    <span>{t.prodDetailCodeLabel}: {selectedProduct.partNo || '-'}</span>
                    <span>| {t.prodDetailCategoryLabel}: {selectedProduct.categoryName || '-'}</span>
                    {selectedProduct.unitSellPrice && (
                      <span className="text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 font-semibold font-sans tabular-nums">
                        {t.prodSellingPrice}: ฿{Number(selectedProduct.unitSellPrice).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </span>
                    )}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0 ml-2">
                {hasPermission('inventory.create') && (
                  <>
                    <button
                      onClick={() => {
                        setIssueTargetProduct(selectedProduct);
                        setShowIssueModal(true);
                      }}
                      className="px-2.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 shadow-sm transition-colors cursor-pointer"
                    >
                      <PackageMinus className="w-3.5 h-3.5" />
                      <span>{t.prodBtnIssueThis}</span>
                    </button>
                    <button
                      onClick={() => {
                        setReceiveTargetProduct(selectedProduct);
                        setShowReceiveModal(true);
                      }}
                      className="px-2.5 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 shadow-sm transition-colors cursor-pointer"
                    >
                      <PackagePlus className="w-3.5 h-3.5" />
                      <span>{t.prodBtnReceiveThis}</span>
                    </button>
                  </>
                )}
                {hasPermission('inventory.update') && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditTargetProduct(selectedProduct);
                      setShowEditModal(true);
                    }}
                    className="px-2.5 py-1.5 bg-white hover:bg-sky-50 text-slate-700 hover:text-sky-700 border border-slate-200 hover:border-sky-300 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5 text-sky-600" />
                    <span>{t.prodBtnEdit}</span>
                  </button>
                )}
                <button
                  onClick={handleCloseDetail}
                  className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Navigation Tabs */}
            <div className="flex border-b border-slate-200 px-6 pt-3 bg-white gap-5 shrink-0">
              <button
                onClick={() => setModalTab('warehouses')}
                className={`pb-2.5 text-xs font-semibold flex items-center gap-1.5 transition-colors border-b-2 cursor-pointer ${
                  modalTab === 'warehouses'
                    ? 'border-sky-600 text-sky-600'
                    : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
              >
                <Building2 className="w-4 h-4" />
                <span>{t.prodTabWarehouses}</span>
              </button>
              <button
                onClick={() => setModalTab('movements')}
                className={`pb-2.5 text-xs font-semibold flex items-center gap-1.5 transition-colors border-b-2 cursor-pointer ${
                  modalTab === 'movements'
                    ? 'border-sky-600 text-sky-600'
                    : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
              >
                <History className="w-4 h-4" />
                <span>{t.prodTabMovements}</span>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              {modalTab === 'warehouses' ? (
                <div>
                  <div className="grid grid-cols-3 gap-3 mb-6">
                    <div className="p-3.5 bg-slate-50/80 border border-slate-200/80 rounded-xl text-center">
                      <div className="text-xs text-slate-500 font-medium">{t.prodOnHandCol}</div>
                      <div className="text-lg font-bold text-slate-900 font-mono mt-1 tabular-nums">
                        {stockDetail ? stockDetail.quantityOnHand : '...'}
                      </div>
                    </div>
                    <div className="p-3.5 bg-slate-50/80 border border-slate-200/80 rounded-xl text-center">
                      <div className="text-xs text-slate-500 font-medium">{t.prodReservedCol}</div>
                      <div className="text-lg font-bold text-amber-600 font-mono mt-1 tabular-nums">
                        {stockDetail ? stockDetail.quantityReserved : '...'}
                      </div>
                    </div>
                    <div className="p-3.5 bg-slate-50/80 border border-slate-200/80 rounded-xl text-center">
                      <div className="text-xs text-slate-500 font-medium">{t.prodAvailableCol}</div>
                      <div className="text-lg font-bold text-emerald-600 font-mono mt-1 tabular-nums">
                        {stockDetail ? stockDetail.quantityAvailable : '...'}
                      </div>
                    </div>
                  </div>

                  <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-sky-600" />
                    <span>{t.prodWhListTitle}</span>
                  </h4>

                  {loadingDetail ? (
                    <div className="py-8 text-center text-slate-400 flex flex-col items-center gap-2">
                      <RefreshCw className="w-5 h-5 animate-spin text-sky-500" />
                      <span className="text-xs">{t.prodLoadingStock}</span>
                    </div>
                  ) : !stockDetail || stockDetail.warehouses.length === 0 ? (
                    <div className="p-4 bg-slate-50 rounded-xl text-center text-slate-400 text-sm border border-slate-200">
                      {t.prodNoStockWh}
                    </div>
                  ) : (
                    <div className="overflow-x-auto border border-slate-200/80 rounded-xl">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
                          <tr>
                            <th className="py-2.5 px-3">{t.prodWhNameCol}</th>
                            <th className="py-2.5 px-3 text-right">{t.prodOnHandCol}</th>
                            <th className="py-2.5 px-3 text-right">{t.prodReservedCol}</th>
                            <th className="py-2.5 px-3 text-right">{t.prodAvailableCol}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 tabular-nums">
                          {stockDetail.warehouses.map((wh) => (
                            <tr key={wh.warehouseId} className="hover:bg-slate-50/70">
                              <td className="py-2.5 px-3 font-medium text-slate-700">{wh.warehouseName}</td>
                              <td className="py-2.5 px-3 text-right font-mono text-slate-800">{wh.quantityOnHand}</td>
                              <td className="py-2.5 px-3 text-right font-mono text-amber-600">{wh.quantityReserved}</td>
                              <td className="py-2.5 px-3 text-right font-mono font-semibold text-emerald-600">{wh.quantityAvailable}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <History className="w-4 h-4 text-sky-600" />
                    <span>{t.prodLedgerTitle}</span>
                  </h4>

                  {loadingDetail ? (
                    <div className="py-8 text-center text-slate-400 flex flex-col items-center gap-2">
                      <RefreshCw className="w-5 h-5 animate-spin text-sky-500" />
                      <span className="text-xs">{t.prodLoadingLedger}</span>
                    </div>
                  ) : movements.length === 0 ? (
                    <div className="p-4 bg-slate-50 rounded-xl text-center text-slate-400 text-sm border border-slate-200">
                      {t.prodDetailNoHistory}
                    </div>
                  ) : (
                    <div className="overflow-x-auto border border-slate-200/80 rounded-xl">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
                          <tr>
                            <th className="py-2.5 px-3 whitespace-nowrap">{t.dashColDateTime}</th>
                            <th className="py-2.5 px-3 whitespace-nowrap">{t.dashColType}</th>
                            <th className="py-2.5 px-3 whitespace-nowrap">{t.dashColWarehouse}</th>
                            <th className="py-2.5 px-3 text-right whitespace-nowrap">{t.dashColQty}</th>
                            <th className="py-2.5 px-3 whitespace-nowrap">{t.dashColPerformer}</th>
                            <th className="py-2.5 px-3 min-w-[150px]">{t.dashColNotes}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {movements.map((m) => {
                            const isPositive = Number(m.quantity) > 0;
                            return (
                              <tr key={m.id} className="hover:bg-slate-50/70">
                                <td className="py-2.5 px-3 whitespace-nowrap text-slate-500 font-mono tabular-nums">
                                  {new Date(m.createdAt).toLocaleString(locale, { dateStyle: 'short', timeStyle: 'short' })}
                                </td>
                                <td className="py-2.5 px-3 whitespace-nowrap">
                                  <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs bg-slate-100 text-slate-700 font-medium whitespace-nowrap">
                                    {m.movementType === 'receipt' ? t.movReceipt :
                                     m.movementType === 'issue' ? t.movIssue :
                                     m.movementType === 'adjustment' ? t.movAdjustment :
                                     m.movementType}
                                  </span>
                                </td>
                                <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">{m.warehouseName}</td>
                                <td className="py-2.5 px-3 text-right font-mono font-semibold whitespace-nowrap tabular-nums">
                                  <span className={isPositive ? 'text-emerald-600' : 'text-rose-600'}>
                                    {isPositive ? `+${m.quantity}` : m.quantity}
                                  </span>
                                </td>
                                <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">{m.performerName || '-'}</td>
                                <td className="py-2.5 px-3 text-slate-500 truncate max-w-[150px]">{m.notes || '-'}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 bg-slate-50/80 border-t border-slate-200/80 flex justify-end shrink-0">
              <button
                onClick={handleCloseDetail}
                className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-sm font-medium rounded-xl transition-colors cursor-pointer"
              >
                {t.prodCloseWindow}
              </button>
            </div>
          </div>
        </div>,
        document.body,
      )}

      {/* Standalone Add Product Modal */}
      <AddProductModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSuccess={() => loadProducts(searchTerm, page, stockStatus)}
      />

      {/* Issue Stock Modal */}
      <IssueStockModal
        isOpen={showIssueModal}
        onClose={() => {
          setShowIssueModal(false);
          setIssueTargetProduct(null);
        }}
        onSuccess={() => {
          loadProducts(searchTerm, page, stockStatus);
          if (selectedProduct) {
            handleOpenStockDetail(selectedProduct);
          }
        }}
        preselectedProduct={issueTargetProduct}
        products={products}
      />

      {/* Receive Stock Modal */}
      <ReceiveStockModal
        isOpen={showReceiveModal}
        onClose={() => {
          setShowReceiveModal(false);
          setReceiveTargetProduct(null);
        }}
        onSuccess={() => {
          loadProducts(searchTerm, page, stockStatus);
          if (selectedProduct) {
            handleOpenStockDetail(selectedProduct);
          }
        }}
        preselectedProduct={receiveTargetProduct}
        products={products}
      />

      {/* Return Stock Modal */}
      <ReturnStockModal
        isOpen={showReturnModal}
        onClose={() => setShowReturnModal(false)}
        onSuccess={() => {
          loadProducts(searchTerm, page, stockStatus);
          if (selectedProduct) {
            handleOpenStockDetail(selectedProduct);
          }
        }}
      />

      {/* Sale Stock Modal */}
      <SaleStockModal
        isOpen={showSaleModal}
        onClose={() => {
          setShowSaleModal(false);
          setSaleTargetProduct(null);
        }}
        onSuccess={() => {
          loadProducts(searchTerm, page, stockStatus);
          if (selectedProduct) {
            handleOpenStockDetail(selectedProduct);
          }
        }}
        preselectedProduct={saleTargetProduct}
        products={products}
      />

      {/* Edit Product Modal */}
      <EditProductModal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setEditTargetProduct(null);
        }}
        onSuccess={async () => {
          loadProducts(searchTerm, page, stockStatus);
          if (selectedProduct) {
            try {
              const res = await api.getProductById(selectedProduct.id);
              setSelectedProduct(res.product);
              handleOpenStockDetail(res.product);
            } catch {
              handleOpenStockDetail(selectedProduct);
            }
          }
        }}
        product={editTargetProduct}
      />
    </div>
  );
};
