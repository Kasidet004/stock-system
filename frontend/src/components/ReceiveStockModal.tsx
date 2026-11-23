import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../lib/api';
import type { Product, InventoryMetadata } from '../types';
import {
  X,
  PackagePlus,
  PackageCheck,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Truck,
  FileText,
  Layers,
  Building2,
  Printer,
} from 'lucide-react';
import { ProductCombobox } from './ProductCombobox';
import { PrintSlipModal, type SlipData } from './PrintSlipModal';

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
  const [lotNumber, setLotNumber] = useState<string>('');
  const [supplierName, setSupplierName] = useState<string>('');
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [selectedWarehouseId, setSelectedWarehouseId] = useState<string>('');
  const [quantity, setQuantity] = useState<string>('');
  const [unitCost, setUnitCost] = useState<string>('');
  const [unitSellPrice, setUnitSellPrice] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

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
      setLotNumber('');
      setSupplierName('');
      setQuantity('');
      setNotes('');

      const prod = preselectedProduct || (products.length > 0 ? products[0] : null);
      if (prod) {
        setSelectedProductId(prod.id);
        setUnitCost(prod.unitCost ? String(prod.unitCost) : '');
        setUnitSellPrice(prod.unitSellPrice ? String(prod.unitSellPrice) : '');
      } else {
        setSelectedProductId('');
        setUnitCost('');
        setUnitSellPrice('');
      }
    }
  }, [isOpen, preselectedProduct]);

  const handleProductSelect = (prod: Product | null) => {
    if (prod) {
      setSelectedProductId(prod.id);
      setUnitCost(prod.unitCost ? String(prod.unitCost) : '');
      setUnitSellPrice(prod.unitSellPrice ? String(prod.unitSellPrice) : '');
    } else {
      setSelectedProductId('');
      setUnitCost('');
      setUnitSellPrice('');
    }
  };

  if (!isOpen) return null;

  const currentProduct = preselectedProduct || products.find((p) => p.id === selectedProductId);
  const quantityNum = Number(quantity);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (!selectedProductId) {
      setError('กรุณาเลือกสินค้าที่ต้องการรับเข้า');
      return;
    }
    if (!selectedWarehouseId) {
      setError('กรุณาเลือกคลังสินค้าปลายทาง');
      return;
    }
    if (!quantity || isNaN(quantityNum) || quantityNum <= 0) {
      setError('กรุณาระบุจำนวนที่รับเข้าเป็นตัวเลขมากกว่า 0');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.receiveStock({
        poNumber: poNumber.trim() || undefined,
        lotNumber: lotNumber.trim() || undefined,
        supplierName: supplierName.trim() || undefined,
        itemId: selectedProductId,
        warehouseId: selectedWarehouseId,
        quantity: quantityNum,
        unitCost: unitCost ? Number(unitCost) : undefined,
        unitSellPrice: unitSellPrice ? Number(unitSellPrice) : undefined,
        notes: notes.trim() || undefined,
      });

      const createdSlip: SlipData = {
        type: 'receive',
        documentNo: poNumber.trim()
          ? `RCV-${poNumber.trim()}`
          : `RCV-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`,
        date: new Date().toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' }),
        productName: currentProduct?.partName || res.result.partName,
        partNo: currentProduct?.partNo || undefined,
        categoryName: currentProduct?.categoryName || undefined,
        brandName: currentProduct?.brandName || undefined,
        warehouseName:
          meta?.warehouses.find((w) => w.id === selectedWarehouseId)?.name || 'คลังพัสดุ',
        quantity: res.result.receivedQuantity,
        unit: currentProduct?.unitAbbreviation || t.itemsUnit,
        poNumber: poNumber.trim() || undefined,
        lotNumber: lotNumber.trim() || undefined,
        supplierName: supplierName.trim() || undefined,
        unitCost: unitCost ? Number(unitCost) : undefined,
        unitSellPrice: unitSellPrice ? Number(unitSellPrice) : undefined,
        notes: notes.trim() || undefined,
        performedByName: 'เจ้าหน้าที่ตรวจรับพัสดุ',
      };
      setSlipData(createdSlip);
      setShowPrintModal(true);

      setSuccessMessage(
        `รับพัสดุเข้าคลังสำเร็จ! ${res.result.partName} จำนวน +${res.result.receivedQuantity} หน่วย (ยอดคงเหลือรวมใหม่: ${res.result.newStock})`,
      );
      onSuccess();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการรับสินค้าเข้าคลัง');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return typeof document !== 'undefined'
    ? createPortal(
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
        >
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-emerald-900 via-teal-800 to-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300">
              <PackagePlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base tracking-tight">{t.receiveModalHeader}</h3>
              <p className="text-xs text-emerald-200/80">{t.receiveModalSubtitle}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={submitting}
            className="p-1.5 rounded-lg text-emerald-200 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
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
                <div className="font-semibold">{successMessage}</div>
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

          {/* Section 1: ข้อมูลการสั่งซื้อและคู่ค้า (PO / Lot / Supplier) ตามคำแนะนำของพี่เลี้ยง */}
          <div className="bg-slate-50/90 border border-slate-200 rounded-2xl p-4 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 border-b border-slate-200/80 pb-2">
              <FileText className="w-3.5 h-3.5 text-emerald-600" />
              <span>{t.receiveSectionProcurement}</span>
            </div>

            {/* 1. เลขที่ใบสั่งซื้อ (PO No.) & 2. เลขที่ล็อต (Lot No.) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5 text-slate-400" />
                  <span>{t.receivePoLabel}</span>
                </label>
                <input
                  type="text"
                  placeholder={t.receivePoPlaceholder}
                  value={poNumber}
                  onChange={(e) => setPoNumber(e.target.value)}
                  disabled={submitting}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-mono placeholder:font-sans placeholder-slate-400 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5 text-slate-400" />
                  <span>{t.receiveLotLabel}</span>
                </label>
                <input
                  type="text"
                  placeholder={t.receiveLotPlaceholder}
                  value={lotNumber}
                  onChange={(e) => setLotNumber(e.target.value)}
                  disabled={submitting}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-mono placeholder:font-sans placeholder-slate-400 bg-white"
                />
              </div>
            </div>

            {/* 3. ซัพพลายเออร์ / บริษัทคู่ค้า (Supplier / Vendor) */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-slate-400" />
                <span>{t.receiveSupplierLabel}</span>
              </label>
              <input
                type="text"
                placeholder={t.receiveSupplierPlaceholder}
                value={supplierName}
                onChange={(e) => setSupplierName(e.target.value)}
                disabled={submitting}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all placeholder-slate-400 bg-white"
              />
            </div>
          </div>

          {/* Section 2: รายการพัสดุและคลังจัดเก็บ (Product & Destination) */}
          <div className="bg-slate-50/90 border border-slate-200 rounded-2xl p-4 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 border-b border-slate-200/80 pb-2">
              <PackageCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>{t.receiveSectionItem}</span>
            </div>

            {/* 4. สินค้าและรายละเอียดสินค้า (Product Selection / Combobox) */}
            <div>
              <ProductCombobox
                label={t.receiveItemLabel}
                required
                value={selectedProductId}
                onChange={handleProductSelect}
                initialProduct={preselectedProduct || products.find((p) => p.id === selectedProductId)}
                fallbackProducts={products}
                disabled={submitting}
              />
            </div>

            {/* Destination Warehouse */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-slate-400" />
                <span>{t.receiveWarehouseLabel}</span> <span className="text-rose-500">*</span>
              </label>
              <select
                value={selectedWarehouseId}
                onChange={(e) => setSelectedWarehouseId(e.target.value)}
                disabled={submitting || loadingMeta}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all bg-white"
              >
                {meta?.warehouses.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({w.code})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Section 3: ปริมาณและราคา (Quantity & Pricing) */}
          <div className="bg-slate-50/90 border border-slate-200 rounded-2xl p-4 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 border-b border-slate-200/80 pb-2">
              <span>{t.receiveSectionPricing}</span>
            </div>

            {/* Quantity */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.receiveQtyLabel} <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  step="any"
                  min="0.001"
                  placeholder="10"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  disabled={submitting}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-mono bg-white"
                />
                <div className="absolute right-3 top-2.5 text-xs text-slate-400 pointer-events-none">
                  {currentProduct?.unitAbbreviation || t.itemsUnit}
                </div>
              </div>
            </div>

            {/* Unit Cost & Unit Sell Price in 2 columns */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.receiveCostLabel}
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="any"
                    min="0"
                    placeholder={currentProduct?.unitCost ? `เดิม: ฿${currentProduct.unitCost}` : t.receiveCostPlaceholder}
                    value={unitCost}
                    onChange={(e) => setUnitCost(e.target.value)}
                    disabled={submitting}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-mono bg-white"
                  />
                  <div className="absolute right-3 top-2 text-xs text-slate-400 pointer-events-none">
                    ฿
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.receivePriceLabel}
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="any"
                    min="0"
                    placeholder={currentProduct?.unitSellPrice ? `เดิม: ฿${currentProduct.unitSellPrice}` : t.receivePricePlaceholder}
                    value={unitSellPrice}
                    onChange={(e) => setUnitSellPrice(e.target.value)}
                    disabled={submitting}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-mono bg-white"
                  />
                  <div className="absolute right-3 top-2 text-xs text-slate-400 pointer-events-none">
                    ฿
                  </div>
                </div>
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.receiveNotesLabel}
              </label>
              <textarea
                rows={2}
                placeholder={t.receiveNotesPlaceholder}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                disabled={submitting}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all resize-none bg-white placeholder-slate-400"
              />
            </div>
          </div>

          {/* Submit Actions */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2.5">
            <button
              type="button"
              disabled={!selectedProductId || !quantity || quantityNum <= 0}
              onClick={() => {
                const previewSlip: SlipData = {
                  type: 'receive',
                  documentNo: poNumber.trim() ? `RCV-${poNumber.trim()}` : `RCV-DRAFT-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}`,
                  date: new Date().toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' }),
                  productName: currentProduct?.partName || 'สินค้า',
                  partNo: currentProduct?.partNo || undefined,
                  categoryName: currentProduct?.categoryName || undefined,
                  brandName: currentProduct?.brandName || undefined,
                  warehouseName:
                    meta?.warehouses.find((w) => w.id === selectedWarehouseId)?.name || 'คลังพัสดุ',
                  quantity: quantityNum || 1,
                  unit: currentProduct?.unitAbbreviation || t.itemsUnit,
                  poNumber: poNumber.trim() || undefined,
                  lotNumber: lotNumber.trim() || undefined,
                  supplierName: supplierName.trim() || undefined,
                  unitCost: unitCost ? Number(unitCost) : undefined,
                  unitSellPrice: unitSellPrice ? Number(unitSellPrice) : undefined,
                  notes: notes.trim() || undefined,
                  performedByName: 'เจ้าหน้าที่ตรวจรับพัสดุ',
                };
                setSlipData(previewSlip);
                setShowPrintModal(true);
              }}
              className="px-3 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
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
                disabled={submitting || !quantity || quantityNum <= 0}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium transition-all shadow-md shadow-emerald-600/20 flex items-center gap-2 disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
              >
                {submitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>{t.receiveSubmitting}</span>
                  </>
                ) : (
                  <>
                    <PackagePlus className="w-4 h-4" />
                    <span>{t.receiveBtnSubmit}</span>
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
            onClose();
          }}
          data={slipData}
        />
      )}
    </div>,
    document.body,
  ) : null;
};
