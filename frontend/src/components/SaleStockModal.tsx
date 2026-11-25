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

export const SaleStockModal: React.FC<SaleStockModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  preselectedProduct,
  products = [],
}) => {
  const { t } = useLanguage();
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [customerTaxId, setCustomerTaxId] = useState<string>('');
  const [customerAddress, setCustomerAddress] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'transfer' | 'credit'>('cash');
  const [notes, setNotes] = useState<string>('');
  const [defaultWarehouseId, setDefaultWarehouseId] = useState<string>('');

  const [items, setItems] = useState<SaleItemRow[]>([]);

  const [submitting, setSubmitting] = useState(false);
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
      setError(null);
      setSuccessResult(null);
      setCustomerName('');
      setCustomerPhone('');
      setCustomerTaxId('');
      setCustomerAddress('');
      setPaymentMethod('cash');
      setNotes('');

      const initialProduct = preselectedProduct || (products.length > 0 ? products[0] : null);
      if (initialProduct) {
        setItems([
          {
            rowId: Math.random().toString(36).slice(2, 9),
            productId: initialProduct.id,
            product: initialProduct,
            quantity: '1',
            unitPrice: '100',
            subtotal: 100,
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
          const price = Number(item.unitPrice) || 0;
          return {
            ...item,
            productId: prod ? prod.id : '',
            product: prod,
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!customerName.trim()) {
      setError('กรุณาระบุชื่อลูกค้า หรือบริษัทลูกค้า');
      return;
    }

    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (!it.productId) {
        setError(`กรุณาเลือกสินค้าในรายการที่ ${i + 1}`);
        return;
      }
      const qtyNum = Number(it.quantity);
      if (isNaN(qtyNum) || qtyNum <= 0) {
        setError(`รายการที่ ${i + 1}: จำนวนที่ขายต้องมากกว่า 0`);
        return;
      }
      const priceNum = Number(it.unitPrice);
      if (isNaN(priceNum) || priceNum < 0) {
        setError(`รายการที่ ${i + 1}: ราคาขายต้องไม่ติดลบ`);
        return;
      }
    }

    setSubmitting(true);
    try {
      const res = await api.recordSale({
        warehouseId: defaultWarehouseId || undefined,
        customerName: customerName.trim(),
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
      setError(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการบันทึกการขาย');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-4xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 rounded-xl">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {t.saleModalTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.saleModalSubtitle}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {error && (
            <div className="p-4 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 rounded-xl flex items-start gap-3 text-rose-700 dark:text-rose-400 text-sm">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {successResult ? (
            <div className="p-6 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-2xl text-center space-y-4">
              <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-emerald-900 dark:text-emerald-200">
                  {t.saleSuccessTitle}
                </h3>
                <p className="text-sm text-emerald-700 dark:text-emerald-400 mt-1">
                  {t.saleInvoiceNo}: <strong className="font-mono">{successResult.saleNo}</strong>
                </p>
                <div className="mt-3 inline-flex items-center gap-3 px-4 py-2 rounded-xl text-sm font-semibold bg-white dark:bg-slate-900 shadow-sm border border-emerald-200 dark:border-emerald-800">
                  <span>{t.saleCustomerLabel}: {successResult.customerName}</span>
                  <span className="text-slate-300">|</span>
                  <span className="text-blue-600 dark:text-blue-400">
                    {t.saleTotalAmount}: ฿{Number(successResult.totalAmount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-sm rounded-xl shadow-sm transition-colors"
                >
                  {t.saleCloseWindow}
                </button>
              </div>
            </div>
          ) : (
            <form id="sale-form" onSubmit={handleSubmit} className="space-y-6">
              {/* Customer Information */}
              <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800 space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5" />
                  {t.saleCustomerSection}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {t.saleCustomerName} <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder={t.saleCustomerNamePlaceholder}
                      className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                      <Phone className="w-3 h-3" />
                      {t.saleCustomerPhone}
                    </label>
                    <input
                      type="text"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder={t.saleCustomerPhonePlaceholder}
                      className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                      <CreditCard className="w-3 h-3" />
                      {t.salePaymentMethod}
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value as 'cash' | 'transfer' | 'credit')}
                      className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    >
                      <option value="cash">{t.salePaymentCash}</option>
                      <option value="transfer">{t.salePaymentTransfer}</option>
                      <option value="credit">{t.salePaymentCredit}</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      ที่อยู่ลูกค้า / หน้างานส่งของ
                    </label>
                    <input
                      type="text"
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      placeholder="เช่น เลขที่ 123 ท่าเรือแหลมฉบัง ชลบุรี"
                      className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      เลขประจำตัวผู้เสียภาษี (Tax ID)
                    </label>
                    <input
                      type="text"
                      value={customerTaxId}
                      onChange={(e) => setCustomerTaxId(e.target.value)}
                      placeholder="เช่น 01055xxxxxxxx"
                      className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t.saleItemsTitle} ({items.length} {t.itemsUnit})
                  </label>
                  <button
                    type="button"
                    onClick={handleAddItem}
                    className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 rounded-lg transition-colors border border-blue-200 dark:border-blue-900"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {t.saleBtnAddLine}
                  </button>
                </div>

                <div className="space-y-2.5">
                  {items.map((item, index) => (
                    <div
                      key={item.rowId}
                      className="p-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col md:flex-row gap-3 items-start md:items-center shadow-sm"
                    >
                      <span className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs font-bold flex items-center justify-center shrink-0">
                        {index + 1}
                      </span>

                      {/* Product Combobox */}
                      <div className="flex-1 min-w-[200px]">
                        <ProductCombobox
                          value={item.productId}
                          initialProduct={item.product}
                          onChange={(prod: Product | null) => handleSelectProduct(index, prod)}
                          fallbackProducts={products}
                          disabled={submitting}
                        />
                      </div>

                      {/* Quantity */}
                      <div className="w-24 shrink-0">
                        <label className="text-[10px] text-slate-400 block mb-0.5">{t.saleQtyLabel}</label>
                        <input
                          type="number"
                          min="0.001"
                          step="any"
                          required
                          value={item.quantity}
                          onChange={(e) => handleQuantityChange(index, e.target.value)}
                          className="w-full px-2.5 py-1.5 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-center font-semibold"
                        />
                      </div>

                      {/* Unit Price */}
                      <div className="w-32 shrink-0">
                        <label className="text-[10px] text-slate-400 block mb-0.5">{t.saleUnitPriceLabel}</label>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          required
                          value={item.unitPrice}
                          onChange={(e) => handlePriceChange(index, e.target.value)}
                          className="w-full px-2.5 py-1.5 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-right font-semibold"
                        />
                      </div>

                      {/* Subtotal */}
                      <div className="w-32 shrink-0 text-right">
                        <span className="text-[10px] text-slate-400 block mb-0.5">{t.saleLineTotal} (฿)</span>
                        <span className="text-sm font-bold text-slate-900 dark:text-white">
                          ฿{item.subtotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </span>
                      </div>

                      {/* Delete row */}
                      {items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(index)}
                          className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {/* Total Summary */}
                <div className="p-4 bg-blue-50/60 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/50 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-blue-900 dark:text-blue-300 font-semibold">
                    <Coins className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    <span>{t.saleGrandTotal}:</span>
                  </div>
                  <div className="text-xl font-bold text-blue-700 dark:text-blue-400">
                    ฿{grandTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </div>
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        {!successResult && (
          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              form="sale-form"
              disabled={submitting}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-xl shadow-sm hover:shadow transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {submitting ? t.saleSubmitting : t.saleBtnSubmit}
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
};
