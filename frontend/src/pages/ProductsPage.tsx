import React, { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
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
  Ban,
  Copy,
  Check,
  Database,
  Layers,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Tag,
} from 'lucide-react';
import { IssueStockModal } from '../components/IssueStockModal';
import { ReceiveStockModal } from '../components/ReceiveStockModal';
import { ReturnStockModal } from '../components/ReturnStockModal';
import { SaleStockModal } from '../components/SaleStockModal';
import { AddProductModal } from '../components/AddProductModal';
import { EditProductModal } from '../components/EditProductModal';
import { MasterDataModal } from '../components/MasterDataModal';
import { AuthImage } from '../components/ImageUploadField';
import FilterToolbar, {
  type FilterChip,
  type FilterField,
} from '@/components/ui/filter-toolbar';

export interface ProductsPageProps {
  initialSearch?: string;
  initialStockStatus?: 'all' | 'normal' | 'low_stock' | 'out_of_stock';
  filterNonce?: number;
  initialQuickAction?: 'receive' | 'issue' | 'add' | null;
  onQuickActionHandled?: () => void;
}

export const ProductsPage: React.FC<ProductsPageProps> = ({
  initialSearch = '',
  initialStockStatus = 'all',
  filterNonce = 0,
  initialQuickAction = null,
  onQuickActionHandled,
}) => {
  const { hasPermission } = useAuth();
  const { t, locale } = useLanguage();
  const { showToast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [stockStatus, setStockStatus] = useState<'all' | 'normal' | 'low_stock' | 'out_of_stock'>(initialStockStatus);
  const [activeStatus, setActiveStatus] = useState<'all' | 'active' | 'inactive'>('active');
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>('all');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [selectedBrandId, setSelectedBrandId] = useState<string>('all');
  const [selectedReturnPolicy, setSelectedReturnPolicy] = useState<string>('all');
  const [companies, setCompanies] = useState<{ id: string; name: string; code: string }[]>([]);
  const [categories, setCategories] = useState<{ id: string; name: string; code?: string }[]>([]);
  const [brands, setBrands] = useState<{ id: string; name: string; abbreviation?: string }[]>([]);
  const [suppliers, setSuppliers] = useState<{ id: string; name: string; contactName?: string | null }[]>([]);
  const [showMasterDataModal, setShowMasterDataModal] = useState(false);

  // Inline Lot Edit state inside Stock Detail Modal
  const [editingLotId, setEditingLotId] = useState<string | null>(null);
  const [lotEditSupplierId, setLotEditSupplierId] = useState<string>('');
  const [lotEditSupplierName, setLotEditSupplierName] = useState<string | null>(null);
  const [lotEditNote, setLotEditNote] = useState<string>('');
  const [lotEditPoNo, setLotEditPoNo] = useState<string | null>(null);
  const [loadingLotEdit, setLoadingLotEdit] = useState(false);
  const [savingLotEdit, setSavingLotEdit] = useState(false);
  const [lotEditError, setLotEditError] = useState<string | null>(null);
  const lotEditReqIdRef = useRef(0);
  const detailReqIdRef = useRef(0);
  const [exporting, setExporting] = useState(false);
  const [copiedSkuId, setCopiedSkuId] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'default' | 'partNo' | 'partName' | 'stock'>('default');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(0);
  const limit = 15;

  // Status Confirmation Modal
  const [confirmStatusModal, setConfirmStatusModal] = useState<{ product: Product; newStatus: boolean } | null>(null);
  const [togglingStatus, setTogglingStatus] = useState(false);
  const [statusActionError, setStatusActionError] = useState<string | null>(null);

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
    setStockStatus(initialStockStatus);
    setPage(0);
  }, [initialSearch, initialStockStatus, filterNonce]);

  useEffect(() => {
    api.getInventoryMeta()
      .then((m) => {
        if (m.companies) setCompanies(m.companies);
        if (m.categories) setCategories(m.categories);
        if (m.brands) setBrands(m.brands);
        if (m.suppliers) setSuppliers(m.suppliers);
      })
      .catch((err) => console.error('Failed to load companies for filter', err));
  }, []);

  const handleStartEditLot = async (lotId: string) => {
    const reqId = ++lotEditReqIdRef.current;
    setEditingLotId(lotId);
    setLotEditError(null);
    setLotEditSupplierName(null);
    setLoadingLotEdit(true);
    try {
      const detail = await api.getLotDetail(lotId);
      if (lotEditReqIdRef.current !== reqId) return;
      setLotEditSupplierId(detail.supplierId || '');
      setLotEditSupplierName(detail.supplierName || null);
      setLotEditNote(detail.note || '');
      setLotEditPoNo(detail.poNumber);
    } catch (err) {
      if (lotEditReqIdRef.current !== reqId) return;
      setLotEditError(
        err instanceof Error
          ? err.message
          : locale.startsWith('en')
          ? 'Failed to load lot details'
          : 'โหลดข้อมูล Lot ไม่สำเร็จ',
      );
    } finally {
      if (lotEditReqIdRef.current === reqId) {
        setLoadingLotEdit(false);
      }
    }
  };

  const handleSaveLotEdit = async () => {
    if (!editingLotId) return;
    setSavingLotEdit(true);
    setLotEditError(null);
    try {
      await api.updateLot(editingLotId, {
        supplierId: lotEditSupplierId || null,
        note: lotEditNote.trim() || null,
      });
      showToast({
        type: 'success',
        title: locale.startsWith('en') ? 'Lot updated' : 'อัปเดตข้อมูล Lot เรียบร้อยแล้ว',
      });
      setEditingLotId(null);
      if (selectedProduct) {
        void handleOpenStockDetail(selectedProduct);
      }
    } catch (err) {
      setLotEditError(
        err instanceof Error
          ? err.message
          : locale.startsWith('en')
          ? 'Failed to save lot changes'
          : 'บันทึกข้อมูล Lot ไม่สำเร็จ',
      );
    } finally {
      setSavingLotEdit(false);
    }
  };

  const loadProducts = useCallback(async (
    query: string,
    pageNum: number,
    status: string = 'all',
    companyId: string = 'all',
    activeFilter: 'all' | 'active' | 'inactive' = 'active',
  ) => {
    setLoading(true);
    try {
      const data = await api.searchProducts({
        q: query || undefined,
        companyId: companyId !== 'all' ? companyId : undefined,
        categoryId: selectedCategoryId !== 'all' ? selectedCategoryId : undefined,
        brandId: selectedBrandId !== 'all' ? selectedBrandId : undefined,
        returnPolicy: selectedReturnPolicy !== 'all' ? selectedReturnPolicy : undefined,
        stockStatus: status !== 'all' ? status : undefined,
        status: activeFilter,
        limit,
        offset: pageNum * limit,
      });
      setProducts(data.items);
    } catch (err) {
      console.error('Failed to load products', err);
    } finally {
      setLoading(false);
    }
  }, [limit, selectedCategoryId, selectedBrandId, selectedReturnPolicy]);

  useEffect(() => {
    setStockStatus(initialStockStatus);
    setPage(0);
  }, [initialStockStatus]);

  useEffect(() => {
    if (!initialQuickAction) return;
    if (initialQuickAction === 'receive') {
      setReceiveTargetProduct(null);
      setShowReceiveModal(true);
    } else if (initialQuickAction === 'issue') {
      setIssueTargetProduct(null);
      setShowIssueModal(true);
    } else if (initialQuickAction === 'add') {
      setShowAddModal(true);
    }
    onQuickActionHandled?.();
  }, [initialQuickAction, onQuickActionHandled]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadProducts(searchTerm, page, stockStatus, selectedCompanyId, activeStatus);
    }, searchTerm ? 200 : 0);
    return () => clearTimeout(timer);
  }, [loadProducts, searchTerm, page, stockStatus, selectedCompanyId, activeStatus]);

  const hasActiveFilters =
    searchTerm.trim() !== '' ||
    stockStatus !== 'all' ||
    activeStatus !== 'active' ||
    selectedCompanyId !== 'all' ||
    selectedCategoryId !== 'all' ||
    selectedBrandId !== 'all' ||
    selectedReturnPolicy !== 'all';

  const handleResetFilters = () => {
    setSearchTerm('');
    setStockStatus('all');
    setActiveStatus('active');
    setSelectedCompanyId('all');
    setSelectedCategoryId('all');
    setSelectedBrandId('all');
    setSelectedReturnPolicy('all');
    setPage(0);
  };

  const isEn = locale.startsWith('en');

  const productFilterFields = useMemo<FilterField[]>(() => {
    const fields: FilterField[] = [
      {
        id: 'stockStatus',
        label: t.prodFilterStock,
        icon: <Layers size={14} />,
        options: [
          {
            value: 'normal',
            label: t.prodFilterNormal,
            icon: <span className="w-2 h-2 rounded-full bg-emerald-500" />,
          },
          {
            value: 'low_stock',
            label: t.prodFilterLow,
            icon: <span className="w-2 h-2 rounded-full bg-amber-500" />,
          },
          {
            value: 'out_of_stock',
            label: t.prodFilterEmpty,
            icon: <span className="w-2 h-2 rounded-full bg-rose-500" />,
          },
        ],
      },
      {
        id: 'returnPolicy',
        label: isEn ? 'Return Policy' : 'นโยบายการคืน',
        icon: <RotateCcw size={14} />,
        options: [
          {
            value: 'none',
            label: isEn ? 'Consumable' : 'ของสิ้นเปลือง',
            icon: <span className="w-2 h-2 rounded-full bg-emerald-500" />,
          },
          {
            value: 'full',
            label: isEn ? 'Full Return' : 'คืนเต็มจำนวน',
            icon: <span className="w-2 h-2 rounded-full bg-sky-500" />,
          },
          {
            value: 'partial',
            label: isEn ? 'Partial Return' : 'คืนบางส่วน',
            icon: <span className="w-2 h-2 rounded-full bg-amber-500" />,
          },
          {
            value: 'container_only',
            label: isEn ? 'Container Only' : 'คืนเฉพาะภาชนะ',
            icon: <span className="w-2 h-2 rounded-full bg-violet-500" />,
          },
        ],
      },
      {
        id: 'activeStatus',
        label: isEn ? 'Item Status' : 'สถานะสินค้า',
        icon: <CheckCircle2 size={14} />,
        options: [
          {
            value: 'active',
            label: t.prodStatusActive,
            icon: <span className="w-2 h-2 rounded-full bg-emerald-500" />,
          },
          {
            value: 'inactive',
            label: t.prodStatusInactive,
            icon: <span className="w-2 h-2 rounded-full bg-rose-500" />,
          },
          {
            value: 'all',
            label: t.prodStatusAllShort,
            icon: <span className="w-2 h-2 rounded-full bg-slate-400" />,
          },
        ],
      },
    ];
    if (categories.length > 0) {
      fields.push({
        id: 'category',
        label: isEn ? 'Category' : 'หมวดหมู่สินค้า',
        icon: <Package size={14} />,
        options: categories.map((cat) => ({
          value: cat.id,
          label: cat.name,
        })),
      });
    }
    if (brands.length > 0) {
      fields.push({
        id: 'brand',
        label: isEn ? 'Brand' : 'ยี่ห้อ / แบรนด์',
        icon: <Tag size={14} />,
        options: brands.map((b) => ({
          value: b.id,
          label: b.abbreviation ? `${b.name} (${b.abbreviation})` : b.name,
        })),
      });
    }
    if (companies.length > 0) {
      fields.push({
        id: 'company',
        label: t.prodCompanyFilterLabel,
        icon: <Building2 size={14} />,
        options: companies.map((c) => ({
          value: c.id,
          label: `${c.code} - ${c.name}`,
        })),
      });
    }
    return fields;
  }, [companies, categories, brands, isEn, t]);

  const activeProductFilters = useMemo<FilterChip[]>(() => {
    const chips: FilterChip[] = [];
    if (stockStatus !== 'all') {
      const labelMap: Record<string, string> = {
        normal: t.prodFilterNormal,
        low_stock: t.prodFilterLow,
        out_of_stock: t.prodFilterEmpty,
      };
      chips.push({
        id: 'stockStatus',
        label: t.prodFilterStock,
        value: labelMap[stockStatus] ?? stockStatus,
        optionValue: stockStatus,
      });
    }
    if (selectedCategoryId !== 'all') {
      const cat = categories.find((c) => c.id === selectedCategoryId);
      chips.push({
        id: 'category',
        label: isEn ? 'Category' : 'หมวดหมู่',
        value: cat ? cat.name : selectedCategoryId,
        optionValue: selectedCategoryId,
      });
    }
    if (selectedBrandId !== 'all') {
      const br = brands.find((b) => b.id === selectedBrandId);
      chips.push({
        id: 'brand',
        label: isEn ? 'Brand' : 'แบรนด์',
        value: br ? br.name : selectedBrandId,
        optionValue: selectedBrandId,
      });
    }
    if (selectedReturnPolicy !== 'all') {
      const policyMap: Record<string, string> = {
        none: isEn ? 'Consumable' : 'ของสิ้นเปลือง',
        full: isEn ? 'Full Return' : 'คืนเต็มจำนวน',
        partial: isEn ? 'Partial Return' : 'คืนบางส่วน',
        container_only: isEn ? 'Container Only' : 'คืนเฉพาะภาชนะ',
      };
      chips.push({
        id: 'returnPolicy',
        label: isEn ? 'Return Policy' : 'นโยบายการคืน',
        value: policyMap[selectedReturnPolicy] ?? selectedReturnPolicy,
        optionValue: selectedReturnPolicy,
      });
    }
    if (activeStatus !== 'active') {
      chips.push({
        id: 'activeStatus',
        label: isEn ? 'Item Status' : 'สถานะสินค้า',
        value: activeStatus === 'inactive' ? t.prodStatusInactive : t.prodStatusAllShort,
        optionValue: activeStatus,
      });
    }
    if (selectedCompanyId !== 'all') {
      const comp = companies.find((c) => c.id === selectedCompanyId);
      chips.push({
        id: 'company',
        label: t.prodCompanyFilterLabel,
        value: comp ? `${comp.code} - ${comp.name}` : selectedCompanyId,
        optionValue: selectedCompanyId,
      });
    }
    return chips;
  }, [
    stockStatus,
    activeStatus,
    selectedCompanyId,
    selectedCategoryId,
    selectedBrandId,
    selectedReturnPolicy,
    companies,
    categories,
    brands,
    isEn,
    t,
  ]);

  const handleAddProductFilter = (chip: FilterChip) => {
    const raw = chip.optionValue ?? chip.value ?? '';
    if (chip.id === 'stockStatus') {
      setStockStatus(raw as 'all' | 'normal' | 'low_stock' | 'out_of_stock');
    } else if (chip.id === 'category') {
      setSelectedCategoryId(raw);
    } else if (chip.id === 'brand') {
      setSelectedBrandId(raw);
    } else if (chip.id === 'returnPolicy') {
      setSelectedReturnPolicy(raw);
    } else if (chip.id === 'activeStatus') {
      setActiveStatus(raw as 'active' | 'inactive' | 'all');
    } else if (chip.id === 'company') {
      setSelectedCompanyId(raw);
    }
    setPage(0);
  };

  const handleRemoveProductFilter = (id: string) => {
    if (id === 'stockStatus') setStockStatus('all');
    else if (id === 'category') setSelectedCategoryId('all');
    else if (id === 'brand') setSelectedBrandId('all');
    else if (id === 'returnPolicy') setSelectedReturnPolicy('all');
    else if (id === 'activeStatus') setActiveStatus('active');
    else if (id === 'company') setSelectedCompanyId('all');
    setPage(0);
  };

  const handleCopySku = async (product: Product) => {
    if (!product.partNo || typeof navigator === 'undefined' || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(product.partNo);
      setCopiedSkuId(product.id);
      showToast({ type: 'info', title: t.prodCopiedSku, description: product.partNo });
      setTimeout(() => {
        setCopiedSkuId((prev) => (prev === product.id ? null : prev));
      }, 1800);
    } catch {
      // ignore clipboard error
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (page !== 0) {
      setPage(0);
    } else {
      loadProducts(searchTerm, 0, stockStatus, selectedCompanyId, activeStatus);
    }
  };

  const handleConfirmToggleStatus = async () => {
    if (!confirmStatusModal) return;
    setTogglingStatus(true);
    setStatusActionError(null);
    try {
      await api.updateProductStatus(confirmStatusModal.product.id, confirmStatusModal.newStatus);
      const toggledName = confirmStatusModal.product.partName;
      const toggledToActive = confirmStatusModal.newStatus;
      setConfirmStatusModal(null);
      showToast({
        type: 'success',
        title: toggledToActive ? t.prodToastReactivated : t.prodToastDeactivated,
        description: toggledName,
      });
      await loadProducts(searchTerm, page, stockStatus, selectedCompanyId, activeStatus);
    } catch (err) {
      setStatusActionError(err instanceof Error ? err.message : t.prodErrToggleStatus);
    } finally {
      setTogglingStatus(false);
    }
  };

  const handleOpenStockDetail = async (product: Product) => {
    const reqId = ++detailReqIdRef.current;
    lotEditReqIdRef.current += 1;
    setEditingLotId(null);
    setLotEditError(null);
    setSelectedProduct(product);
    setModalTab('warehouses');
    setLoadingDetail(true);
    setMovements([]);
    try {
      const [detail, movs] = await Promise.all([
        api.getProductStock(product.id),
        api.getStockMovements({ itemId: product.id, limit: 30 }),
      ]);
      if (detailReqIdRef.current !== reqId) return;
      setStockDetail(detail);
      setMovements(movs.movements);
    } catch (err) {
      if (detailReqIdRef.current !== reqId) return;
      console.error('Failed to load stock detail or movements', err);
    } finally {
      if (detailReqIdRef.current === reqId) {
        setLoadingDetail(false);
      }
    }
  };

  const handleCloseDetail = () => {
    detailReqIdRef.current += 1;
    lotEditReqIdRef.current += 1;
    setSelectedProduct(null);
    setStockDetail(null);
    setMovements([]);
    setEditingLotId(null);
    setLotEditSupplierId('');
    setLotEditSupplierName(null);
    setLotEditNote('');
    setLotEditPoNo(null);
    setLotEditError(null);
    setLoadingLotEdit(false);
  };

  useEffect(() => {
    if (!selectedProduct) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        showIssueModal ||
        showReceiveModal ||
        showEditModal ||
        showAddModal ||
        showReturnModal ||
        showSaleModal ||
        showMasterDataModal ||
        confirmStatusModal
      ) {
        return;
      }
      if (e.key === 'Escape' && !savingLotEdit) {
        if (editingLotId) {
          lotEditReqIdRef.current += 1;
          setEditingLotId(null);
          setLotEditError(null);
        } else {
          handleCloseDetail();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    selectedProduct,
    editingLotId,
    savingLotEdit,
    showIssueModal,
    showReceiveModal,
    showEditModal,
    showAddModal,
    showReturnModal,
    showSaleModal,
    showMasterDataModal,
    confirmStatusModal,
  ]);

  const handleSort = (col: 'partNo' | 'partName' | 'stock') => {
    const initialDir: 'asc' | 'desc' = col === 'stock' ? 'desc' : 'asc';
    const secondDir: 'asc' | 'desc' = initialDir === 'asc' ? 'desc' : 'asc';
    if (sortBy === col) {
        if (sortDir === initialDir) {
          setSortDir(secondDir);
        } else {
          setSortBy('default');
          setSortDir('asc');
        }
      } else {
        setSortBy(col);
        setSortDir(col === 'stock' ? 'desc' : 'asc');
        setSortDir(initialDir);
      }
    };

    const sortedProducts = useMemo(() => {
      if (sortBy === 'default') return products;
      const dir = sortDir === 'asc' ? 1 : -1;
      return [...products].sort((a, b) => {
        if (sortBy === 'partNo') {
          return (a.partNo || '').localeCompare(b.partNo || '', locale) * dir;
        }
        if (sortBy === 'partName') {
          return (a.partName || '').localeCompare(b.partName || '', locale) * dir;
        }
        const aQty = Number(a.quantityAvailable ?? a.quantityOnHand ?? 0);
        const bQty = Number(b.quantityAvailable ?? b.quantityOnHand ?? 0);
        return (aQty - bQty) * dir;
      });
    }, [products, sortBy, sortDir, locale]);

    const handleExport = async () => {
      try {
        setExporting(true);
        await api.downloadStockExcel({
          q: searchTerm || undefined,
          companyId: selectedCompanyId !== 'all' ? selectedCompanyId : undefined,
          categoryId: selectedCategoryId !== 'all' ? selectedCategoryId : undefined,
          brandId: selectedBrandId !== 'all' ? selectedBrandId : undefined,
          returnPolicy: selectedReturnPolicy !== 'all' ? selectedReturnPolicy : undefined,
          stockStatus: stockStatus !== 'all' ? stockStatus : undefined,
          activeStatus,
        });
        showToast({ type: 'success', title: t.prodToastExportSuccess });
      } catch (err: unknown) {
        showToast({ type: 'error', title: err instanceof Error ? err.message : t.prodErrExport });
      } finally {
        setExporting(false);
      }
    };

    return (
      <div className="space-y-6 animate-fadeIn">
        {/* Page Header — Tier 1: Title & Catalog Management Actions */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight font-display flex items-center gap-2.5">
              <Package className="w-6 h-6 text-sky-600 shrink-0" />
              <span>{t.prodTitle}</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              {t.prodSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {(hasPermission('inventory.update') || hasPermission('inventory.create')) && (
              <button
                type="button"
                onClick={() => setShowAddModal(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-[#0B192C] hover:bg-[#162D4C] text-white text-xs sm:text-sm font-semibold rounded-lg shadow-sm transition-all whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-4 h-4 text-sky-400" />
                <span>{t.prodBtnAdd}</span>
              </button>
            )}

            {hasPermission('inventory.update') && (
              <button
                type="button"
                onClick={() => setShowMasterDataModal(true)}
                className="flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-sky-50 text-slate-700 hover:text-sky-700 border border-slate-200/90 hover:border-sky-200 text-xs sm:text-sm font-medium rounded-lg shadow-sm transition-all whitespace-nowrap cursor-pointer"
                title={locale.startsWith('en') ? 'Manage Brands, Categories & Units' : 'จัดการแบรนด์ หมวดหมู่ และหน่วยนับ'}
              >
                <Database className="w-4 h-4 text-sky-600" />
                <span>{locale.startsWith('en') ? 'Master Data' : 'ข้อมูลหลัก'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleExport}
              disabled={exporting}
              className="flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200/90 text-xs sm:text-sm font-medium rounded-lg shadow-sm transition-all disabled:opacity-50 whitespace-nowrap cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              <span>{exporting ? t.loading : t.prodBtnExport}</span>
            </button>

            <button
              type="button"
              onClick={() => loadProducts(searchTerm, page, stockStatus, selectedCompanyId, activeStatus)}
              title={t.refresh}
              aria-label={t.refresh}
              className="w-9 h-9 inline-flex items-center justify-center bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 border border-slate-200/90 rounded-lg shadow-sm transition-all shrink-0 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-sky-600' : ''}`} />
            </button>
          </div>
        </div>

        {/* Tier 2: Quick Stock Operations (4-Column Compact Action Cards — Marine Navy & Sky Brand Theme) */}
        {hasPermission('inventory.create') && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <button
              type="button"
              onClick={() => {
                setIssueTargetProduct(null);
                setShowIssueModal(true);
              }}
              className="group bg-white hover:bg-sky-50/40 px-3.5 py-2.5 rounded-xl border border-slate-200/85 hover:border-sky-300 shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:shadow-md hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 flex items-center gap-3 text-left cursor-pointer"
            >
              <div className="w-9 h-9 rounded-lg bg-sky-50 group-hover:bg-[#0B192C] group-hover:text-sky-300 group-hover:border-[#0B192C] group-hover:scale-105 text-sky-700 border border-sky-200/70 flex items-center justify-center shrink-0 transition-all duration-200">
                <PackageMinus className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-semibold text-slate-800 group-hover:text-[#0B192C] truncate transition-colors">
                  {t.prodBtnIssue}
                </div>
                <div className="text-[11px] text-slate-400 truncate">
                  {locale.startsWith('en') ? 'Borrow or consume stock' : 'เบิกใช้งาน / ยืมพัสดุ'}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setShowReturnModal(true)}
              className="group bg-white hover:bg-sky-50/40 px-3.5 py-2.5 rounded-xl border border-slate-200/85 hover:border-sky-300 shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:shadow-md hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 flex items-center gap-3 text-left cursor-pointer"
            >
              <div className="w-9 h-9 rounded-lg bg-sky-50 group-hover:bg-[#0B192C] group-hover:text-sky-300 group-hover:border-[#0B192C] group-hover:scale-105 text-sky-700 border border-sky-200/70 flex items-center justify-center shrink-0 transition-all duration-200">
                <RotateCcw className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-semibold text-slate-800 group-hover:text-[#0B192C] truncate transition-colors">
                  {t.prodBtnReturn}
                </div>
                <div className="text-[11px] text-slate-400 truncate">
                  {locale.startsWith('en') ? 'Return borrowed items' : 'รับคืนพัสดุตามใบเบิก'}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setSaleTargetProduct(null);
                setShowSaleModal(true);
              }}
              className="group bg-white hover:bg-sky-50/40 px-3.5 py-2.5 rounded-xl border border-slate-200/85 hover:border-sky-300 shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:shadow-md hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 flex items-center gap-3 text-left cursor-pointer"
            >
              <div className="w-9 h-9 rounded-lg bg-sky-50 group-hover:bg-[#0B192C] group-hover:text-sky-300 group-hover:border-[#0B192C] group-hover:scale-105 text-sky-700 border border-sky-200/70 flex items-center justify-center shrink-0 transition-all duration-200">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-semibold text-slate-800 group-hover:text-[#0B192C] truncate transition-colors">
                  {t.prodBtnSale}
                </div>
                <div className="text-[11px] text-slate-400 truncate">
                  {locale.startsWith('en') ? 'Issue stock for sales' : 'บันทึกใบขาย / ตัดสต็อกขาย'}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setReceiveTargetProduct(null);
                setShowReceiveModal(true);
              }}
              className="group bg-white hover:bg-sky-50/40 px-3.5 py-2.5 rounded-xl border border-slate-200/85 hover:border-sky-300 shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:shadow-md hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 flex items-center gap-3 text-left cursor-pointer"
            >
              <div className="w-9 h-9 rounded-lg bg-sky-50 group-hover:bg-[#0B192C] group-hover:text-sky-300 group-hover:border-[#0B192C] group-hover:scale-105 text-sky-700 border border-sky-200/70 flex items-center justify-center shrink-0 transition-all duration-200">
                <PackagePlus className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-semibold text-slate-800 group-hover:text-[#0B192C] truncate transition-colors">
                  {t.prodBtnReceive}
                </div>
                <div className="text-[11px] text-slate-400 truncate">
                  {locale.startsWith('en') ? 'Receive new stock lot' : 'รับพัสดุเข้าคลัง / สร้างล็อต'}
                </div>
              </div>
            </button>
          </div>
        )}

        {/* Search & Filters */}
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-3">
          {/* Row 1: Search Input */}
          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Search className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(0);
                }}
                placeholder={t.prodSearchPlaceholder}
                className="w-full h-10 pl-10 pr-9 bg-white border border-slate-200/90 hover:border-slate-300 rounded-lg text-slate-800 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    setPage(0);
                  }}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="h-10 px-5 bg-[#0B192C] hover:bg-[#162D4C] text-white font-semibold rounded-lg text-sm shadow-sm transition-all whitespace-nowrap cursor-pointer"
            >
              {t.search}
            </button>
          </form>

          {/* Row 2: Animated Filter Toolbar */}
          <div className="pt-2.5 border-t border-slate-100 flex items-center gap-2.5">
            <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <FilterToolbar
              filters={activeProductFilters}
              onRemove={handleRemoveProductFilter}
              onClearAll={() => {
                setStockStatus('all');
                setActiveStatus('active');
                setSelectedCompanyId('all');
                setSelectedCategoryId('all');
                setSelectedBrandId('all');
                setSelectedReturnPolicy('all');
                setPage(0);
              }}
              label={isEn ? 'Product filters' : 'ตัวกรองสินค้า'}
              emptyLabel={isEn ? 'All active products (no extra filters)' : 'แสดงสินค้าที่เปิดใช้งานทั้งหมด'}
              clearLabel={t.prodClearFilters}
              addFilter={{
                fields: productFilterFields,
                onAdd: handleAddProductFilter,
                label: isEn ? 'Add filter' : 'เพิ่มตัวกรอง',
                backLabel: isEn ? 'Back to filters' : 'กลับไปเลือกหัวข้อ',
                align: 'end',
              }}
            />
          </div>
        </div>

        {/* Products Table Card */}
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50/90 border-b border-slate-200/80 text-xs uppercase font-semibold text-slate-500 tracking-wider">
                <tr>
                  <th className="px-5 py-3.5 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleSort('partNo')}
                      className="inline-flex items-center gap-1 hover:text-slate-800 transition-colors cursor-pointer"
                    >
                      <span>{t.prodTableSku}</span>
                      {sortBy === 'partNo' ? (
                        sortDir === 'asc' ? <ArrowUp className="w-3.5 h-3.5 text-sky-600" /> : <ArrowDown className="w-3.5 h-3.5 text-sky-600" />
                      ) : (
                        <ArrowUpDown className="w-3 h-3 text-slate-300" />
                      )}
                    </button>
                  </th>
                  <th className="px-5 py-3.5 min-w-[200px]">
                    <button
                      type="button"
                      onClick={() => handleSort('partName')}
                      className="inline-flex items-center gap-1 hover:text-slate-800 transition-colors cursor-pointer"
                    >
                      <span>{t.prodTableName}</span>
                      {sortBy === 'partName' ? (
                        sortDir === 'asc' ? <ArrowUp className="w-3.5 h-3.5 text-sky-600" /> : <ArrowDown className="w-3.5 h-3.5 text-sky-600" />
                      ) : (
                        <ArrowUpDown className="w-3 h-3 text-slate-300" />
                      )}
                    </button>
                  </th>
                  <th className="px-5 py-3.5 min-w-[150px]">{t.prodTableCategory}</th>
                  <th className="px-5 py-3.5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleSort('stock')}
                      className="inline-flex items-center gap-1 ml-auto hover:text-slate-800 transition-colors cursor-pointer"
                    >
                      <span>{t.prodTableQty}</span>
                      {sortBy === 'stock' ? (
                        sortDir === 'asc' ? <ArrowUp className="w-3.5 h-3.5 text-sky-600" /> : <ArrowDown className="w-3.5 h-3.5 text-sky-600" />
                      ) : (
                        <ArrowUpDown className="w-3 h-3 text-slate-300" />
                      )}
                    </button>
                  </th>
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
                      <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
                        <Package className="w-6 h-6" />
                      </div>
                      <div className="text-sm font-semibold text-slate-600">{t.prodNoData}</div>
                      {hasActiveFilters && (
                        <button
                          type="button"
                          onClick={handleResetFilters}
                          className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>{t.prodClearFilters}</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ) : (
                  sortedProducts.map((p) => {
                    const availableNum = Number(p.quantityAvailable ?? p.quantityOnHand);
                    const reorderNum = p.reorderPoint !== null ? Number(p.reorderPoint) : null;
                    const effectiveLowThreshold = reorderNum ?? 5;
                    const isOutOfStock = availableNum <= 0;
                    const isLowStock = !isOutOfStock && availableNum <= effectiveLowThreshold;
                    const stockRatioPct =
                      reorderNum !== null && reorderNum > 0
                        ? Math.max(isOutOfStock ? 0 : 8, Math.min(100, Math.round((availableNum / (reorderNum * 2)) * 100)))
                        : null;

                    return (
                      <tr
                        key={p.id}
                        className={
                          p.isActive === false
                            ? 'bg-slate-50/60 opacity-75 hover:opacity-100 transition-all'
                            : 'hover:bg-slate-50/70 transition-colors'
                        }
                      >
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            {p.companyCode && (
                              <span
                                className={`text-[10px] font-bold px-1.5 py-0.5 rounded border uppercase tracking-wider ${p.companyCode === 'M' || p.companyCode === 'CM'
                                    ? 'bg-blue-50 text-blue-700 border-blue-200'
                                    : p.companyCode === 'A' || p.companyCode === 'CA'
                                      ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                      : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  }`}
                                title={p.companyName || p.companyCode}
                              >
                                {p.companyCode}
                              </span>
                            )}
                            {p.partNo ? (
                              <button
                                type="button"
                                onClick={() => void handleCopySku(p)}
                                title={t.prodCopySkuTitle}
                                className="group/sku inline-flex items-center gap-1 font-mono text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 hover:bg-sky-50 text-slate-700 hover:text-sky-700 border border-slate-200/60 hover:border-sky-200 tabular-nums transition-colors cursor-pointer"
                              >
                                <span>{p.partNo}</span>
                                {copiedSkuId === p.id ? (
                                  <Check className="w-3 h-3 text-emerald-600" />
                                ) : (
                                  <Copy className="w-3 h-3 text-slate-400 opacity-0 group-hover/sku:opacity-100 transition-opacity" />
                                )}
                              </button>
                            ) : (
                              <span className="text-slate-400">-</span>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-3.5 font-semibold text-slate-800 max-w-[280px] lg:max-w-[320px]">
                          <div className="flex items-center justify-between gap-3 min-w-0">
                            <button
                              type="button"
                              onClick={() => handleOpenStockDetail(p)}
                              title={p.partName}
                              className="truncate min-w-0 text-left font-semibold text-slate-800 hover:text-sky-700 hover:underline decoration-sky-300 underline-offset-2 transition-colors cursor-pointer"
                            >
                              {p.partName}
                            </button>
                            {p.returnPolicy === 'none' ? (
                              <span className="shrink-0 min-w-[76px] text-center text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 whitespace-nowrap">
                                {t.returnPolicyNoneShort}
                              </span>
                            ) : p.returnPolicy === 'partial' ? (
                              <span className="shrink-0 min-w-[76px] text-center text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200/80 whitespace-nowrap">
                                {t.returnPolicyPartialShort}
                              </span>
                            ) : p.returnPolicy === 'full' ? (
                              <span className="shrink-0 min-w-[76px] text-center text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/80 whitespace-nowrap">
                                {t.returnPolicyFullShort}
                              </span>
                            ) : p.returnPolicy === 'container_only' ? (
                              <span className="shrink-0 min-w-[76px] text-center text-[10px] font-semibold px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200/80 whitespace-nowrap">
                                {t.returnPolicyContainerOnlyShort}
                              </span>
                            ) : null}
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-slate-600 text-xs sm:text-sm max-w-[190px]">
                          <div className="truncate" title={p.categoryName || undefined}>{p.categoryName || '-'}</div>
                          {p.brandName && (
                            <div className="text-xs text-slate-400 mt-0.5 truncate" title={p.brandName}>{t.prodTableBrand}: {p.brandName}</div>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-right whitespace-nowrap tabular-nums">
                          <div>
                            <span
                              className={`font-mono ${isOutOfStock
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
                          {Number(p.quantityReserved || 0) > 0 && (
                            <div className="text-[11px] font-mono text-amber-600 mt-0.5">
                              {locale.startsWith('en') ? 'Avail' : 'พร้อมใช้'}{' '}
                              {Number(p.quantityAvailable ?? 0).toLocaleString(locale, { maximumFractionDigits: 3 })}
                              {' · '}
                              {locale.startsWith('en') ? 'Res' : 'จอง'}{' '}
                              {Number(p.quantityReserved ?? 0).toLocaleString(locale, { maximumFractionDigits: 3 })}
                            </div>
                          )}
                          {stockRatioPct !== null && (
                            <div className="w-20 ml-auto mt-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all ${isOutOfStock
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
                          {p.isActive === false ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-300 whitespace-nowrap">
                              <Ban className="w-3.5 h-3.5 text-slate-500" />
                              {t.prodStatusInactive}
                            </span>
                          ) : isOutOfStock ? (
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
                            {hasPermission('inventory.create') && p.isActive !== false && (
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
                              <>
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
                                {p.isActive !== false ? (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmStatusModal({ product: p, newStatus: false })}
                                    title={t.prodDeactivateBtn}
                                    aria-label={t.prodDeactivateBtn}
                                    className="p-1.5 bg-white border border-slate-200/90 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-colors cursor-pointer"
                                  >
                                    <Ban className="w-4 h-4" />
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmStatusModal({ product: p, newStatus: true })}
                                    title={t.prodReactivateBtn}
                                    aria-label={t.prodReactivateBtn}
                                    className="p-1.5 bg-white border border-slate-200/90 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 hover:border-emerald-200 transition-colors cursor-pointer"
                                  >
                                    <RotateCcw className="w-4 h-4" />
                                  </button>
                                )}
                              </>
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
                        ) : Number(stockDetail.quantityAvailable) <= (selectedProduct.reorderPoint !== null ? Number(selectedProduct.reorderPoint) : 5) ? (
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
                  {hasPermission('inventory.create') && selectedProduct.isActive !== false && (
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
                  className={`pb-2.5 text-xs font-semibold flex items-center gap-1.5 transition-colors border-b-2 cursor-pointer ${modalTab === 'warehouses'
                      ? 'border-sky-600 text-sky-600'
                      : 'border-transparent text-slate-500 hover:text-slate-700'
                    }`}
                >
                  <Building2 className="w-4 h-4" />
                  <span>{t.prodTabWarehouses}</span>
                </button>
                <button
                  onClick={() => setModalTab('movements')}
                  className={`pb-2.5 text-xs font-semibold flex items-center gap-1.5 transition-colors border-b-2 cursor-pointer ${modalTab === 'movements'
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
                {selectedProduct.imagePath && (
                  <div className="flex items-center gap-4 p-3 bg-slate-50/80 border border-slate-200/80 rounded-xl">
                    <AuthImage
                      storageKey={selectedProduct.imagePath}
                      alt={selectedProduct.partName}
                      className="w-20 h-20 rounded-lg object-cover border border-slate-200 shrink-0"
                      previewable
                    />
                    <div className="text-xs text-slate-600 space-y-1 min-w-0">
                      <div className="font-semibold text-slate-800 truncate">{selectedProduct.partName}</div>
                      {selectedProduct.barcode && (
                        <div className="font-mono text-[11px] text-slate-500">
                          Stock Code: <span className="font-semibold text-slate-700">{selectedProduct.barcode}</span>
                        </div>
                      )}
                      {selectedProduct.unitSellPrice !== null && selectedProduct.unitSellPrice !== undefined && (
                        <div className="font-mono text-[11px] text-slate-500">
                          {locale.startsWith('en') ? 'Unit Price:' : 'ราคาขาย:'}{' '}
                          <span className="font-semibold text-slate-800">
                            ฿{Number(selectedProduct.unitSellPrice).toLocaleString(locale, { minimumFractionDigits: 2 })}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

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

                    {/* Lot Breakdown + Inline Edit (PATCH /inventory/item-lots/:id) */}
                    {stockDetail && stockDetail.warehouses.some((wh) => wh.lots && wh.lots.length > 0) && (
                      <div className="mt-5 space-y-2.5">
                        <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
                          <Layers className="w-4 h-4 text-sky-600" />
                          <span>{locale.startsWith('en') ? 'Stock Lots (Click edit to update supplier/note)' : 'รายการ Lot คงเหลือ (แก้ไขซัพพลายเออร์ / หมายเหตุได้)'}</span>
                        </h4>
                        <div className="border border-slate-200/80 rounded-xl divide-y divide-slate-100 overflow-hidden">
                          {stockDetail.warehouses.flatMap((wh) => wh.lots || []).map((lot) => {
                            const isEditingThis = editingLotId === lot.lotId;
                            return (
                              <div key={lot.lotId} className="p-3 bg-white hover:bg-slate-50/50 space-y-2.5">
                                <div className="flex items-center justify-between gap-2 text-xs">
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span className="font-mono font-bold text-slate-800 px-2 py-0.5 rounded bg-slate-100 border border-slate-200/70">
                                      {lot.lotNumber || lot.lotId.slice(0, 8)}
                                    </span>
                                    <span className="text-slate-500 font-mono tabular-nums">
                                      {locale.startsWith('en') ? 'Balance:' : 'คงเหลือ:'}{' '}
                                      <strong className="text-emerald-700">{lot.quantityOnHand}</strong>
                                    </span>
                                  </div>
                                  {!isEditingThis && hasPermission('inventory.update') && (
                                    <button
                                      type="button"
                                      onClick={() => void handleStartEditLot(lot.lotId)}
                                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200/80 transition-colors cursor-pointer"
                                    >
                                      <Pencil className="w-3 h-3" />
                                      <span>{locale.startsWith('en') ? 'Edit Lot' : 'แก้ไข Lot'}</span>
                                    </button>
                                  )}
                                </div>

                                {isEditingThis && (
                                  <div className="p-3 bg-slate-50 border border-sky-200/80 rounded-lg space-y-2.5">
                                    {loadingLotEdit ? (
                                      <div className="text-xs text-slate-500 flex items-center gap-1.5">
                                        <RefreshCw className="w-3.5 h-3.5 animate-spin text-sky-600" />
                                        <span>{t.loading}</span>
                                      </div>
                                    ) : (
                                      <>
                                        {lotEditError && (
                                          <div className="text-xs text-rose-600 font-medium">{lotEditError}</div>
                                        )}
                                        {lotEditPoNo && (
                                          <div className="text-[11px] text-slate-500 font-mono">
                                            PO: <strong className="text-slate-700">{lotEditPoNo}</strong>
                                          </div>
                                        )}
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                          <div>
                                            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                                              {locale.startsWith('en') ? 'Supplier' : 'ซัพพลายเออร์'}
                                            </label>
                                            <select
                                              value={lotEditSupplierId}
                                              onChange={(e) => setLotEditSupplierId(e.target.value)}
                                              disabled={savingLotEdit}
                                              className="w-full h-8 px-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-sky-500"
                                            >
                                              <option value="">
                                                {locale.startsWith('en') ? '— No supplier —' : '— ไม่ระบุซัพพลายเออร์ —'}
                                              </option>
                                              {lotEditSupplierId && !suppliers.some((s) => s.id === lotEditSupplierId) && (
                                                <option value={lotEditSupplierId}>
                                                  {lotEditSupplierName || lotEditSupplierId.slice(0, 8)}
                                                </option>
                                              )}
                                              {suppliers.map((s) => (
                                                <option key={s.id} value={s.id}>
                                                  {s.name}
                                                </option>
                                              ))}
                                            </select>
                                          </div>
                                          <div>
                                            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                                              {locale.startsWith('en') ? 'Note' : 'หมายเหตุ Lot'}
                                            </label>
                                            <input
                                              type="text"
                                              value={lotEditNote}
                                              onChange={(e) => setLotEditNote(e.target.value)}
                                              disabled={savingLotEdit}
                                              placeholder={locale.startsWith('en') ? 'Optional note...' : 'หมายเหตุเพิ่มเติม...'}
                                              className="w-full h-8 px-2.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-sky-500"
                                            />
                                          </div>
                                        </div>
                                        <div className="flex items-center justify-end gap-2 pt-1">
                                          <button
                                            type="button"
                                            onClick={() => setEditingLotId(null)}
                                            disabled={savingLotEdit}
                                            className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-600 text-xs font-medium hover:bg-slate-100 cursor-pointer"
                                          >
                                            {t.cancel}
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => void handleSaveLotEdit()}
                                            disabled={savingLotEdit}
                                            className="px-3 py-1 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                                          >
                                            {savingLotEdit && <RefreshCw className="w-3 h-3 animate-spin" />}
                                            <span>{t.save}</span>
                                          </button>
                                        </div>
                                      </>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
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

        {/* Master Data Modal (Brands, Categories, Units, Suppliers) */}
        <MasterDataModal
          isOpen={showMasterDataModal}
          onClose={() => setShowMasterDataModal(false)}
          onUpdated={() => {
            loadProducts(searchTerm, page, stockStatus, selectedCompanyId, activeStatus);
          }}
          onFilterByBrand={(brandId) => {
            setSelectedBrandId(brandId);
            setPage(0);
            setShowMasterDataModal(false);
          }}
        />

        {/* Standalone Add Product Modal */}
        <AddProductModal
          isOpen={showAddModal}
          onClose={() => setShowAddModal(false)}
          onSuccess={() => loadProducts(searchTerm, page, stockStatus, selectedCompanyId, activeStatus)}
        />

        {/* Issue Stock Modal */}
        <IssueStockModal
          isOpen={showIssueModal}
          onClose={() => {
            setShowIssueModal(false);
            setIssueTargetProduct(null);
          }}
          onSuccess={() => {
            loadProducts(searchTerm, page, stockStatus, selectedCompanyId, activeStatus);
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
            loadProducts(searchTerm, page, stockStatus, selectedCompanyId, activeStatus);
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
            loadProducts(searchTerm, page, stockStatus, selectedCompanyId, activeStatus);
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
            loadProducts(searchTerm, page, stockStatus, selectedCompanyId, activeStatus);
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
            loadProducts(searchTerm, page, stockStatus, selectedCompanyId, activeStatus);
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

        {/* Confirm Deactivate / Reactivate Modal */}
        {confirmStatusModal && createPortal(
          <div
            onClick={() => !togglingStatus && setConfirmStatusModal(null)}
            className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px] animate-fadeIn"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-2xl border border-slate-200/90 w-full max-w-md p-6 overflow-hidden animate-scale-up space-y-4"
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${confirmStatusModal.newStatus
                      ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                      : 'bg-rose-50 text-rose-600 border border-rose-200'
                    }`}
                >
                  {confirmStatusModal.newStatus ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    <Ban className="w-5 h-5" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-base font-bold text-slate-900">
                    {confirmStatusModal.newStatus
                      ? t.prodConfirmReactivateTitle
                      : t.prodConfirmDeactivateTitle}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">
                    {t.prodConfirmItemLabel}:{' '}
                    <span className="font-semibold text-slate-800">
                      {confirmStatusModal.product.partName}
                    </span>{' '}
                    {confirmStatusModal.product.partNo && (
                      <span className="font-mono text-slate-500">
                        ({confirmStatusModal.product.partNo})
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-slate-500 mt-2">
                    {confirmStatusModal.newStatus
                      ? t.prodConfirmReactivateDesc
                      : t.prodConfirmDeactivateDesc}
                  </p>
                </div>
              </div>

              {statusActionError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs">
                  {statusActionError}
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmStatusModal(null)}
                  disabled={togglingStatus}
                  className="px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  {t.cancel}
                </button>
                <button
                  type="button"
                  onClick={handleConfirmToggleStatus}
                  disabled={togglingStatus}
                  className={`px-4 py-2 text-white rounded-xl text-xs font-semibold shadow-sm transition-all flex items-center gap-2 cursor-pointer ${confirmStatusModal.newStatus
                      ? 'bg-emerald-600 hover:bg-emerald-700'
                      : 'bg-rose-600 hover:bg-rose-700'
                    }`}
                >
                  {togglingStatus && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>
                    {confirmStatusModal.newStatus ? t.prodConfirmReactivateAction : t.prodConfirmDeactivateAction}
                  </span>
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
      </div>
    );
  };
