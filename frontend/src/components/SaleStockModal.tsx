import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { api } from '../lib/api';
import type { Product, InventoryMetadata } from '../types';
import { useLanguage } from '../context/LanguageContext';
import {
  X,
  ShoppingBag,
  AlertCircle,
  CheckCircle2,
  Plus,
  Trash2,
  User,
  CreditCard,
  Phone,
  MapPin,
  Coins,
} from 'lucide-react';
import { ProductCombobox } from './ProductCombobox';
import { UnsavedChangesDialog } from './UnsavedChangesDialog';

export interface SaleItemRow {
  rowId: string;
  productId: string;
  product: Product | null;
  quantity: string;
  unitPrice: string;
  subtotal: number;
}

interface SaleStockModalProps {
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

export const SaleStockModal: React.FC<SaleStockModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  preselectedProduct,
  products = [],
}) => {
  const { t, language } = useLanguage();
  const isEn = language === 'en';
  const [customerName, setCustomerName] = useState<string>('');
  const [vesselName, setVesselName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [customerTaxId, setCustomerTaxId] = useState<string>('');
  const [customerAddress, setCustomerAddress] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'transfer' | 'credit'>('cash');
  const [notes, setNotes] = useState<string>('');
  const [defaultWarehouseId, setDefaultWarehouseId] = useState<string>('');

  const [items, setItems] = useState<SaleItemRow[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successResult, setSuccessResult] = useState<{
    saleNo: string;
    customerName: string;
    totalAmount: string;
  } | null>(null);

  // Load warehouses metadata
  useEffect(() => {
    if (isOpen) {
      api.getInventoryMeta()
        .then((m: InventoryMetadata) => {
          if (m.warehouses.length > 0 && !defaultWarehouseId) {
            setDefaultWarehouseId(m.warehouses[0].id);
          }
        })
        .catch((err: unknown) => console.error('Failed to load metadata', err));
    }
  }, [isOpen]);

  // Reset form on open
  useEffect(() => {
    if (isOpen) {
      setShowDiscardConfirm(false);
      setError(null);
      setSuccessResult(null);
      setCustomerName('');
      setVesselName('');
      setCustomerPhone('');
      setCustomerTaxId('');
      setCustomerAddress('');
      setPaymentMethod('cash');
      setNotes('');

      const activeProducts = products.filter((p) => p.isActive !== false);
      const safePreselected = preselectedProduct && preselectedProduct.isActive !== false ? preselectedProduct : null;
      const initialProduct = safePreselected || (activeProducts.length > 0 ? activeProducts[0] : null);
      if (initialProduct) {
        const masterPrice = initialProduct.unitSellPrice !== null && initialProduct.unitSellPrice !== undefined
          ? Number(initialProduct.unitSellPrice)
          : 0;
        setItems([
          {
            rowId: Math.random().toString(36).slice(2, 9),
            productId: initialProduct.id,
            product: initialProduct,
            quantity: '1',
            unitPrice: String(masterPrice),
            subtotal: masterPrice,
          },
        ]);
      } else {
        setItems([
          {
            rowId: Math.random().toString(36).slice(2, 9),
            productId: '',
            product: null,
            quantity: '1',
            unitPrice: '0',
            subtotal: 0,
          },
        ]);
      }
    }
  }, [isOpen, preselectedProduct]);

  const handleAddItem = () => {
    setItems((prev) => [
      ...prev,
      {
        rowId: Math.random().toString(36).slice(2, 9),
        productId: '',
        product: null,
        quantity: '1',
        unitPrice: '0',
        subtotal: 0,
      },
    ]);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSelectProduct = (index: number, prod: Product | null) => {
    setItems((prev) =>
      prev.map((item, i) => {
        if (i === index) {
          const qty = Number(item.quantity) || 1;
          const nextPriceStr = prod && prod.unitSellPrice !== null && prod.unitSellPrice !== undefined
            ? String(prod.unitSellPrice)
            : '0';
          const price = Number(nextPriceStr) || 0;
          return {
            ...item,
            productId: prod ? prod.id : '',
            product: prod,
            unitPrice: nextPriceStr,
            subtotal: qty * price,
          };
        }
        return item;
      }),
    );
  };

  const handleQuantityChange = (index: number, val: string) => {
    setItems((prev) =>
      prev.map((item, i) => {
        if (i === index) {
          const qty = Number(val) || 0;
          const price = Number(item.unitPrice) || 0;
          return {
            ...item,
            quantity: val,
            subtotal: qty * price,
          };
        }
        return item;
      }),
    );
  };

  const handlePriceChange = (index: number, val: string) => {
    setItems((prev) =>
      prev.map((item, i) => {
        if (i === index) {
          const qty = Number(item.quantity) || 0;
          const price = Number(val) || 0;
          return {
            ...item,
            unitPrice: val,
            subtotal: qty * price,
          };
        }
        return item;
      }),
    );
  };

  const grandTotal = items.reduce((acc, it) => acc + (it.subtotal || 0), 0);

  // Track cumulative requested quantity per productId across all rows
  const requestedByProduct = new Map<string, number>();
  for (const it of items) {
    if (!it.productId) continue;
    const q = Number(it.quantity);
    if (!isNaN(q) && q > 0) {
      requestedByProduct.set(it.productId, (requestedByProduct.get(it.productId) ?? 0) + q);
    }
  }

  const getAvailableQty = (prod: Product | null): number => {
    if (!prod) return 0;
    const val = Number(prod.quantityAvailable ?? prod.quantityOnHand ?? 0);
    return Number.isFinite(val) ? val : 0;
  };

  const hasStockIssue = items.some((it) => {
    if (!it.productId || !it.product) return false;
    const avail = getAvailableQty(it.product);
    const totalReq = requestedByProduct.get(it.productId) ?? 0;
    return avail <= 0 || totalReq > avail;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!customerName.trim()) {
      setError(t.saleErrCustomerRequired);
      return;
    }

    const cumulativeCheck = new Map<string, { name: string; totalQty: number; available: number }>();

    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (!it.productId) {
        setError(`${t.saleErrSelectProduct} ${i + 1}`);
        return;
      }
      const qtyNum = Number(it.quantity);
      if (isNaN(qtyNum) || qtyNum <= 0) {
        setError(`${t.saleItemNumber} ${i + 1}: ${t.saleErrInvalidQty}`);
        return;
      }
      const priceNum = Number(it.unitPrice);
      if (isNaN(priceNum) || priceNum < 0) {
        setError(`${t.saleItemNumber} ${i + 1}: ${t.saleErrNegativePrice}`);
        return;
      }

      if (it.product) {
        const avail = getAvailableQty(it.product);
        if (avail <= 0) {
          setError(
            isEn
              ? `Item ${i + 1} ("${it.product.partName}") is out of stock (0 available).`
              : `${t.saleItemNumber} ${i + 1} ("${it.product.partName}"): สินค้าหมดสต็อก (พร้อมขาย 0) ไม่สามารถขายได้`,
          );
          return;
        }
        const prev = cumulativeCheck.get(it.productId);
        cumulativeCheck.set(it.productId, {
          name: it.product.partName,
          totalQty: (prev?.totalQty ?? 0) + qtyNum,
          available: avail,
        });
      }
    }

    for (const entry of cumulativeCheck.values()) {
      if (entry.totalQty > entry.available) {
        setError(
          isEn
            ? `Total quantity for "${entry.name}" (${entry.totalQty}) exceeds available stock (${entry.available}).`
            : `จำนวนขายรวมของ "${entry.name}" (${entry.totalQty}) เกินยอดสต็อกพร้อมขาย (${entry.available})`,
        );
        return;
      }
    }

    setSubmitting(true);
    try {
      const res = await api.recordSale({
        warehouseId: defaultWarehouseId || undefined,
        customerName: customerName.trim(),
        vesselName: vesselName.trim() || undefined,
        customerPhone: customerPhone.trim() || undefined,
        customerTaxId: customerTaxId.trim() || undefined,
        customerAddress: customerAddress.trim() || undefined,
        paymentMethod,
        notes: notes.trim() || undefined,
        items: items.map((it) => ({
          itemId: it.productId,
          quantity: Number(it.quantity),
          unitPrice: Number(it.unitPrice),
        })),
      });

      setSuccessResult({
        saleNo: res.result.saleNo,
        customerName: res.result.customerName,
        totalAmount: res.result.totalAmount,
      });

      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.saleErrFallback);
    } finally {
      setSubmitting(false);
    }
  };

  const isDirty =
    !successResult &&
    (customerName.trim().length > 0 ||
      vesselName.trim().length > 0 ||
      customerPhone.trim().length > 0 ||
      customerTaxId.trim().length > 0 ||
      customerAddress.trim().length > 0 ||
      notes.trim().length > 0 ||
      paymentMethod !== 'cash' ||
      items.length > 1 ||
      items.some((it) => it.quantity !== '1'));

  const requestClose = () => {
    if (submitting) return;
    if (isDirty) {
      setShowDiscardConfirm(true);
    } else {
      onClose();
    }
  };

  // Close on Escape key
  useEffect(() => {
    if (!isOpen || showDiscardConfirm) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) {
        requestClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, showDiscardConfirm, submitting, isDirty, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) requestClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px] animate-fadeIn"
    >
      <div className="relative w-full max-w-4xl bg-white rounded-xl shadow-2xl border border-slate-200/90 ring-1 ring-slate-900/5 overflow-hidden flex flex-col max-h-[90vh] animate-scale-up">
        <div className="h-0.5 w-full bg-[#0B192C] shrink-0" />
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200/80 bg-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-sky-50 border border-sky-200/70 text-sky-700 rounded-xl flex items-center justify-center shrink-0">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                {t.saleModalTitle}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {t.saleModalSubtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={requestClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-rose-700 text-xs sm:text-sm animate-shake">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
              <span className="font-medium">{error}</span>
            </div>
          )}

          {successResult ? (
            <div className="p-6 bg-amber-50/80 border border-amber-200 rounded-2xl text-center space-y-4 animate-fadeIn">
              <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-amber-900">
                  {isEn
                    ? 'Sale Request Submitted (Pending Approval)'
                    : 'ส่งคำขอขายสินค้าเรียบร้อยแล้ว (รออนุมัติ)'}
                </h3>
                <p className="text-sm text-amber-800 mt-1">
                  {t.saleInvoiceNo}: <strong className="font-mono">{successResult.saleNo}</strong>
                </p>
                <p className="text-xs text-amber-700 mt-1.5 max-w-md mx-auto">
                  {isEn
                    ? 'This sale request has been sent to the Approval Center and is awaiting Stock/Store staff approval before stock is deducted.'
                    : 'คำขอขายนี้ถูกส่งไปยังหน้าศูนย์อนุมัติแล้ว รอเจ้าหน้าที่คลังตรวจสอบและกดอนุมัติก่อนตัดสต็อกจริง'}
                </p>
                <div className="mt-3 inline-flex items-center gap-3 px-4 py-2 rounded-xl text-sm font-semibold bg-white shadow-sm border border-amber-200">
                  <span className="text-slate-700">{t.saleCustomerLabel}: {successResult.customerName}</span>
                  <span className="text-slate-300">|</span>
                  <span className="text-sky-700 font-mono tabular-nums">
                    {t.saleTotalAmount}: ฿{Number(successResult.totalAmount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2 bg-[#0B192C] hover:bg-[#162D4C] text-white font-semibold text-sm rounded-xl shadow-sm transition-colors cursor-pointer"
                >
                  {t.saleCloseWindow}
                </button>
              </div>
            </div>
          ) : (
            <form id="sale-form" onSubmit={handleSubmit} className="space-y-6">
              {/* Customer Information */}
              <div className="p-4 bg-slate-50/70 rounded-xl border border-slate-200/70 space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5 border-b border-slate-200/70 pb-2">
                  <User className="w-3.5 h-3.5 text-sky-600" />
                  <span>{t.saleCustomerSection}</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <label className="flex items-center gap-1.5 h-5 text-xs font-semibold text-slate-700">
                      <span>{t.saleCustomerName}</span>
                      <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder={t.saleCustomerNamePlaceholder}
                      className="w-full h-10 px-3 text-sm bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 text-slate-800 placeholder-slate-400 transition-all"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="flex items-center gap-1.5 h-5 text-xs font-semibold text-slate-700">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      <span>{t.saleCustomerPhone}</span>
                    </label>
                    <input
                      type="text"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder={t.saleCustomerPhonePlaceholder}
                      className="w-full h-10 px-3 text-sm bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 text-slate-800 placeholder-slate-400 transition-all"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="flex items-center gap-1.5 h-5 text-xs font-semibold text-slate-700">
                      <CreditCard className="w-3.5 h-3.5 text-slate-400" />
                      <span>{t.salePaymentMethod}</span>
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value as 'cash' | 'transfer' | 'credit')}
                      className="w-full h-10 px-3 text-sm bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 text-slate-800 transition-all"
                    >
                      <option value="cash">{t.salePaymentCash}</option>
                      <option value="transfer">{t.salePaymentTransfer}</option>
                      <option value="credit">{t.salePaymentCredit}</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <label className="flex items-center gap-1.5 h-5 text-xs font-semibold text-slate-700">
                      <span>{isEn ? 'Vessel Name' : 'ชื่อเรือ (Vessel Name)'}</span>
                    </label>
                    <input
                      type="text"
                      value={vesselName}
                      onChange={(e) => setVesselName(e.target.value)}
                      placeholder={isEn ? 'e.g. M/V Cirrus Star' : 'เช่น เรือ M/V Cirrus Star'}
                      className="w-full h-10 px-3 text-sm bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 text-slate-800 placeholder-slate-400 transition-all"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="flex items-center gap-1.5 h-5 text-xs font-semibold text-slate-700">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{t.saleCustomerAddressLabel}</span>
                    </label>
                    <input
                      type="text"
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      placeholder={t.saleCustomerAddressPlaceholder}
                      className="w-full h-10 px-3 text-sm bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 text-slate-800 placeholder-slate-400 transition-all"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="flex items-center gap-1.5 h-5 text-xs font-semibold text-slate-700">
                      <span>{t.saleCustomerTaxIdLabel}</span>
                    </label>
                    <input
                      type="text"
                      value={customerTaxId}
                      onChange={(e) => setCustomerTaxId(e.target.value)}
                      placeholder={t.saleCustomerTaxIdPlaceholder}
                      className="w-full h-10 px-3 text-sm bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 text-slate-800 placeholder-slate-400 font-mono transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="flex items-center gap-1.5 h-5 text-xs font-semibold text-slate-700">
                    <span>{isEn ? 'Sale Note' : 'หมายเหตุการขาย (Note)'}</span>
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={isEn ? 'Optional remarks, invoice or delivery note...' : 'ระบุหมายเหตุเพิ่มเติม เช่น เลขใบเสร็จ หรือรายละเอียดการส่งมอบ...'}
                    className="w-full h-10 px-3 text-sm bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 text-slate-800 placeholder-slate-400 transition-all"
                  />
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    {t.saleItemsTitle} ({items.length} {t.itemsUnit})
                  </label>
                  <button
                    type="button"
                    onClick={handleAddItem}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 rounded-xl transition-colors border border-sky-200/80 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {t.saleBtnAddLine}
                  </button>
                </div>

                <div className="space-y-2.5">
                  {items.map((item, index) => {
                    const avail = getAvailableQty(item.product);
                    const totalReqForProd = item.productId ? (requestedByProduct.get(item.productId) ?? 0) : 0;
                    const isOut = Boolean(item.product) && avail <= 0;
                    const isOver = Boolean(item.product) && avail > 0 && totalReqForProd > avail;
                    const hasRowStockErr = isOut || isOver;

                    return (
                    <div
                      key={item.rowId}
                      className={`p-4 bg-white border rounded-xl space-y-3 shadow-sm transition-all ${
                        hasRowStockErr
                          ? 'border-rose-300 bg-rose-50/30'
                          : 'border-slate-200/90 hover:border-slate-300'
                      }`}
                    >
                      {/* Row Header: Index + Product Selector + Delete */}
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-full bg-sky-50 text-sky-700 border border-sky-200/70 text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                          {index + 1}
                        </span>
                        <div className="flex-1 min-w-0">
                          <ProductCombobox
                            value={item.productId}
                            initialProduct={item.product}
                            onChange={(prod: Product | null) => handleSelectProduct(index, prod)}
                            fallbackProducts={products.filter((p) => p.isActive !== false)}
                            disabledProductIds={items
                              .filter((other, i) => i !== index && other.productId)
                              .map((other) => other.productId)}
                            disabled={submitting}
                          />
                        </div>
                        {items.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(index)}
                            disabled={submitting}
                            title={isEn ? 'Remove item' : 'ลบรายการนี้'}
                            className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer shrink-0 disabled:opacity-40"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      {/* Row Metrics: Available Stock + Qty + Unit Price + Line Total */}
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end pt-2 border-t border-slate-100">
                        {/* Available Stock Box */}
                        <div className="sm:col-span-4">
                          <span className="block text-[11px] font-semibold text-slate-500 mb-1">
                            {isEn ? 'Available Stock' : 'สต็อกพร้อมขาย'}
                          </span>
                          <div
                            className={`h-10 px-3 rounded-xl border flex items-center gap-2 text-xs font-medium tabular-nums ${
                              !item.product
                                ? 'bg-slate-50 border-slate-200/70 text-slate-400'
                                : isOut || isOver
                                ? 'bg-rose-50 border-rose-200 text-rose-700 font-semibold'
                                : 'bg-emerald-50/60 border-emerald-200/70 text-emerald-800'
                            }`}
                          >
                            {!item.product ? (
                              <span>—</span>
                            ) : isOut ? (
                              <>
                                <AlertCircle className="w-3.5 h-3.5 shrink-0 text-rose-600" />
                                <span className="truncate">{isEn ? 'Out of stock (0)' : 'สินค้าหมดสต็อก (0)'}</span>
                              </>
                            ) : isOver ? (
                              <>
                                <AlertCircle className="w-3.5 h-3.5 shrink-0 text-rose-600" />
                                <span className="truncate">
                                  {isEn
                                    ? `Over (${totalReqForProd}/${avail})`
                                    : `เกินสต็อก (${totalReqForProd}/${avail})`}
                                </span>
                              </>
                            ) : (
                              <>
                                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                                <span className="font-mono font-bold text-emerald-700">
                                  {avail.toLocaleString('en-US')} {item.product.unitAbbreviation || ''}
                                </span>
                              </>
                            )}
                          </div>
                        </div>

                        {/* Quantity */}
                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-semibold text-slate-500 mb-1">{t.saleQtyLabel}</label>
                          <input
                            type="text"
                            inputMode="decimal"
                            autoComplete="off"
                            placeholder="1 / 0.5"
                            required
                            disabled={submitting}
                            value={item.quantity}
                            onChange={(e) =>
                              handleQuantityChange(index, sanitizeDecimal(e.target.value, 3))
                            }
                            className={`w-full h-10 px-2.5 text-sm bg-white border rounded-xl focus:outline-none focus:ring-2 text-center font-mono font-semibold tabular-nums text-slate-800 ${
                              hasRowStockErr
                                ? 'border-rose-400 focus:ring-rose-500/20 focus:border-rose-500'
                                : 'border-slate-200/90 hover:border-slate-300 focus:ring-sky-500/20 focus:border-sky-500'
                            }`}
                          />
                        </div>

                        {/* Unit Price */}
                        <div className="sm:col-span-3">
                          <label className="block text-[11px] font-semibold text-slate-500 mb-1">{t.saleUnitPriceLabel}</label>
                          <input
                            type="text"
                            inputMode="decimal"
                            autoComplete="off"
                            placeholder="0.00"
                            required
                            disabled={submitting}
                            value={item.unitPrice}
                            onChange={(e) =>
                              handlePriceChange(index, sanitizeDecimal(e.target.value, 2))
                            }
                            className="w-full h-10 px-3 text-sm bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 text-right font-mono font-semibold tabular-nums text-slate-800"
                          />
                        </div>

                        {/* Subtotal */}
                        <div className="sm:col-span-3">
                          <span className="block text-[11px] font-semibold text-slate-500 mb-1 text-right">
                            {t.saleLineTotal} (฿)
                          </span>
                          <div className="h-10 px-3 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-end text-sm font-bold font-mono text-slate-900 tabular-nums">
                            ฿{item.subtotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                          </div>
                        </div>
                      </div>
                    </div>
                    );
                  })}
                </div>

                {/* Total Summary */}
                <div className="p-4 bg-sky-50/60 border border-sky-200/70 rounded-xl space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-slate-800 font-semibold">
                      <Coins className="w-4 h-4 text-sky-600" />
                      <span>{t.saleGrandTotal}:</span>
                    </div>
                    <div className="text-xl font-bold font-mono text-[#0B192C] tabular-nums">
                      ฿{grandTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </div>
                  </div>
                  <p className="text-[11px] text-amber-800 bg-amber-50/90 border border-amber-200/80 rounded-lg px-2.5 py-1.5 font-medium">
                    {isEn
                      ? 'Every sale request will be sent to the Approval Center and must be approved by Stock/Store staff before stock is deducted.'
                      : 'คำขอขายสินค้าทุกใบจะถูกส่งเข้าศูนย์อนุมัติ และต้องรอเจ้าหน้าที่คลังตรวจสอบอนุมัติก่อนจึงจะตัดสต็อกจริง'}
                  </p>
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        {!successResult && (
          <div className="flex items-center justify-end gap-2.5 px-6 py-3.5 border-t border-slate-200/80 bg-slate-50/80 shrink-0">
            <button
              type="button"
              onClick={requestClose}
              disabled={submitting}
              className="px-4 py-2 text-sm font-medium bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              form="sale-form"
              disabled={submitting || hasStockIssue}
              className="px-5 py-2 bg-[#0B192C] hover:bg-[#162D4C] text-white font-semibold text-sm rounded-xl shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 cursor-pointer"
            >
              {submitting
                ? t.saleSubmitting
                : isEn
                  ? 'Submit Sale (Pending Approval)'
                  : 'ส่งคำขอขาย (รออนุมัติ)'}
            </button>
          </div>
        )}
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
  );
};
