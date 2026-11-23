import React, { useState, useEffect } from 'react';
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
  Printer,
  Plus,
  Trash2,
  Hash,
  Coins,
} from 'lucide-react';
import { ProductCombobox } from './ProductCombobox';
import { PrintSlipModal, type SlipData, type SlipItem } from './PrintSlipModal';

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

export const ReceiveStockModal: React.FC<ReceiveStockModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  preselectedProduct,
  products = [],
}) => {
  const { t } = useLanguage();
  const [poNumber, setPoNumber] = useState<string>('');
  const [supplierName, setSupplierName] = useState<string>('');
  const [selectedWarehouseId, setSelectedWarehouseId] = useState<string>('');
  const [sharedNotes, setSharedNotes] = useState<string>('');

  const [items, setItems] = useState<ReceiveItemRow[]>([]);

  const [meta, setMeta] = useState<InventoryMetadata | null>(null);
  const [loadingMeta, setLoadingMeta] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [slipData, setSlipData] = useState<SlipData | null>(null);
  const [showPrintModal, setShowPrintModal] = useState(false);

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

  // Reset form when opened
  useEffect(() => {
    if (isOpen) {
      setError(null);
      setSuccessMessage(null);
      setSlipData(null);
      setShowPrintModal(false);
      setPoNumber('');
      setSupplierName('');
      setSharedNotes('');

      const prod = preselectedProduct || (products.length > 0 ? products[0] : null);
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
        // Auto fill prices if product selected
        if (patch.product) {
          updated.productId = patch.product.id;
          if (patch.product.unitCost && !updated.unitCost) {
            updated.unitCost = String(patch.product.unitCost);
          }
          if (patch.product.unitSellPrice && !updated.unitSellPrice) {
            updated.unitSellPrice = String(patch.product.unitSellPrice);
          }
        }
        return updated;
      }),
    );
  };

  // Totals calculations
  const totalPieces = items.reduce((acc, it) => acc + (Number(it.quantity) || 0), 0);
  const totalCost = items.reduce(
    (acc, it) => acc + (Number(it.quantity) || 0) * (Number(it.unitCost) || 0),
    0,
  );

  const buildSlipData = (isDraft = false): SlipData => {
    const warehouseObj = meta?.warehouses.find((w) => w.id === selectedWarehouseId);
    const slipItems: SlipItem[] = items.map((it) => {
      const prod = it.product || products.find((p) => p.id === it.productId);
      return {
        id: it.rowId,
        productName: prod?.partName || 'สินค้า',
        partNo: prod?.partNo || undefined,
        categoryName: prod?.categoryName || undefined,
        brandName: prod?.brandName || undefined,
        warehouseName: warehouseObj?.name || 'คลังพัสดุ',
        quantity: Number(it.quantity) || 1,
        unit: prod?.unitAbbreviation || t.itemsUnit,
        unitCost: it.unitCost ? Number(it.unitCost) : undefined,
        unitSellPrice: it.unitSellPrice ? Number(it.unitSellPrice) : undefined,
        lotNumber: it.lotNumber.trim() || undefined,
        notes: it.notes.trim() || undefined,
      };
    });

    const docNo = poNumber.trim()
      ? `RCV-${poNumber.trim()}`
      : `${isDraft ? 'RCV-DRAFT' : 'RCV'}-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;

    return {
      type: 'receive',
      documentNo: docNo,
      date: new Date().toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' }),
      warehouseName: warehouseObj?.name || 'คลังพัสดุ',
      poNumber: poNumber.trim() || undefined,
      supplierName: supplierName.trim() || undefined,
      notes: sharedNotes.trim() || undefined,
      performedByName: 'เจ้าหน้าที่ตรวจรับพัสดุ',
      items: slipItems,
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (!selectedWarehouseId) {
      setError('กรุณาเลือกคลังสินค้าปลายทาง');
      return;
    }

    // Validate each item
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (!item.productId) {
        setError(`กรุณาเลือกสินค้าในรายการที่ ${i + 1}`);
        return;
      }
      const qtyNum = Number(item.quantity);
      if (isNaN(qtyNum) || qtyNum <= 0) {
        setError(`รายการที่ ${i + 1}: กรุณาระบุจำนวนที่รับเข้าเป็นตัวเลขมากกว่า 0`);
        return;
      }
    }

    setSubmitting(true);
    try {
      const payload = {
        poNumber: poNumber.trim() || undefined,
        supplierName: supplierName.trim() || undefined,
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

      const createdSlip = buildSlipData(false);
      setSlipData(createdSlip);
      setShowPrintModal(true);

      setSuccessMessage(
        `รับพัสดุเข้าคลังสำเร็จทั้งหมด ${res.result.totalItems} รายการ! (รวม ${totalPieces} ชิ้น)`,
      );
      onSuccess();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการรับสินค้าเข้าคลัง');
    } finally {
      setSubmitting(false);
    }
  };

  return typeof document !== 'undefined'
    ? createPortal(
      <div
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
      >
        <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl overflow-hidden flex flex-col max-h-[92vh]">
          {/* Header */}
          <div className="px-6 py-4 bg-gradient-to-r from-emerald-900 via-teal-800 to-slate-900 text-white flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300">
                <PackagePlus className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base tracking-tight">รับพัสดุเข้าคลัง (Goods Receipt)</h3>
                <p className="text-xs text-emerald-200/80">
                  รองรับการรับสินค้าครั้งละหลายรายการ (Batch Receipt) พร้อมออกใบตรวจรับพัสดุ
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="p-1.5 rounded-lg text-emerald-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form Body */}
          <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto flex-1">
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
                    onClick={() => setShowPrintModal(true)}
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium flex items-center gap-1.5 transition-all shadow-sm cursor-pointer text-xs"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>พิมพ์ใบตรวจรับพัสดุ (Print Slip)</span>
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-white font-medium transition-colors cursor-pointer text-xs ml-auto"
                  >
                    เสร็จสิ้น / ปิดหน้าต่าง
                  </button>
                </div>
              </div>
            )}

            {/* Document Header Card */}
            <div className="p-4 bg-slate-50/80 border border-slate-200 rounded-2xl space-y-3.5">
              <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5 border-b border-slate-200/80 pb-2">
                <FileText className="w-4 h-4 text-teal-600" />
                <span>ข้อมูลเอกสารการรับเข้า (Document Header)</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {/* PO Number */}
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1 flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5 text-slate-400" />
                    <span>เลขที่ใบสั่งซื้อ (PO No.)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="เช่น PO-2026-0089"
                    value={poNumber}
                    onChange={(e) => setPoNumber(e.target.value)}
                    disabled={submitting}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-mono bg-white"
                  />
                </div>

                {/* Supplier / Vendor */}
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1 flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5 text-slate-400" />
                    <span>ซัพพลายเออร์ / ร้านค้า</span>
                  </label>
                  <input
                    type="text"
                    placeholder="เช่น สยามมารีน ซัพพลาย"
                    value={supplierName}
                    onChange={(e) => setSupplierName(e.target.value)}
                    disabled={submitting}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all bg-white"
                  />
                </div>

                {/* Warehouse */}
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1 flex items-center justify-between">
                    <span className="flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5 text-slate-400" />
                      <span>คลังสินค้าปลายทาง</span>
                      <span className="text-rose-500">*</span>
                    </span>
                    {loadingMeta && <RefreshCw className="w-3 h-3 animate-spin text-teal-600" />}
                  </label>
                  <select
                    value={selectedWarehouseId}
                    onChange={(e) => setSelectedWarehouseId(e.target.value)}
                    disabled={submitting || loadingMeta}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all bg-white"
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
                  placeholder="หมายเหตุเพิ่มเติมเกี่ยวกับการจัดส่งครั้งนี้ (ถ้ามี)..."
                  value={sharedNotes}
                  onChange={(e) => setSharedNotes(e.target.value)}
                  disabled={submitting}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all bg-white placeholder-slate-400"
                />
              </div>
            </div>

            {/* Line Items Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-800">
                    รายการสินค้าที่รับเข้า ({items.length} รายการ)
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-teal-100 text-teal-800 font-semibold">
                    รวม {totalPieces} หน่วย
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleAddItem}
                  disabled={submitting}
                  className="px-3 py-1.5 bg-teal-50 hover:bg-teal-100 text-teal-700 border border-teal-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ เพิ่มรายการสินค้า</span>
                </button>
              </div>

              {/* Item Cards List */}
              <div className="space-y-3">
                {items.map((item, idx) => (
                  <div
                    key={item.rowId}
                    className="p-3.5 bg-white border border-slate-200 hover:border-slate-300 rounded-2xl shadow-sm space-y-3 transition-all"
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-600 text-xs font-bold flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <span className="text-xs font-semibold text-slate-700">
                          {item.product?.partName || 'เลือกสินค้า'}
                        </span>
                        {item.product?.partNo && (
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                            {item.product.partNo}
                          </span>
                        )}
                      </div>
                      {items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(idx)}
                          disabled={submitting}
                          title="ลบรายการนี้"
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
                        fallbackProducts={products}
                        disabled={submitting}
                      />
                    </div>

                    {/* Quantity & Lot & Prices */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {/* Quantity */}
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          จำนวนรับเข้า *
                        </label>
                        <div className="relative">
                          <input
                            type="number"
                            step="any"
                            min="0.001"
                            placeholder="1"
                            value={item.quantity}
                            onChange={(e) => handleUpdateItem(idx, { quantity: e.target.value })}
                            disabled={submitting}
                            className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 font-mono text-slate-800"
                          />
                          <div className="absolute right-2.5 top-1.5 text-[10px] text-slate-400 pointer-events-none">
                            {item.product?.unitAbbreviation || t.itemsUnit}
                          </div>
                        </div>
                      </div>

                      {/* Lot Number */}
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          เลขล็อต (Lot No.)
                        </label>
                        <input
                          type="text"
                          placeholder="เช่น LOT-2026-01"
                          value={item.lotNumber}
                          onChange={(e) => handleUpdateItem(idx, { lotNumber: e.target.value })}
                          disabled={submitting}
                          className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 font-mono text-slate-800 placeholder-slate-300"
                        />
                      </div>

                      {/* Unit Cost */}
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          ราคาทุน/หน่วย (฿)
                        </label>
                        <input
                          type="number"
                          step="any"
                          min="0"
                          placeholder="0.00"
                          value={item.unitCost}
                          onChange={(e) => handleUpdateItem(idx, { unitCost: e.target.value })}
                          disabled={submitting}
                          className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 font-mono text-slate-800 placeholder-slate-300"
                        />
                      </div>

                      {/* Unit Sell Price */}
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          ราคาขาย/หน่วย (฿)
                        </label>
                        <input
                          type="number"
                          step="any"
                          min="0"
                          placeholder="0.00"
                          value={item.unitSellPrice}
                          onChange={(e) => handleUpdateItem(idx, { unitSellPrice: e.target.value })}
                          disabled={submitting}
                          className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 font-mono text-slate-800 placeholder-slate-300"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Summary Bar */}
            <div className="p-3 bg-teal-50/60 border border-teal-200/80 rounded-2xl flex items-center justify-between text-xs">
              <div className="flex items-center gap-4 text-teal-900">
                <span className="flex items-center gap-1 font-medium">
                  <Hash className="w-3.5 h-3.5 text-teal-600" />
                  จำนวนรายการ: <b>{items.length} รายการ</b>
                </span>
                <span className="flex items-center gap-1 font-medium">
                  <PackagePlus className="w-3.5 h-3.5 text-teal-600" />
                  ยอดรวมพัสดุ: <b>{totalPieces} หน่วย</b>
                </span>
              </div>
              {totalCost > 0 && (
                <div className="flex items-center gap-1.5 font-semibold text-emerald-800">
                  <Coins className="w-4 h-4 text-emerald-600" />
                  <span>มูลค่ารวมต้นทุน:</span>
                  <span className="font-mono text-sm font-bold">
                    ฿{totalCost.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              )}
            </div>

            {/* Submit Actions */}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2.5">
              <button
                type="button"
                disabled={items.some((it) => !it.productId || !it.quantity || Number(it.quantity) <= 0)}
                onClick={() => {
                  const previewSlip = buildSlipData(true);
                  setSlipData(previewSlip);
                  setShowPrintModal(true);
                }}
                className="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
                title="ดูตัวอย่างใบตรวจรับพัสดุก่อนบันทึกจริง"
              >
                <Printer className="w-3.5 h-3.5 text-slate-500" />
                <span>ดูตัวอย่างใบรับ</span>
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={submitting}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-600 hover:bg-slate-50 text-sm font-medium transition-colors cursor-pointer"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  disabled={
                    submitting ||
                    items.some((it) => !it.productId || !it.quantity || Number(it.quantity) <= 0)
                  }
                  className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium transition-all shadow-md shadow-teal-600/20 flex items-center gap-2 disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>{t.receiveSubmitting}</span>
                    </>
                  ) : (
                    <>
                      <PackagePlus className="w-4 h-4" />
                      <span>ยืนยันรับเข้า ({items.length} รายการ)</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>

        {showPrintModal && (
          <PrintSlipModal
            isOpen={showPrintModal}
            onClose={() => {
              setShowPrintModal(false);
            }}
            data={slipData}
          />
        )}
      </div>,
      document.body,
    )
    : null;
};
