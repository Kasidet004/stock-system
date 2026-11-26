import React, { useEffect, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../lib/api';
import type { Product, ProductStockDetail, StockMovementItem, InventoryMetadata } from '../types';
import {
  Search,
  Package,
  AlertTriangle,
  Building2,
  X,
  Layers,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  FileSpreadsheet,
  History,
  Plus,
  PackageMinus,
  PackagePlus,
  CheckCircle2,
  AlertCircle,
  Filter,
  XCircle,
  RotateCcw,
  ShoppingBag,
} from 'lucide-react';
import { IssueStockModal } from '../components/IssueStockModal';
import { ReceiveStockModal } from '../components/ReceiveStockModal';
import { ReturnStockModal } from '../components/ReturnStockModal';
import { SaleStockModal } from '../components/SaleStockModal';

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
  const [exporting, setExporting] = useState(false);
  const [page, setPage] = useState(0);
  const limit = 15;

  // Add Product Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [meta, setMeta] = useState<InventoryMetadata | null>(null);
  const [loadingMeta, setLoadingMeta] = useState(false);
  const [submittingAdd, setSubmittingAdd] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const [addSuccess, setAddSuccess] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    partName: '',
    partNo: '',
    barcode: '',
    itemType: 'part',
    returnPolicy: 'none' as 'none' | 'partial' | 'full',
    categoryId: '',
    unitId: '',
    brandId: '',
    unitCost: '0',
    unitSellPrice: '0',
    reorderPoint: '',
    initialStock: '0',
    warehouseId: '',
  });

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

  const loadProducts = useCallback(async (query: string, pageNum: number, status: string = 'all') => {
    setLoading(true);
    try {
      const data = await api.searchProducts({
        q: query || undefined,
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
    loadProducts(searchTerm, page, stockStatus);
  }, [loadProducts, searchTerm, page, stockStatus]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(0);
    loadProducts(searchTerm, 0, stockStatus);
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
      alert(err instanceof Error ? err.message : 'ดาวน์โหลด Excel ไม่สำเร็จ');
    } finally {
      setExporting(false);
    }
  };

  const handleOpenAddModal = async () => {
    setShowAddModal(true);
    setAddError(null);
    setAddSuccess(null);
    if (!meta) {
      setLoadingMeta(true);
      try {
        const m = await api.getInventoryMeta();
        setMeta(m);
        setFormData((prev) => ({
          ...prev,
          categoryId: prev.categoryId || m.categories[0]?.id || '',
          unitId: prev.unitId || m.units[0]?.id || '',
          brandId: prev.brandId || m.brands[0]?.id || '',
          warehouseId: prev.warehouseId || m.warehouses[0]?.id || '',
        }));
      } catch (err: unknown) {
        setAddError(err instanceof Error ? err.message : 'ไม่สามารถโหลดข้อมูลตัวเลือกได้');
      } finally {
        setLoadingMeta(false);
      }
    }
  };

  const handleItemTypeChange = (type: string) => {
    let defaultPolicy: 'none' | 'partial' | 'full' = 'none';
    if (type === 'tool') defaultPolicy = 'full';
    setFormData((prev) => ({
      ...prev,
      itemType: type,
      returnPolicy: defaultPolicy,
    }));
  };

  const handleCreateProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddError(null);
    setAddSuccess(null);
    setSubmittingAdd(true);
    try {
      await api.createProduct({
        partName: formData.partName.trim(),
        partNo: formData.partNo.trim(),
        barcode: formData.barcode.trim() || null,
        itemType: formData.itemType,
        returnPolicy: formData.returnPolicy,
        categoryId: formData.categoryId,
        unitId: formData.unitId,
        brandId: formData.brandId || null,
        unitCost: Number(formData.unitCost) || 0,
        unitSellPrice: Number(formData.unitSellPrice) || 0,
        reorderPoint: formData.reorderPoint !== '' ? Number(formData.reorderPoint) : null,
        initialStock: Number(formData.initialStock) || 0,
        warehouseId: Number(formData.initialStock) > 0 ? formData.warehouseId : null,
      });

      setAddSuccess('บันทึกเพิ่มสินค้าใหม่สำเร็จเรียบร้อยแล้ว');
      loadProducts(searchTerm, page);
      setTimeout(() => {
        setShowAddModal(false);
        setAddSuccess(null);
        setFormData({
          partName: '',
          partNo: '',
          barcode: '',
          itemType: 'part',
          returnPolicy: 'none',
          categoryId: meta?.categories[0]?.id || '',
          unitId: meta?.units[0]?.id || '',
          brandId: meta?.brands[0]?.id || '',
          unitCost: '0',
          unitSellPrice: '0',
          reorderPoint: '',
          initialStock: '0',
          warehouseId: meta?.warehouses[0]?.id || '',
        });
      }, 1200);
    } catch (err: unknown) {
      setAddError(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการบันทึกสินค้า');
    } finally {
      setSubmittingAdd(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Page Header */}
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-sky-50 border border-sky-200/80 text-sky-700 flex items-center justify-center shrink-0">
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

        <div className="flex flex-wrap items-center gap-2.5">
          {hasPermission('inventory.create') && (
            <>
              {/* Stock Operations Segmented Group */}
              <div className="bg-white border border-slate-200/90 rounded-xl p-1 shadow-sm flex flex-wrap items-center gap-1">
                <button
                  onClick={() => {
                    setIssueTargetProduct(null);
                    setShowIssueModal(true);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-50/70 hover:bg-rose-100 text-rose-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  <PackageMinus className="w-3.5 h-3.5" />
                  <span>{t.prodBtnIssue}</span>
                </button>
                <button
                  onClick={() => setShowReturnModal(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-violet-50/70 hover:bg-violet-100 text-violet-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.prodBtnReturn}</span>
                </button>
                <button
                  onClick={() => {
                    setSaleTargetProduct(null);
                    setShowSaleModal(true);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50/70 hover:bg-blue-100 text-blue-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>{t.prodBtnSale}</span>
                </button>
                <button
                  onClick={() => {
                    setReceiveTargetProduct(null);
                    setShowReceiveModal(true);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-teal-50/70 hover:bg-teal-100 text-teal-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  <PackagePlus className="w-3.5 h-3.5" />
                  <span>{t.prodBtnReceive}</span>
                </button>
              </div>

              <button
                onClick={handleOpenAddModal}
                className="flex items-center gap-1.5 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-sm transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{t.prodBtnAdd}</span>
              </button>
            </>
          )}

          <button
            onClick={handleExport}
            disabled={exporting}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200/90 text-xs sm:text-sm font-medium rounded-xl shadow-sm transition-all disabled:opacity-50 cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>{exporting ? t.loading : t.prodBtnExport}</span>
          </button>

          <button
            onClick={() => loadProducts(searchTerm, page, stockStatus)}
            className="flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 text-slate-600 border border-slate-200/90 text-xs sm:text-sm font-medium rounded-xl shadow-sm transition-all cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>{t.refresh}</span>
          </button>
        </div>
      </div>

      {/* Search & Stock Status Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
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
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl text-slate-800 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2 bg-sky-600 hover:bg-sky-700 text-white font-semibold rounded-xl text-sm shadow-sm transition-all whitespace-nowrap cursor-pointer"
          >
            {t.search}
          </button>
        </form>

        {/* Filter Chips for Stock Status */}
        <div className="flex flex-wrap items-center gap-2 pt-2.5 border-t border-slate-100 text-xs">
          <span className="font-semibold text-slate-500 mr-1 flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span>{t.prodFilterStock}</span>
          </span>
          <button
            type="button"
            onClick={() => { setStockStatus('all'); setPage(0); }}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
              stockStatus === 'all'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
            }`}
          >
            {t.prodFilterAll}
          </button>
          <button
            type="button"
            onClick={() => { setStockStatus('normal'); setPage(0); }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
              stockStatus === 'normal'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-emerald-50/80 text-emerald-700 hover:bg-emerald-100 border border-emerald-200/70'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${stockStatus === 'normal' ? 'bg-white' : 'bg-emerald-500'}`} />
            <span>{t.prodFilterNormal}</span>
          </button>
          <button
            type="button"
            onClick={() => { setStockStatus('low_stock'); setPage(0); }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
              stockStatus === 'low_stock'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'bg-amber-50/80 text-amber-700 hover:bg-amber-100 border border-amber-200/70'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${stockStatus === 'low_stock' ? 'bg-white' : 'bg-amber-500'}`} />
            <span>{t.prodFilterLow}</span>
          </button>
          <button
            type="button"
            onClick={() => { setStockStatus('out_of_stock'); setPage(0); }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
              stockStatus === 'out_of_stock'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'bg-rose-50/80 text-rose-700 hover:bg-rose-100 border border-rose-200/70'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${stockStatus === 'out_of_stock' ? 'bg-white' : 'bg-rose-500'}`} />
            <span>{t.prodFilterEmpty}</span>
          </button>
        </div>
      </div>

      {/* Products Table Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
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
                <th className="px-5 py-3.5 text-center whitespace-nowrap min-w-[190px]">{t.prodTableStockManage}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading && products.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center gap-2">
                      <RefreshCw className="w-6 h-6 animate-spin text-sky-500" />
                      <span>{t.loading}</span>
                    </div>
                  </td>
                </tr>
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

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        {p.partNo ? (
                          <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200/60 tabular-nums">
                            {p.partNo}
                          </span>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-slate-800">
                        <div className="flex flex-wrap items-center gap-2">
                          <span>{p.partName}</span>
                          {p.returnPolicy === 'none' ? (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 whitespace-nowrap">
                              ของสิ้นเปลือง
                            </span>
                          ) : p.returnPolicy === 'partial' ? (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200/80 whitespace-nowrap">
                              วัสดุเหลือคืน
                            </span>
                          ) : p.returnPolicy === 'full' ? (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/80 whitespace-nowrap">
                              เครื่องมือยืม
                            </span>
                          ) : null}
                        </div>
                        {p.barcode && (
                          <div className="text-xs font-normal text-slate-400 font-mono mt-0.5 tabular-nums">
                            Barcode: {p.barcode}
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600 text-xs sm:text-sm">
                        <div>{p.categoryName || '-'}</div>
                        {p.brandName && (
                          <div className="text-xs text-slate-400 mt-0.5">{t.prodTableBrand}: {p.brandName}</div>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap tabular-nums">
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
                        <div className="flex items-center justify-center gap-1.5">
                          {hasPermission('inventory.create') && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setIssueTargetProduct(p);
                                  setShowIssueModal(true);
                                }}
                                title="เบิกจ่ายพัสดุนี้"
                                className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200/70 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                              >
                                <PackageMinus className="w-3.5 h-3.5" />
                                <span>เบิก</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setReceiveTargetProduct(p);
                                  setShowReceiveModal(true);
                                }}
                                title="รับพัสดุนี้เข้าคลัง"
                                className="px-2.5 py-1.5 bg-teal-50 hover:bg-teal-100 text-teal-700 border border-teal-200/70 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                              >
                                <PackagePlus className="w-3.5 h-3.5" />
                                <span>รับเข้า</span>
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => handleOpenStockDetail(p)}
                            className="px-2.5 py-1.5 bg-white hover:bg-sky-50 hover:text-sky-700 hover:border-sky-200 text-slate-600 border border-slate-200 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                          >
                            {t.prodViewStock}
                          </button>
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
                          สินค้าหมด
                        </span>
                      ) : selectedProduct.reorderPoint !== null && Number(stockDetail.quantityAvailable) <= Number(selectedProduct.reorderPoint) ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                          <AlertTriangle className="w-3 h-3 text-amber-600" />
                          สินค้าใกล้หมด
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          ปกติ
                        </span>
                      )
                    )}
                  </div>
                  <p className="text-xs text-slate-500 font-mono mt-0.5 flex items-center gap-2 flex-wrap">
                    <span>รหัส: {selectedProduct.partNo || '-'}</span>
                    <span>| หมวดหมู่: {selectedProduct.categoryName || '-'}</span>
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

      {/* Add Product Modal */}
      {showAddModal && typeof document !== 'undefined' && createPortal(
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAddModal(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px] animate-fadeIn"
        >
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200/90 ring-1 ring-slate-900/5 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-scale-up">
            <div className="h-1 w-full bg-sky-600 shrink-0" />
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-200/80 flex items-center justify-between bg-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-sky-50 border border-sky-200/70 text-sky-700 rounded-xl flex items-center justify-center shrink-0">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900">
                    {t.prodAddModalTitle}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {t.prodAddModalSubtitle}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleCreateProductSubmit} className="flex-1 flex flex-col overflow-hidden">
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {addError && (
                  <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                    <span>{addError}</span>
                  </div>
                )}
                {addSuccess && (
                  <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-sm flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                    <span>{addSuccess}</span>
                  </div>
                )}

                {loadingMeta ? (
                  <div className="py-12 flex flex-col items-center justify-center text-slate-400 gap-2">
                    <RefreshCw className="w-6 h-6 animate-spin text-sky-500" />
                    <span className="text-sm">{t.loading}</span>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          {t.prodAddPartNo} <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.partNo}
                          onChange={(e) => setFormData({ ...formData, partNo: e.target.value })}
                          placeholder="เช่น STL-SS400-06"
                          className="w-full px-3.5 py-2 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          {t.prodAddBarcode}
                        </label>
                        <input
                          type="text"
                          value={formData.barcode}
                          onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                          placeholder="เช่น 8851234000018"
                          className="w-full px-3.5 py-2 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {t.prodAddPartName} <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.partName}
                        onChange={(e) => setFormData({ ...formData, partName: e.target.value })}
                        placeholder="เช่น เหล็กแผ่นต่อเรือ SS400 (6x1500x6000 mm)"
                        className="w-full px-3.5 py-2 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all"
                      />
                    </div>

                    {/* Item Type & Return Policy Configuration */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-3.5 bg-slate-50/80 rounded-xl border border-slate-200/80">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          ชนิดพัสดุ (Item Type)
                        </label>
                        <select
                          value={formData.itemType}
                          onChange={(e) => handleItemTypeChange(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all font-medium"
                        >
                          <option value="part">อะไหล่ / พัสดุ (Part)</option>
                          <option value="tool">เครื่องมือช่าง (Tool)</option>
                          <option value="product">สินค้าสำเร็จรูป (Product)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center justify-between">
                          <span>นโยบายการคืนพัสดุ (Return Policy)</span>
                          <span className="text-[10px] text-slate-400 font-normal">การคืนของช่าง</span>
                        </label>
                        <select
                          value={formData.returnPolicy}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              returnPolicy: e.target.value as 'none' | 'partial' | 'full',
                            })
                          }
                          className="w-full px-3 py-2 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all font-medium"
                        >
                          <option value="none">🟢 ของสิ้นเปลือง (ใช้แล้วหมดไป / ไม่ต้องคืน)</option>
                          <option value="partial">🟡 วัสดุใช้งาน (เหลือคืนได้ / ปิดงานได้)</option>
                          <option value="full">🔴 เครื่องมือยืม (ต้องนำส่งคืนคลังครบ)</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          {t.prodAddCategory} <span className="text-rose-500">*</span>
                        </label>
                        <select
                          required
                          value={formData.categoryId}
                          onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                          className="w-full px-3 py-2 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all"
                        >
                          {meta?.categories.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          {t.prodAddUnit} <span className="text-rose-500">*</span>
                        </label>
                        <select
                          required
                          value={formData.unitId}
                          onChange={(e) => setFormData({ ...formData, unitId: e.target.value })}
                          className="w-full px-3 py-2 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all"
                        >
                          {meta?.units.map((u) => (
                            <option key={u.id} value={u.id}>
                              {u.name} ({u.abbreviation})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          {t.prodAddBrand}
                        </label>
                        <select
                          value={formData.brandId}
                          onChange={(e) => setFormData({ ...formData, brandId: e.target.value })}
                          className="w-full px-3 py-2 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all"
                        >
                          <option value="">{t.prodAddUnspecified}</option>
                          {meta?.brands.map((b) => (
                            <option key={b.id} value={b.id}>
                              {b.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          {t.prodAddCost}
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={formData.unitCost}
                          onChange={(e) => setFormData({ ...formData, unitCost: e.target.value })}
                          className="w-full px-3.5 py-2 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl text-sm text-slate-800 font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          {t.prodAddPrice}
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={formData.unitSellPrice}
                          onChange={(e) => setFormData({ ...formData, unitSellPrice: e.target.value })}
                          className="w-full px-3.5 py-2 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl text-sm text-slate-800 font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          {t.prodAddReorder}
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={formData.reorderPoint}
                          onChange={(e) => setFormData({ ...formData, reorderPoint: e.target.value })}
                          placeholder="10"
                          className="w-full px-3.5 py-2 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl text-sm text-slate-800 font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all"
                        />
                      </div>
                    </div>

                    {/* Initial Stock Section */}
                    <div className="p-4 bg-slate-50/70 rounded-xl border border-slate-200/70 space-y-3">
                      <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                        <Layers className="w-4 h-4 text-sky-600" />
                        <span>{t.prodAddInitialStockTitle}</span>
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-medium text-slate-600 mb-1">
                            {t.prodAddInitialQty}
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={formData.initialStock}
                            onChange={(e) => setFormData({ ...formData, initialStock: e.target.value })}
                            className="w-full px-3.5 py-2 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl text-sm text-slate-800 font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-600 mb-1">
                            {t.prodAddWarehouse}
                          </label>
                          <select
                            disabled={Number(formData.initialStock) <= 0}
                            value={formData.warehouseId}
                            onChange={(e) => setFormData({ ...formData, warehouseId: e.target.value })}
                            className="w-full px-3 py-2 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 disabled:opacity-50 transition-all"
                          >
                            {meta?.warehouses.map((w) => (
                              <option key={w.id} value={w.id}>
                                {w.name} ({w.code})
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Modal Buttons */}
              <div className="px-6 py-3.5 bg-slate-50/80 border-t border-slate-200/80 flex items-center justify-end gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 rounded-xl text-sm font-medium transition-colors cursor-pointer"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  disabled={submittingAdd || loadingMeta}
                  className="px-5 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-semibold shadow-sm transition-all disabled:opacity-50 flex items-center gap-2 cursor-pointer"
                >
                  {submittingAdd && <RefreshCw className="w-4 h-4 animate-spin" />}
                  <span>{submittingAdd ? t.prodAddSaving : t.prodAddBtnSave}</span>
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body,
      )}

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
    </div>
  );
};
