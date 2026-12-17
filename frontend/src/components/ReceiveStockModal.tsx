import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../lib/api';
import type { Product, InventoryMetadata } from '../types';
import {
  X,
  PackagePlus,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Truck,
  FileText,
  Building2,
  Plus,
  Trash2,
  Hash,
  Coins,
  Sparkles,
  ChevronDown,
  Check,
} from 'lucide-react';
import { ProductCombobox } from './ProductCombobox';
import { AddProductModal } from './AddProductModal';
import { UnsavedChangesDialog } from './UnsavedChangesDialog';

export interface ReceiveItemRow {
  rowId: string;
  productId: string;
  product: Product | null;
  quantity: string;
  unitCost: string;
  unitSellPrice: string;
  lotNumber: string;
  notes: string;
}

interface ReceiveStockModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  preselectedProduct?: Product | null;
  products?: Product[];
}

function sanitizeDecimal(raw: string, maxDecimals = 3): string {
  const cleaned = raw.replace(/[^0-9.]/g, '');
  const parts = cleaned.split('.');
  if (parts.length <= 1) return parts[0];
  return `${parts[0]}.${parts.slice(1).join('').slice(0, maxDecimals)}`;
}

export const ReceiveStockModal: React.FC<ReceiveStockModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  preselectedProduct,
  products = [],
}) => {
  const { t, language } = useLanguage();
  const isEn = language === 'en';
  const [poNumber, setPoNumber] = useState<string>('');
  const [supplierName, setSupplierName] = useState<string>('');
  const [supplierDropdownOpen, setSupplierDropdownOpen] = useState(false);
  const [supplierIsFiltering, setSupplierIsFiltering] = useState(false);
  const supplierDropdownRef = useRef<HTMLDivElement>(null);
  const [selectedWarehouseId, setSelectedWarehouseId] = useState<string>('');
  const [sharedNotes, setSharedNotes] = useState<string>('');

  const [items, setItems] = useState<ReceiveItemRow[]>([]);

  // Quick Add Product Modal state
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [newProductTargetRowIndex, setNewProductTargetRowIndex] = useState<number | null>(null);
  const [initialPartNameForAdd, setInitialPartNameForAdd] = useState('');

  const [meta, setMeta] = useState<InventoryMetadata | null>(null);
  const [loadingMeta, setLoadingMeta] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Load inventory metadata (warehouses)
  useEffect(() => {
    if (isOpen) {
      setLoadingMeta(true);
      api.getInventoryMeta()
        .then((m) => {
          setMeta(m);
          if (m.warehouses.length > 0 && !selectedWarehouseId) {
            setSelectedWarehouseId(m.warehouses[0].id);
          }
        })
        .catch((err) => console.error('Failed to load metadata', err))
        .finally(() => setLoadingMeta(false));
    }
  }, [isOpen]);

  // Close supplier dropdown on outside click
  useEffect(() => {
    if (!supplierDropdownOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (supplierDropdownRef.current && !supplierDropdownRef.current.contains(e.target as Node)) {
        setSupplierDropdownOpen(false);
        setSupplierIsFiltering(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [supplierDropdownOpen]);

  // Reset form when opened
  useEffect(() => {
    if (isOpen) {
      setError(null);
      setSuccessMessage(null);
      setPoNumber('');
      setSupplierName('');
      setSupplierDropdownOpen(false);
      setSupplierIsFiltering(false);
      setSharedNotes('');

      const activeProducts = products.filter((p) => p.isActive !== false);
      const safePreselected = preselectedProduct && preselectedProduct.isActive !== false ? preselectedProduct : null;
      const prod = safePreselected || (activeProducts.length > 0 ? activeProducts[0] : null);
      setItems([
        {
          rowId: Math.random().toString(36).slice(2, 9),
          productId: prod?.id || '',
          product: prod || null,
          quantity: '1',
          unitCost: prod?.unitCost ? String(prod.unitCost) : '',
          unitSellPrice: prod?.unitSellPrice ? String(prod.unitSellPrice) : '',
          lotNumber: '',
          notes: '',
        },
      ]);
    }
  }, [isOpen, preselectedProduct]);

  const isDirty =
    !successMessage &&
    (Boolean(poNumber.trim()) ||
      Boolean(supplierName.trim()) ||
      Boolean(sharedNotes.trim()) ||
      items.length > 1 ||
      items.some(
        (it) =>
          (Boolean(it.productId) && it.productId !== preselectedProduct?.id) ||
          (it.quantity !== '' && it.quantity !== '1') ||
          Boolean(it.notes.trim()),
      ));

  const requestClose = () => {
    if (submitting) return;
    if (isDirty) {
      setShowDiscardConfirm(true);
    } else {
      onClose();
    }
  };

  useEffect(() => {
    if (!isOpen) setShowDiscardConfirm(false);
  }, [isOpen]);

  // Close on Escape key (only when child AddProductModal is closed)
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting && !showAddProductModal && !showDiscardConfirm) {
        if (isDirty) {
          setShowDiscardConfirm(true);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, submitting, showAddProductModal, showDiscardConfirm, isDirty, onClose]);

  if (!isOpen) return null;

  const handleAddItem = () => {
    setItems((prev) => [
      ...prev,
      {
        rowId: Math.random().toString(36).slice(2, 9),
        productId: '',
        product: null,
        quantity: '1',
        unitCost: '',
        unitSellPrice: '',
        lotNumber: '',
        notes: '',
      },
    ]);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpdateItem = (index: number, patch: Partial<ReceiveItemRow>) => {
    setItems((prev) =>
      prev.map((item, i) => {
        if (i !== index) return item;
        const updated = { ...item, ...patch };
        // Sync prices whenever product changes or is cleared
        if ('product' in patch) {
          if (patch.product) {
            updated.productId = patch.product.id;
            updated.unitCost =
              patch.product.unitCost !== null && patch.product.unitCost !== undefined
                ? String(patch.product.unitCost)
                : '';
            updated.unitSellPrice =
              patch.product.unitSellPrice !== null && patch.product.unitSellPrice !== undefined
                ? String(patch.product.unitSellPrice)
                : '';
          } else {
            updated.productId = '';
            updated.unitCost = '';
            updated.unitSellPrice = '';
          }
        }
        return updated;
      }),
    );
  };

  const getLocalYmd = (compact = false) => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return compact ? `${String(y).slice(2)}${m}${day}` : `${y}${m}${day}`;
  };

  // Smart Helpers: Auto-Generate PO and Generate Lots
  const handleAutoGeneratePo = () => {
    const dateStr = getLocalYmd(false);
    const randomSuffix = Math.floor(100 + Math.random() * 900);
    setPoNumber(`PO-${dateStr}-${randomSuffix}`);
  };

  const handleGenerateLot = (index: number) => {
    const dateStr = getLocalYmd(true);
    const lot = `LOT-${dateStr}-${String(index + 1).padStart(2, '0')}`;
    handleUpdateItem(index, { lotNumber: lot });
  };

  const handleAutoFillAllLots = () => {
    const dateStr = getLocalYmd(true);
    setItems((prev) =>
      prev.map((it, idx) => ({
        ...it,
        lotNumber: `LOT-${dateStr}-${String(idx + 1).padStart(2, '0')}`,
      }))
    );
  };

  // Totals calculations
  const totalPieces = items.reduce((acc, it) => acc + (Number(it.quantity) || 0), 0);
  const totalCost = items.reduce(
    (acc, it) => acc + (Number(it.quantity) || 0) * (Number(it.unitCost) || 0),
    0,
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || successMessage) return;
    setError(null);
    setSuccessMessage(null);

    if (!selectedWarehouseId) {
      setError(t.receiveErrSelectWarehouse);
      return;
    }

    if (!poNumber.trim()) {
      setError(t.receiveErrPoRequired);
      return;
    }

    // Validate each item
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (!item.productId) {
        setError(`${t.receiveErrSelectProduct} ${i + 1}`);
        return;
      }
      const qtyNum = Number(item.quantity);
      if (isNaN(qtyNum) || qtyNum <= 0) {
        setError(`${t.issueItemNo} ${i + 1}: ${t.receiveErrInvalidQty}`);
        return;
      }
      if (item.unitCost.trim() !== '') {
        const costNum = Number(item.unitCost);
        if (isNaN(costNum) || costNum < 0) {
          setError(
            isEn
              ? `Item ${i + 1}: Unit cost cannot be negative.`
              : `${t.issueItemNo} ${i + 1}: ราคาทุนต่อหน่วยต้องไม่ติดลบ`,
          );
          return;
        }
      }
      if (item.unitSellPrice.trim() !== '') {
        const sellNum = Number(item.unitSellPrice);
        if (isNaN(sellNum) || sellNum < 0) {
          setError(
            isEn
              ? `Item ${i + 1}: Sell price cannot be negative.`
              : `${t.issueItemNo} ${i + 1}: ราคาขายต่อหน่วยต้องไม่ติดลบ`,
          );
          return;
        }
      }
    }

    setSubmitting(true);
    try {
      const trimmedSupplier = supplierName.trim();
      const matchedSupplier = trimmedSupplier
        ? meta?.suppliers?.find(
            (s) =>
              s.name.toLowerCase() === trimmedSupplier.toLowerCase() ||
              (s.contactName && s.contactName.toLowerCase() === trimmedSupplier.toLowerCase()),
          )
        : undefined;

      const payload = {
        poNumber: poNumber.trim() || undefined,
        supplierId: matchedSupplier?.id,
        supplierName: trimmedSupplier || undefined,
        warehouseId: selectedWarehouseId,
        notes: sharedNotes.trim() || undefined,
        items: items.map((it) => ({
          itemId: it.productId,
          warehouseId: selectedWarehouseId,
          quantity: Number(it.quantity),
          unitCost: it.unitCost ? Number(it.unitCost) : undefined,
          unitSellPrice: it.unitSellPrice ? Number(it.unitSellPrice) : undefined,
          lotNumber: it.lotNumber.trim() || undefined,
          notes: it.notes.trim() || undefined,
        })),
      };

      const res = await api.receiveStockBatch(payload);

      setSuccessMessage(
        `${t.receiveSuccessPrefix} ${res.result.totalItems} ${t.itemsUnit} (${t.total} ${totalPieces} ${t.unitPieces})`,
      );
      onSuccess();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t.receiveErrFallback);
    } finally {
      setSubmitting(false);
    }
  };

  return typeof document !== 'undefined'
    ? createPortal(
      <div
        onClick={(e) => {
          if (e.target === e.currentTarget && !submitting && !showAddProductModal) requestClose();
        }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px] animate-fadeIn"
      >
        <div className="bg-white rounded-xl shadow-2xl border border-slate-200/90 ring-1 ring-slate-900/5 w-full max-w-4xl overflow-hidden flex flex-col max-h-[90vh] animate-scale-up">
          <div className="h-0.5 w-full bg-[#0B192C] shrink-0" />
          {/* Header */}
          <div className="px-6 py-4 bg-white border-b border-slate-200/80 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-200/70 flex items-center justify-center text-sky-700 shrink-0">
                <PackagePlus className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base sm:text-lg text-slate-900 tracking-tight">{t.receiveBatchTitle}</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {t.receiveBatchSubtitle}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={requestClose}
              disabled={submitting}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
            <div className="p-6 space-y-5 overflow-y-auto flex-1">
              {error && (
                <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-start gap-2.5 animate-shake">
                  <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <div className="font-medium">{error}</div>
                </div>
              )}

              {successMessage && (
                <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-950 rounded-2xl text-xs space-y-2.5 animate-fadeIn">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div className="font-semibold text-sm">{successMessage}</div>
                  </div>
                  <div className="flex items-center gap-2 pt-2 border-t border-emerald-200/80">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium transition-colors cursor-pointer text-xs ml-auto"
                    >
                      {t.btnDoneClose}
                    </button>
                  </div>
                </div>
              )}

              {/* Document Header Card */}
              <div className="p-4 bg-slate-50/70 border border-slate-200/70 rounded-xl space-y-3.5">
                <div className="flex items-center justify-between gap-2 border-b border-slate-200/70 pb-2.5">
                  <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-sky-600" />
                    <span>{t.receiveDocHeader}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {/* PO Number */}
                  <div>
                    <div className="flex items-center justify-between gap-1.5 h-6 mb-1.5">
                      <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 whitespace-nowrap">
                        <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{t.receivePoLabel}</span>
                        <span className="text-rose-500">*</span>
                      </label>
                    </div>
                    <div className="relative">
                      <input
                        type="text"
                        placeholder={t.receivePoPlaceholder}
                        value={poNumber}
                        onChange={(e) => setPoNumber(e.target.value)}
                        disabled={submitting}
                        className="w-full h-10 pl-3 pr-24 text-sm rounded-xl border border-slate-200/90 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all font-mono bg-white text-slate-800 placeholder-slate-400"
                      />
                      <button
                        type="button"
                        onClick={handleAutoGeneratePo}
                        disabled={submitting}
                        className="absolute right-1.5 top-1/2 -translate-y-1/2 px-2 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200/70 text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
                        title={t.receiveAutoPoTitle}
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>{t.receiveAutoPoBtn}</span>
                      </button>
                    </div>
                  </div>

                  {/* Supplier / Vendor */}
                  <div>
                    <div className="flex items-center justify-between gap-1.5 h-6 mb-1.5">
                      <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 whitespace-nowrap">
                        <Truck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{t.receiveSupplierLabel}</span>
                      </label>
                      {meta?.suppliers && meta.suppliers.length > 0 && (
                        <span className="text-[10px] text-sky-700 bg-sky-50 px-1.5 py-0.5 leading-none rounded border border-sky-200/60 font-semibold whitespace-nowrap shrink-0">
                          {meta.suppliers.length} {t.receiveSuppliersCountSuffix}
                        </span>
                      )}
                    </div>
                    <div ref={supplierDropdownRef} className="relative">
                      <input
                        type="text"
                        placeholder={t.receiveSupplierSearchPlaceholder}
                        value={supplierName}
                        onFocus={() => {
                          setSupplierDropdownOpen(true);
                          setSupplierIsFiltering(false);
                        }}
                        onClick={() => {
                          setSupplierDropdownOpen(true);
                          setSupplierIsFiltering(false);
                        }}
                        onChange={(e) => {
                          setSupplierName(e.target.value);
                          setSupplierDropdownOpen(true);
                          setSupplierIsFiltering(true);
                        }}
                        disabled={submitting}
                        className="w-full h-10 pl-3 pr-14 text-sm rounded-xl border border-slate-200/90 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all bg-white text-slate-800 placeholder-slate-400"
                      />
                      <div className="absolute inset-y-0 right-1.5 flex items-center gap-0.5">
                        {supplierName && !submitting && (
                          <button
                            type="button"
                            onClick={() => {
                              setSupplierName('');
                              setSupplierDropdownOpen(true);
                              setSupplierIsFiltering(false);
                            }}
                            title={isEn ? 'Clear supplier' : 'ล้างค่า'}
                            className="p-1 text-slate-400 hover:text-slate-600 rounded-md hover:bg-slate-100 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => {
                            setSupplierDropdownOpen((prev) => !prev);
                            setSupplierIsFiltering(false);
                          }}
                          aria-label={isEn ? 'Toggle supplier list' : 'เปิด/ปิดรายชื่อซัพพลายเออร์'}
                          className="p-1 text-slate-400 hover:text-slate-600 rounded-md hover:bg-slate-100 cursor-pointer"
                        >
                          <ChevronDown
                            className={`w-4 h-4 transition-transform ${supplierDropdownOpen ? 'rotate-180' : ''}`}
                          />
                        </button>
                      </div>

                      {supplierDropdownOpen && (
                        <div className="absolute left-0 right-0 mt-1.5 z-40 bg-white border border-slate-200/90 rounded-xl shadow-lg max-h-60 overflow-y-auto py-1 animate-fadeIn">
                          {(() => {
                            const allSuppliers = meta?.suppliers ?? [];
                            const q = supplierIsFiltering ? supplierName.trim().toLowerCase() : '';
                            const matches = q
                              ? allSuppliers.filter(
                                  (s) =>
                                    s.name.toLowerCase().includes(q) ||
                                    (s.contactName || '').toLowerCase().includes(q),
                                )
                              : allSuppliers;
                            if (matches.length === 0) {
                              return (
                                <div className="px-3 py-2.5 text-xs text-slate-400 text-center">
                                  {isEn
                                    ? 'No matching supplier — you can type a custom name'
                                    : 'ไม่พบรายชื่อที่ตรงกัน (พิมพ์ชื่อซัพพลายเออร์เองได้)'}
                                </div>
                              );
                            }
                            return matches.map((s) => {
                              const isSelected = supplierName.trim().toLowerCase() === s.name.toLowerCase();
                              return (
                                <button
                                  key={s.id}
                                  type="button"
                                  onClick={() => {
                                    setSupplierName(s.name);
                                    setSupplierDropdownOpen(false);
                                    setSupplierIsFiltering(false);
                                  }}
                                  className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                                    isSelected
                                      ? 'bg-sky-50 text-sky-800 font-semibold'
                                      : 'text-slate-700 hover:bg-slate-50'
                                  }`}
                                >
                                  <div className="min-w-0">
                                    <div className="truncate">{s.name}</div>
                                    {s.contactName && (
                                      <div className="text-[10px] text-slate-400 font-mono truncate">
                                        {s.contactName}
                                      </div>
                                    )}
                                  </div>
                                  {isSelected && <Check className="w-3.5 h-3.5 text-sky-600 shrink-0" />}
                                </button>
                              );
                            });
                          })()}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Warehouse */}
                  <div>
                    <div className="flex items-center justify-between gap-1.5 h-6 mb-1.5">
                      <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 whitespace-nowrap">
                        <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{t.receiveWarehouseLabel}</span>
                        <span className="text-rose-500">*</span>
                      </label>
                      {loadingMeta && <RefreshCw className="w-3 h-3 animate-spin text-sky-600 shrink-0" />}
                    </div>
                    <select
                      value={selectedWarehouseId}
                      onChange={(e) => setSelectedWarehouseId(e.target.value)}
                      disabled={submitting || loadingMeta}
                      className="w-full h-10 px-3 text-sm rounded-xl border border-slate-200/90 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all bg-white text-slate-800"
                    >
                      {meta?.warehouses ? (
                        meta.warehouses.map((w) => (
                          <option key={w.id} value={w.id}>
                            {w.name} ({w.code})
                          </option>
                        ))
                      ) : (
                        <option value="">{t.loading}</option>
                      )}
                    </select>
                  </div>
                </div>

                {/* Shared Notes */}
                <div>
                  <input
                    type="text"
                    placeholder={t.receiveNotesPlaceholder}
                    value={sharedNotes}
                    onChange={(e) => setSharedNotes(e.target.value)}
                    disabled={submitting}
                    className="w-full h-10 px-3 text-sm rounded-xl border border-slate-200/90 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all bg-white text-slate-800 placeholder-slate-400"
                  />
                </div>
              </div>

              {/* Line Items Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                      {t.receiveItemsCount} ({items.length} {t.itemsUnit})
                    </span>
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-sky-50 border border-sky-200/70 text-sky-700 font-semibold tabular-nums">
                      {t.total} {totalPieces} {t.itemsUnit}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Auto-generate lot button hidden since Backend auto-generates lotCode */}
                    {false && (
                      <button
                        type="button"
                        onClick={handleAutoFillAllLots}
                        disabled={submitting}
                        className="px-2.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200/80 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                        title={t.receiveAutoLotAllTitle}
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                        <span>{t.receiveAutoLotAllBtn}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setInitialPartNameForAdd('');
                        setNewProductTargetRowIndex(null);
                        setShowAddProductModal(true);
                      }}
                      disabled={submitting}
                      className="px-3 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200/80 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{t.receiveQuickCreateProductBtn}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleAddItem}
                      disabled={submitting}
                      className="px-3 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200/80 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{t.receiveBtnAddProduct}</span>
                    </button>
                  </div>
                </div>

                {/* Item Cards List */}
                <div className="space-y-3">
                  {items.map((item, idx) => (
                    <div
                      key={item.rowId}
                      className="p-4 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl shadow-sm space-y-3 transition-all"
                    >
                      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center tabular-nums">
                            {idx + 1}
                          </span>
                          <span className="text-xs font-semibold text-slate-800">
                            {item.product?.partName || t.receiveSelectProductPlaceholder}
                          </span>
                          {item.product?.partNo && (
                            <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                              {item.product.partNo}
                            </span>
                          )}
                        </div>
                        {items.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(idx)}
                            disabled={submitting}
                            title={t.btnRemoveItem}
                            className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      {/* Product Combobox */}
                      <div>
                        <ProductCombobox
                          value={item.productId}
                          onChange={(prod) => {
                            handleUpdateItem(idx, {
                              productId: prod?.id || '',
                              product: prod,
                            });
                          }}
                          initialProduct={item.product}
                          fallbackProducts={products.filter((p) => p.isActive !== false)}
                          disabled={submitting}
                          onCreateProductRequested={(query) => {
                            setInitialPartNameForAdd(query);
                            setNewProductTargetRowIndex(idx);
                            setShowAddProductModal(true);
                          }}
                        />
                      </div>

                      {/* Quantity & Prices (Lot code is auto-generated by EMS Backend) */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {/* Quantity */}
                        <div>
                          <div className="flex items-center justify-between gap-1 h-5 mb-1.5">
                            <label className="text-[11px] font-semibold text-slate-600 whitespace-nowrap">
                              {t.receiveQtyFieldLabel} *
                            </label>
                          </div>
                          <div className="relative">
                            <input
                              type="text"
                              inputMode="decimal"
                              autoComplete="off"
                              placeholder="1 / 0.5"
                              value={item.quantity}
                              onChange={(e) =>
                                handleUpdateItem(idx, { quantity: sanitizeDecimal(e.target.value, 3) })
                              }
                              disabled={submitting}
                              className="w-full h-9 px-2.5 pr-12 text-xs rounded-xl border border-slate-200/90 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 font-mono text-slate-800 tabular-nums bg-white transition-all"
                            />
                            <div className="absolute inset-y-0 right-2.5 flex items-center text-[10px] text-slate-400 pointer-events-none">
                              {item.product?.unitAbbreviation || t.itemsUnit}
                            </div>
                          </div>
                        </div>

                        {/* Lot Number (hidden — Backend generates lotCode automatically) */}
                        {false && (
                          <div>
                            <div className="flex items-center justify-between gap-1 h-5 mb-1.5">
                              <label className="text-[11px] font-semibold text-slate-600 whitespace-nowrap">
                                {t.receiveLotFieldLabel}
                              </label>
                              <button
                                type="button"
                                onClick={() => handleGenerateLot(idx)}
                                disabled={submitting}
                                className="text-[10px] text-sky-600 hover:text-sky-700 font-semibold hover:underline flex items-center gap-0.5 cursor-pointer whitespace-nowrap"
                                title={t.receiveAutoLotRowTitle}
                              >
                                <Sparkles className="w-2.5 h-2.5 shrink-0" />
                                <span>{t.receiveAutoLotRowBtn}</span>
                              </button>
                            </div>
                            <input
                              type="text"
                              placeholder={t.receiveLotPlaceholder}
                              value={item.lotNumber}
                              onChange={(e) => handleUpdateItem(idx, { lotNumber: e.target.value })}
                              disabled={submitting}
                              className="w-full h-9 px-2.5 text-xs rounded-xl border border-slate-200/90 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 font-mono text-slate-800 placeholder-slate-400 bg-white transition-all"
                            />
                          </div>
                        )}

                        {/* Unit Cost */}
                        <div>
                          <div className="flex items-center justify-between gap-1 h-5 mb-1.5">
                            <label className="text-[11px] font-semibold text-slate-600 whitespace-nowrap">
                              {t.receiveUnitCostFieldLabel}
                            </label>
                          </div>
                          <input
                            type="text"
                            inputMode="decimal"
                            autoComplete="off"
                            placeholder="0.00"
                            value={item.unitCost}
                            onChange={(e) =>
                              handleUpdateItem(idx, { unitCost: sanitizeDecimal(e.target.value, 2) })
                            }
                            disabled={submitting}
                            className="w-full h-9 px-2.5 text-xs rounded-xl border border-slate-200/90 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 font-mono text-slate-800 placeholder-slate-400 tabular-nums bg-white transition-all"
                          />
                        </div>

                        {/* Unit Sell Price */}
                        <div>
                          <div className="flex items-center justify-between gap-1 h-5 mb-1.5">
                            <label className="text-[11px] font-semibold text-slate-600 whitespace-nowrap">
                              {t.receiveUnitSellFieldLabel}
                            </label>
                          </div>
                          <input
                            type="text"
                            inputMode="decimal"
                            autoComplete="off"
                            placeholder="0.00"
                            value={item.unitSellPrice}
                            onChange={(e) =>
                              handleUpdateItem(idx, { unitSellPrice: sanitizeDecimal(e.target.value, 2) })
                            }
                            disabled={submitting}
                            className="w-full h-9 px-2.5 text-xs rounded-xl border border-slate-200/90 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 font-mono text-slate-800 placeholder-slate-400 tabular-nums bg-white transition-all"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Summary Bar */}
              <div className="p-3.5 bg-sky-50/60 border border-sky-200/70 rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-4 text-slate-800 tabular-nums">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Hash className="w-3.5 h-3.5 text-sky-600" />
                    {t.summaryItemCount}: <b>{items.length} {t.itemsUnit}</b>
                  </span>
                  <span className="flex items-center gap-1.5 font-medium">
                    <PackagePlus className="w-3.5 h-3.5 text-sky-600" />
                    {t.receiveTotalUnitsLabel}: <b>{totalPieces} {t.unitUnits}</b>
                  </span>
                </div>
                {totalCost > 0 && (
                  <div className="flex items-center gap-1.5 font-semibold text-emerald-800 tabular-nums">
                    <Coins className="w-4 h-4 text-emerald-600" />
                    <span>{t.receiveTotalCostLabel}:</span>
                    <span className="font-mono text-sm font-bold">
                      ฿{totalCost.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Submit Actions Sticky Footer */}
            <div className="px-6 py-3.5 bg-slate-50/80 border-t border-slate-200/80 flex items-center justify-end gap-2.5 shrink-0">
              <button
                type="button"
                onClick={requestClose}
                disabled={submitting}
                className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 text-sm font-medium transition-colors cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                disabled={
                  submitting ||
                  Boolean(successMessage) ||
                  items.some((it) => !it.productId || !it.quantity || Number(it.quantity) <= 0)
                }
                className="px-5 py-2 rounded-xl bg-[#0B192C] hover:bg-[#162D4C] text-white text-sm font-semibold transition-all shadow-sm flex items-center gap-2 disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
              >
                {submitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>{t.receiveSubmitting}</span>
                  </>
                ) : (
                  <>
                    <PackagePlus className="w-4 h-4" />
                    <span>{t.receiveConfirmBatch} ({items.length} {t.itemsUnit})</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Quick Add Product Modal from Combobox */}
        <UnsavedChangesDialog
          isOpen={showDiscardConfirm}
          onCancel={() => setShowDiscardConfirm(false)}
          onConfirmDiscard={() => {
            setShowDiscardConfirm(false);
            onClose();
          }}
        />
        <AddProductModal
          isOpen={showAddProductModal}
          onClose={() => setShowAddProductModal(false)}
          initialPartName={initialPartNameForAdd}
          onSuccess={(created) => {
            const createdProd = {
              id: created.id,
              partName: created.partName,
              partNo: created.partNo,
              unitCost: created.unitCost,
              unitSellPrice: created.unitSellPrice,
              unitAbbreviation: created.unitAbbreviation,
              isActive: true,
            } as unknown as Product;

            if (newProductTargetRowIndex !== null && items[newProductTargetRowIndex]) {
              handleUpdateItem(newProductTargetRowIndex, {
                productId: created.id,
                product: createdProd,
                unitCost: created.unitCost ? String(created.unitCost) : '',
                unitSellPrice: created.unitSellPrice ? String(created.unitSellPrice) : '',
              });
            } else {
              const emptyIdx = items.findIndex((it) => !it.productId);
              if (emptyIdx !== -1) {
                handleUpdateItem(emptyIdx, {
                  productId: created.id,
                  product: createdProd,
                  unitCost: created.unitCost ? String(created.unitCost) : '',
                  unitSellPrice: created.unitSellPrice ? String(created.unitSellPrice) : '',
                });
              } else {
                setItems((prev) => [
                  ...prev,
                  {
                    rowId: Math.random().toString(36).slice(2, 9),
                    productId: created.id,
                    product: createdProd,
                    quantity: '1',
                    unitCost: created.unitCost ? String(created.unitCost) : '',
                    unitSellPrice: created.unitSellPrice ? String(created.unitSellPrice) : '',
                    lotNumber: '',
                    notes: '',
                  },
                ]);
              }
            }
            setShowAddProductModal(false);
          }}
        />
      </div>,
      document.body,
    )
    : null;
};
