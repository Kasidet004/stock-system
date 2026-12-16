import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../lib/api';
import type { Product, ProductStockDetail, InventoryMetadata } from '../types';
import {
  X,
  PackageMinus,
  Building2,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Plus,
  Trash2,
  User,
  FileText,
  Hash,
} from 'lucide-react';
import { ProductCombobox } from './ProductCombobox';
import { ImageUploadField } from './ImageUploadField';
import { UnsavedChangesDialog } from './UnsavedChangesDialog';

export interface IssueItemRow {
  rowId: string;
  productId: string;
  product: Product | null;
  productDetail: ProductStockDetail | null;
  warehouseId: string;
  quantity: string;
  loadingStock: boolean;
}

interface IssueStockModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  preselectedProduct?: Product | null;
  products?: Product[];
}

export const IssueStockModal: React.FC<IssueStockModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  preselectedProduct,
  products = [],
}) => {
  const { t, language } = useLanguage();
  const isEn = language === 'en';
  const [recipientName, setRecipientName] = useState<string>('');
  const [reason, setReason] = useState<string>('');
  const [expectedReturnDate, setExpectedReturnDate] = useState<string>('');
  const [evidencePhotoUrl, setEvidencePhotoUrl] = useState<string>('');
  const [defaultWarehouseId, setDefaultWarehouseId] = useState<string>('');

  const [items, setItems] = useState<IssueItemRow[]>([]);
  const [meta, setMeta] = useState<InventoryMetadata | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Load metadata for warehouses
  useEffect(() => {
    if (isOpen) {
      api.getInventoryMeta()
        .then((m) => {
          setMeta(m);
          if (m.warehouses.length > 0) {
            const firstWhId = m.warehouses[0].id;
            setDefaultWarehouseId((prev) => prev || firstWhId);
            setItems((prev) =>
              prev.map((row) => (row.warehouseId ? row : { ...row, warehouseId: firstWhId })),
            );
          }
        })
        .catch((err) => console.error('Failed to load metadata', err));
    }
  }, [isOpen]);

  // Set initial product when opened
  useEffect(() => {
    if (isOpen) {
      let active = true;
      setError(null);
      setSuccessMessage(null);
      setRecipientName('');
      setReason('');
      setExpectedReturnDate('');
      setEvidencePhotoUrl('');

      const activeProducts = products.filter((p) => p.isActive !== false);
      const safePreselected = preselectedProduct && preselectedProduct.isActive !== false ? preselectedProduct : null;
      const prod = safePreselected || (activeProducts.length > 0 ? activeProducts[0] : null);
      const initialRow: IssueItemRow = {
        rowId: Math.random().toString(36).slice(2, 9),
        productId: prod?.id || '',
        product: prod || null,
        productDetail: null,
        warehouseId: defaultWarehouseId || (meta?.warehouses[0]?.id || ''),
        quantity: '1',
        loadingStock: Boolean(prod?.id),
      };

      setItems([initialRow]);

      // If there's an initial product, fetch its stock detail
      if (prod?.id) {
        api.getProductStock(prod.id)
          .then((detail) => {
            if (!active) return;
            setItems((prev) =>
              prev.map((row) => {
                if (row.productId === prod.id) {
                  let whId = row.warehouseId;
                  if (detail && detail.warehouses.length > 0) {
                    const withStock = detail.warehouses.find((w) => Number(w.quantityAvailable) > 0);
                    if (withStock) whId = withStock.warehouseId;
                    else if (!whId) whId = detail.warehouses[0].warehouseId;
                  }
                  return { ...row, productDetail: detail, warehouseId: whId, loadingStock: false };
                }
                return row;
              }),
            );
          })
          .catch((err) => {
            if (!active) return;
            console.error('Failed to load stock detail for item', err);
            setItems((prev) => prev.map((row) => (row.productId === prod.id ? { ...row, loadingStock: false } : row)));
          });
      }
      return () => {
        active = false;
      };
    }
  }, [isOpen, preselectedProduct]);

  const isDirty =
    !successMessage &&
    (Boolean(recipientName.trim()) ||
      Boolean(reason.trim()) ||
      Boolean(evidencePhotoUrl.trim()) ||
      items.length > 1 ||
      items.some(
        (it) =>
          (Boolean(it.productId) && it.productId !== preselectedProduct?.id) ||
          (it.quantity !== '' && it.quantity !== '1'),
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

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting && !showDiscardConfirm) {
        if (isDirty) {
          setShowDiscardConfirm(true);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, submitting, showDiscardConfirm, isDirty, onClose]);

  if (!isOpen) return null;

  const handleAddItem = () => {
    setItems((prev) => [
      ...prev,
      {
        rowId: Math.random().toString(36).slice(2, 9),
        productId: '',
        product: null,
        productDetail: null,
        warehouseId: defaultWarehouseId || (meta?.warehouses[0]?.id || ''),
        quantity: '1',
        loadingStock: false,
      },
    ]);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSelectProduct = (index: number, prod: Product | null) => {
    const targetRowId = items[index]?.rowId;
    if (!targetRowId) return;

    if (!prod) {
      setItems((prev) =>
        prev.map((item) =>
          item.rowId === targetRowId
            ? { ...item, productId: '', product: null, productDetail: null, loadingStock: false }
            : item,
        ),
      );
      return;
    }

    const selectedProdId = prod.id;
    setItems((prev) =>
      prev.map((item) =>
        item.rowId === targetRowId
          ? { ...item, productId: selectedProdId, product: prod, productDetail: null, loadingStock: true }
          : item,
      ),
    );

    api.getProductStock(selectedProdId)
      .then((detail) => {
        setItems((prev) =>
          prev.map((item) => {
            if (item.rowId === targetRowId && item.productId === selectedProdId) {
              let whId = item.warehouseId || defaultWarehouseId;
              if (detail && detail.warehouses.length > 0) {
                const withStock = detail.warehouses.find((w) => Number(w.quantityAvailable) > 0);
                if (withStock) whId = withStock.warehouseId;
                else if (!whId) whId = detail.warehouses[0].warehouseId;
              }
              return {
                ...item,
                productDetail: detail,
                warehouseId: whId,
                loadingStock: false,
              };
            }
            return item;
          }),
        );
      })
      .catch((err) => {
        console.error('Failed to load stock for product', err);
        setItems((prev) =>
          prev.map((item) =>
            item.rowId === targetRowId && item.productId === selectedProdId
              ? { ...item, loadingStock: false }
              : item,
          ),
        );
      });
  };

  const handleUpdateItem = (index: number, patch: Partial<IssueItemRow>) => {
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };

  const resolveWarehouseId = (it: IssueItemRow): string =>
    it.warehouseId || it.productDetail?.warehouses[0]?.warehouseId || defaultWarehouseId || '';

  // Allow clean decimal input up to 3 decimal places (matching PostgreSQL numeric(12,3))
  const sanitizeDecimalInput = (raw: string): string => {
    const cleaned = raw.replace(/[^0-9.]/g, '');
    const parts = cleaned.split('.');
    if (parts.length <= 1) return parts[0];
    return `${parts[0]}.${parts.slice(1).join('').slice(0, 3)}`;
  };

  const roundQty = (n: number) => Math.round(n * 1000) / 1000;

  // Sum requested quantities per (productId, warehouseId) to prevent duplicate rows from exceeding stock
  const requestedByKey = items.reduce<Record<string, number>>((acc, it) => {
    if (!it.productId) return acc;
    const whId = resolveWarehouseId(it);
    const qty = roundQty(Number(it.quantity));
    if (!isNaN(qty) && qty > 0) {
      const key = `${it.productId}::${whId}`;
      acc[key] = roundQty((acc[key] || 0) + qty);
    }
    return acc;
  }, {});

  // Check if any item has quantity > available stock (including cumulative duplicate rows)
  const hasInvalidStock = items.some((it) => {
    if (it.loadingStock) return false;
    const qty = roundQty(Number(it.quantity));
    if (isNaN(qty) || qty <= 0) return true;
    if (!it.productId) return false;
    const whId = resolveWarehouseId(it);
    const whStock = it.productDetail?.warehouses.find((w) => w.warehouseId === whId);
    const available = whStock ? roundQty(Number(whStock.quantityAvailable)) : 0;
    const key = `${it.productId}::${whId}`;
    const totalRequested = requestedByKey[key] ?? qty;
    return available <= 0 || qty > available || totalRequested > available;
  });

  const totalPieces = roundQty(items.reduce((acc, it) => acc + (Number(it.quantity) || 0), 0));
  const distinctUnits = Array.from(
    new Set(
      items
        .map((it) => it.product?.unitAbbreviation?.trim())
        .filter((u): u is string => Boolean(u)),
    ),
  );
  const summaryUnitLabel = distinctUnits.length === 1 ? distinctUnits[0] : t.unitUnits;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || successMessage) return;
    setError(null);
    setSuccessMessage(null);

    if (!recipientName.trim()) {
      setError(t.issueErrBorrowerRequired);
      return;
    }
    const resolvedBorrower = recipientName.trim();

    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (!it.productId) {
        setError(`${t.issueErrSelectProduct} ${i + 1}`);
        return;
      }
      if (!it.warehouseId) {
        setError(`${t.issueItemNo} ${i + 1}: ${t.issueErrSelectWarehouse}`);
        return;
      }
      const qtyNum = roundQty(Number(it.quantity));
      if (isNaN(qtyNum) || qtyNum <= 0) {
        setError(`${t.issueItemNo} ${i + 1}: ${t.issueErrInvalidQty}`);
        return;
      }
      const whStock = it.productDetail?.warehouses.find((w) => w.warehouseId === it.warehouseId);
      const available = whStock ? roundQty(Number(whStock.quantityAvailable)) : 0;
      const key = `${it.productId}::${it.warehouseId}`;
      const totalRequested = requestedByKey[key] ?? qtyNum;
      if (qtyNum > available) {
        setError(
          `${t.issueItemNo} ${i + 1} (${it.product?.partName}): ${t.issueErrOverStock} (${qtyNum} / ${available})`,
        );
        return;
      }
      if (totalRequested > available) {
        setError(
          `${t.issueItemNo} ${i + 1} (${it.product?.partName}): ${t.issueErrOverStock} (${t.total} ${totalRequested} / ${available})`,
        );
        return;
      }
    }

    setSubmitting(true);
    try {
      const safeExpectedReturnDate =
        /^\d{4}-\d{2}-\d{2}$/.test(expectedReturnDate.trim())
          ? expectedReturnDate.trim()
          : undefined;
      const payload = {
        borrowerName: resolvedBorrower,
        warehouseId: defaultWarehouseId || undefined,
        reason: reason.trim() || undefined,
        expectedReturnDate: safeExpectedReturnDate,
        evidencePhotoUrl: evidencePhotoUrl.trim() || undefined,
        items: items.map((it) => ({
          itemId: it.productId,
          quantity: roundQty(Number(it.quantity)),
        })),
      };

      const res = await api.createRequisition(payload);

      setSuccessMessage(
        isEn
          ? `Requisition ${res.result.requisitionNo} submitted to Approval Center (${res.result.itemsCount} ${t.itemsUnit} | Total ${totalPieces} ${summaryUnitLabel}) — pending Stock/Store staff approval.`
          : `ส่งคำขอเบิกพัสดุเลขที่ ${res.result.requisitionNo} เข้าศูนย์อนุมัติเรียบร้อยแล้ว (${res.result.itemsCount} ${t.itemsUnit} | รวม ${totalPieces} ${summaryUnitLabel}) — รอเจ้าหน้าที่คลังตรวจสอบและอนุมัติก่อนตัดสต็อกจริง`,
      );
      onSuccess();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t.issueErrFallback);
    } finally {
      setSubmitting(false);
    }
  };

  return typeof document !== 'undefined'
    ? createPortal(
      <div
        onClick={(e) => {
          if (e.target === e.currentTarget && !submitting) requestClose();
        }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px] animate-fadeIn"
      >
        <div className="bg-white rounded-xl shadow-2xl border border-slate-200/90 ring-1 ring-slate-900/5 w-full max-w-4xl overflow-hidden flex flex-col max-h-[90vh] animate-scale-up">
          <div className="h-0.5 w-full bg-rose-600 shrink-0" />
          {/* Header */}
          <div className="px-6 py-4 bg-white border-b border-slate-200/80 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200/70 flex items-center justify-center text-rose-600 shrink-0">
                <PackageMinus className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base sm:text-lg text-slate-900 tracking-tight">{t.issueBatchTitle}</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {t.issueBatchSubtitle}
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
                <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5 border-b border-slate-200/70 pb-2">
                  <User className="w-4 h-4 text-rose-600" />
                  <span>{t.issueHeaderInfo}</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {/* Recipient / Borrower Name (stored in requisitions.borrower_name) */}
                  <div className="md:col-span-2">
                    <label className="flex items-center gap-1.5 h-5 mb-1.5 text-xs font-semibold text-slate-700">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      <span>{t.issueBorrowerName}</span>
                      <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder={t.issueBorrowerPlaceholder}
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      disabled={submitting}
                      className="w-full h-10 px-3 text-sm rounded-xl border border-slate-200/90 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all bg-white text-slate-800 placeholder-slate-400"
                    />
                  </div>

                  {/* Default Warehouse */}
                  <div>
                    <label className="flex items-center gap-1.5 h-5 mb-1.5 text-xs font-semibold text-slate-700">
                      <Building2 className="w-3.5 h-3.5 text-slate-400" />
                      <span>{t.issueMainWarehouse}</span>
                    </label>
                    <select
                      value={defaultWarehouseId}
                      onChange={(e) => {
                        setDefaultWarehouseId(e.target.value);
                        // Update rows that match default
                        setItems((prev) =>
                          prev.map((row) => ({ ...row, warehouseId: e.target.value })),
                        );
                      }}
                      disabled={submitting}
                      className="w-full h-10 px-3 text-sm rounded-xl border border-slate-200/90 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all bg-white text-slate-800"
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

                {/* Reason / Work Order (stored in requisitions.note) */}
                <div>
                  <label className="flex items-center gap-1.5 h-5 mb-1.5 text-xs font-semibold text-slate-700">
                    <FileText className="w-3.5 h-3.5 text-slate-400" />
                    <span>{t.issueWorkOrder}</span>
                  </label>
                  <input
                    type="text"
                    placeholder={t.issueWorkOrderPlaceholder}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    disabled={submitting}
                    className="w-full h-10 px-3 text-sm rounded-xl border border-slate-200/90 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all bg-white text-slate-800 placeholder-slate-400"
                  />
                </div>

                {/* Expected Return Date & Photo Proof */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="flex items-center gap-1.5 h-5 mb-1.5 text-xs font-semibold text-slate-700">
                      <span>{t.returnExpectedDate}</span>
                    </label>
                    <input
                      type="date"
                      value={expectedReturnDate}
                      onChange={(e) => setExpectedReturnDate(e.target.value)}
                      disabled={submitting}
                      className="w-full h-10 px-3 text-sm rounded-xl border border-slate-200/90 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all bg-white text-slate-800 tabular-nums"
                    />
                    <p className="text-[11px] text-slate-400 mt-1">{t.returnConsumedHint}</p>
                  </div>
                  <div>
                    <ImageUploadField
                      label={t.issuePhotoUrl}
                      value={evidencePhotoUrl}
                      onChange={setEvidencePhotoUrl}
                      disabled={submitting}
                    />
                  </div>
                </div>
              </div>

              {/* Line Items Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                      {t.issueItemsCount} ({items.length} {t.itemsUnit})
                    </span>
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-rose-50 border border-rose-200/70 text-rose-700 font-semibold tabular-nums">
                      {t.total} {totalPieces} {t.itemsUnit}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddItem}
                    disabled={submitting}
                    className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200/80 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t.issueBtnAddProduct}</span>
                  </button>
                </div>

                {/* Items Card List */}
                <div className="space-y-3">
                  {items.map((item, idx) => {
                    const effectiveWhId = resolveWarehouseId(item);
                    const selectedWhStock = item.productDetail?.warehouses.find(
                      (w) => w.warehouseId === effectiveWhId,
                    );
                    const availableInWh = selectedWhStock
                      ? Number(selectedWhStock.quantityAvailable)
                      : 0;
                    const itemQtyNum = Number(item.quantity);
                    const rowKey = item.productId ? `${item.productId}::${effectiveWhId}` : '';
                    const totalRequestedForKey = rowKey
                      ? (requestedByKey[rowKey] ?? itemQtyNum)
                      : itemQtyNum;
                    const isCumulativeOver =
                      totalRequestedForKey > availableInWh && itemQtyNum <= availableInWh;
                    const isItemOver =
                      itemQtyNum > availableInWh || totalRequestedForKey > availableInWh;

                    return (
                      <div
                        key={item.rowId}
                        className="p-4 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl shadow-sm space-y-3 transition-all"
                      >
                        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center tabular-nums">
                              {idx + 1}
                            </span>
                            <span className="text-xs font-semibold text-slate-800">
                              {item.product?.partName || t.issueSelectProductPlaceholder}
                            </span>
                            {item.product?.partNo && (
                              <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                                {item.product.partNo}
                              </span>
                            )}
                            {item.product && (
                              item.product.returnPolicy === 'none' ? (
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 flex items-center gap-1">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                  {t.returnPolicyNoneLong}
                                </span>
                              ) : item.product.returnPolicy === 'partial' ? (
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200/80 flex items-center gap-1">
                                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                                  {t.returnPolicyPartialLong}
                                </span>
                              ) : item.product.returnPolicy === 'container_only' ? (
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200/80 flex items-center gap-1">
                                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>
                                  {t.returnPolicyContainerOnlyLong}
                                </span>
                              ) : (
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/80 flex items-center gap-1">
                                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                                  {t.returnPolicyFullLong}
                                </span>
                              )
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
                            onChange={(prod) => handleSelectProduct(idx, prod)}
                            initialProduct={item.product}
                            fallbackProducts={products.filter((p) => p.isActive !== false)}
                            disabledProductIds={items
                              .filter((other, i) => i !== idx && other.productId)
                              .map((other) => other.productId)}
                            disabled={submitting}
                          />
                        </div>

                        {/* Warehouse, Available Stock & Quantity */}
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                          {/* Warehouse Select */}
                          <div className="sm:col-span-6">
                            <label className="block text-[11px] font-semibold text-slate-600 mb-1 flex items-center justify-between">
                              <span>{t.issueWhSelect}</span>
                              {item.loadingStock && (
                                <span className="text-[10px] text-sky-600 flex items-center gap-1">
                                  <RefreshCw className="w-2.5 h-2.5 animate-spin" /> {t.issueCheckingStock}
                                </span>
                              )}
                            </label>
                            <select
                              value={item.warehouseId}
                              onChange={(e) => handleUpdateItem(idx, { warehouseId: e.target.value })}
                              disabled={submitting}
                              className="w-full px-2.5 py-2 text-xs rounded-xl border border-slate-200/90 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 bg-white text-slate-800 transition-all"
                            >
                              {item.productDetail && item.productDetail.warehouses.length > 0 ? (
                                item.productDetail.warehouses.map((w) => (
                                  <option key={w.warehouseId} value={w.warehouseId}>
                                    {w.warehouseName} ({t.issueAvailableLabel}: {w.quantityAvailable})
                                  </option>
                                ))
                              ) : meta?.warehouses ? (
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

                          {/* Available Stock Indicator */}
                          <div className="sm:col-span-3">
                            <div className="p-2 bg-slate-50/80 border border-slate-200/80 rounded-xl text-center">
                              <span className="text-[10px] text-slate-500 block">{t.issueRemainingInWh}:</span>
                              <span
                                className={`font-mono text-xs font-bold tabular-nums ${
                                  availableInWh <= 0 ? 'text-rose-600' : 'text-emerald-700'
                                }`}
                              >
                                {availableInWh} {item.product?.unitAbbreviation || t.itemsUnit}
                              </span>
                            </div>
                          </div>

                          {/* Quantity */}
                          <div className="sm:col-span-3">
                            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                              {t.issueQtyHeader} *
                            </label>
                            <div className="relative">
                              <input
                                type="text"
                                inputMode="decimal"
                                autoComplete="off"
                                placeholder="1 / 0.5"
                                value={item.quantity}
                                onChange={(e) =>
                                  handleUpdateItem(idx, {
                                    quantity: sanitizeDecimalInput(e.target.value),
                                  })
                                }
                                disabled={submitting}
                                className={`w-full px-2.5 py-2 pr-12 text-xs rounded-xl border focus:outline-none focus:ring-2 font-mono tabular-nums transition-all ${
                                  isItemOver
                                    ? 'border-rose-400 focus:ring-rose-500/20 focus:border-rose-500 bg-rose-50/40 text-rose-800'
                                    : 'border-slate-200/90 hover:border-slate-300 focus:ring-rose-500/20 focus:border-rose-500 text-slate-800 bg-white'
                                }`}
                              />
                              <div className="absolute right-2.5 top-2 text-[10px] text-slate-400 pointer-events-none">
                                {item.product?.unitAbbreviation || t.itemsUnit}
                              </div>
                            </div>
                          </div>
                        </div>

                        {isItemOver && (
                          <p className="text-[11px] text-rose-600 font-medium pt-1 flex items-center gap-1.5">
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              {t.issueOverStockWarning} (
                              {isCumulativeOver
                                ? `${t.total} ${totalRequestedForKey}`
                                : itemQtyNum}{' '}
                              / {availableInWh})
                            </span>
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Consumable Notice Banner */}
              {items.length > 0 && items.every((it) => it.product?.returnPolicy === 'none') && (
                <div className="p-3 bg-emerald-50 border border-emerald-200/80 rounded-xl flex items-center gap-2.5 text-xs text-emerald-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    {t.issueAllConsumableNotice}
                  </span>
                </div>
              )}

              {/* Summary Bar */}
              <div className="p-3.5 bg-rose-50/60 border border-rose-200/70 rounded-xl space-y-2 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-4 text-rose-900 tabular-nums">
                    <span className="flex items-center gap-1.5 font-medium">
                      <Hash className="w-3.5 h-3.5 text-rose-600" />
                      {t.summaryItemCount}: <b>{items.length} {t.itemsUnit}</b>
                    </span>
                    <span className="flex items-center gap-1.5 font-medium">
                      <PackageMinus className="w-3.5 h-3.5 text-rose-600" />
                      {t.issueTotalDeductUnits}: <b>{totalPieces} {summaryUnitLabel}</b>
                    </span>
                  </div>
                  {hasInvalidStock && (
                    <span className="text-rose-600 font-semibold text-[11px] flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>{t.issueSomeOverStock}</span>
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-amber-800 bg-amber-50/90 border border-amber-200/80 rounded-lg px-2.5 py-1.5 font-medium">
                  {isEn
                    ? 'Every requisition will be sent to the Approval Center and must be approved by Stock/Store staff before stock is deducted.'
                    : 'คำขอเบิกทุกใบจะถูกส่งเข้าศูนย์อนุมัติ และต้องรอเจ้าหน้าที่คลังตรวจสอบอนุมัติก่อนจึงจะตัดสต็อกจริง'}
                </p>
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
                  hasInvalidStock ||
                  items.some((it) => !it.productId || !it.quantity || Number(it.quantity) <= 0)
                }
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition-all shadow-sm flex items-center gap-2 disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
              >
                {submitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>{t.issueSubmitting}</span>
                  </>
                ) : (
                  <>
                    <PackageMinus className="w-4 h-4" />
                    <span>
                      {isEn
                        ? `Submit for Approval (${items.length} ${t.itemsUnit})`
                        : `ส่งคำขอเบิก (รออนุมัติ) (${items.length} ${t.itemsUnit})`}
                    </span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
        <UnsavedChangesDialog
          isOpen={showDiscardConfirm}
          onCancel={() => setShowDiscardConfirm(false)}
          onConfirmDiscard={() => {
            setShowDiscardConfirm(false);
            onClose();
          }}
        />
      </div>,
      document.body,
    )
    : null;
};
