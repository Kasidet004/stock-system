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
  CheckCircle2,
  RefreshCw,
  Printer,
} from 'lucide-react';
import { ProductCombobox } from './ProductCombobox';
import { PrintSlipModal, type SlipData } from './PrintSlipModal';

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
  const { t } = useLanguage();
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [selectedWarehouseId, setSelectedWarehouseId] = useState<string>('');
  const [quantity, setQuantity] = useState<string>('');
  const [recipientName, setRecipientName] = useState<string>('');
  const [reason, setReason] = useState<string>('');

  const [productDetail, setProductDetail] = useState<ProductStockDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [meta, setMeta] = useState<InventoryMetadata | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [slipData, setSlipData] = useState<SlipData | null>(null);
  const [showPrintModal, setShowPrintModal] = useState(false);

  // Load metadata for warehouses
  useEffect(() => {
    if (isOpen) {
      api.getInventoryMeta()
        .then((m) => setMeta(m))
        .catch((err) => console.error('Failed to load metadata', err));
    }
  }, [isOpen]);

  // Set initial product when opened
  useEffect(() => {
    if (isOpen) {
      setError(null);
      setSuccessMessage(null);
      setSlipData(null);
      setShowPrintModal(false);
      setQuantity('');
      setRecipientName('');
      setReason('');

      if (preselectedProduct) {
        setSelectedProductId(preselectedProduct.id);
      } else if (products.length > 0) {
        setSelectedProductId((prev) => prev || products[0].id);
      }
    }
  }, [isOpen, preselectedProduct]);

  // Load product stock detail when product changes
  useEffect(() => {
    if (!isOpen || !selectedProductId) {
      setProductDetail(null);
      return;
    }

    setLoadingDetail(true);
    api.getProductStock(selectedProductId)
      .then((detail) => {
        setProductDetail(detail);
        if (detail && detail.warehouses.length > 0) {
          // Default to the first warehouse that has stock, or the first warehouse
          const withStock = detail.warehouses.find((w) => Number(w.quantityAvailable) > 0);
          setSelectedWarehouseId(withStock ? withStock.warehouseId : detail.warehouses[0].warehouseId);
        }
      })
      .catch((err) => console.error('Failed to load product detail', err))
      .finally(() => setLoadingDetail(false));
  }, [isOpen, selectedProductId]);

  if (!isOpen) return null;

  const currentProduct = preselectedProduct || products.find((p) => p.id === selectedProductId);
  const selectedWarehouseStock = productDetail?.warehouses.find(
    (w) => w.warehouseId === selectedWarehouseId,
  );
  const availableInSelectedWarehouse = selectedWarehouseStock
    ? Number(selectedWarehouseStock.quantityAvailable)
    : 0;

  const quantityNum = Number(quantity);
  const isOverQuantity = quantityNum > availableInSelectedWarehouse;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (!selectedProductId) {
      setError('กรุณาเลือกสินค้าที่ต้องการเบิก');
      return;
    }
    if (!selectedWarehouseId) {
      setError('กรุณาเลือกคลังสินค้าที่ต้องการเบิก');
      return;
    }
    if (!quantity || isNaN(quantityNum) || quantityNum <= 0) {
      setError('กรุณาระบุจำนวนที่เบิกเป็นตัวเลขมากกว่า 0');
      return;
    }
    if (isOverQuantity) {
      setError(
        `จำนวนที่ต้องการเบิก (${quantityNum}) เกินจำนวนคงเหลือที่ใช้ได้ในคลังนี้ (${availableInSelectedWarehouse})`,
      );
      return;
    }
    if (!recipientName.trim()) {
      setError('กรุณาระบุชื่อผู้เบิก แผนก หรือช่างผู้รับผิดชอบ');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.issueStock({
        itemId: selectedProductId,
        warehouseId: selectedWarehouseId,
        quantity: quantityNum,
        recipientName: recipientName.trim(),
        reason: reason.trim() || undefined,
      });

      const createdSlip: SlipData = {
        type: 'issue',
        documentNo: `ISS-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`,
        date: new Date().toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' }),
        productName: currentProduct?.partName || res.result.partName,
        partNo: currentProduct?.partNo || undefined,
        categoryName: currentProduct?.categoryName || undefined,
        brandName: currentProduct?.brandName || undefined,
        warehouseName:
          selectedWarehouseStock?.warehouseName ||
          meta?.warehouses.find((w) => w.id === selectedWarehouseId)?.name ||
          'คลังพัสดุ',
        quantity: res.result.issuedQuantity,
        unit: currentProduct?.unitAbbreviation || t.itemsUnit,
        recipientName: recipientName.trim(),
        reason: reason.trim() || undefined,
        performedByName: 'เจ้าหน้าที่คลังพัสดุ',
      };
      setSlipData(createdSlip);
      setShowPrintModal(true);

      setSuccessMessage(
        `เบิกพัสดุสำเร็จ! ${res.result.partName} จำนวน -${res.result.issuedQuantity} หน่วย (คงเหลือรวม: ${res.result.remainingStock})`,
      );
      onSuccess();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการเบิกจ่ายพัสดุ');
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
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-rose-900 via-rose-800 to-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-500/20 border border-rose-400/30 flex items-center justify-center text-rose-300">
              <PackageMinus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base tracking-tight">{t.issueModalHeader}</h3>
              <p className="text-xs text-rose-200/80">{t.issueModalSubtitle}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={submitting}
            className="p-1.5 rounded-lg text-rose-200 hover:text-white hover:bg-white/10 transition-colors"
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
                  <span>พิมพ์ใบเบิกพัสดุ (Print Slip)</span>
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

          {/* Product Selection / Searchable Combobox */}
          <div>
            <ProductCombobox
              label={t.receiveItemLabel}
              required
              value={selectedProductId}
              onChange={(product) => {
                setSelectedProductId(product?.id || '');
              }}
              initialProduct={preselectedProduct || products.find((p) => p.id === selectedProductId)}
              fallbackProducts={products}
              disabled={submitting}
            />
          </div>

          {/* Warehouse Selection & Stock Display */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center justify-between">
              <span>{t.issueSelectWarehouse}</span>
              {loadingDetail && (
                <span className="text-[11px] text-sky-600 flex items-center gap-1 font-normal">
                  <RefreshCw className="w-3 h-3 animate-spin" /> {t.loading}
                </span>
              )}
            </label>
            <select
              value={selectedWarehouseId}
              onChange={(e) => setSelectedWarehouseId(e.target.value)}
              disabled={submitting || loadingDetail}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all bg-white"
            >
              {productDetail && productDetail.warehouses.length > 0 ? (
                productDetail.warehouses.map((w) => (
                  <option key={w.warehouseId} value={w.warehouseId}>
                    {w.warehouseName} ({t.prodAvailable}: {w.quantityAvailable} {currentProduct?.unitAbbreviation || t.itemsUnit})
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

            {/* Warehouse Stock Alert Indicator */}
            {selectedWarehouseStock && (
              <div className="mt-1.5 flex items-center justify-between text-xs px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-slate-600 flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-slate-400" />
                  {t.issueAvailableStock}
                </span>
                <span className={`font-mono font-bold ${availableInSelectedWarehouse <= 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
                  {availableInSelectedWarehouse} {currentProduct?.unitAbbreviation || t.itemsUnit}
                </span>
              </div>
            )}
          </div>

          {/* Quantity to Issue */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.issueQtyLabel}
            </label>
            <div className="relative">
              <input
                type="number"
                step="any"
                min="0.001"
                placeholder="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                disabled={submitting}
                className={`w-full px-3.5 py-2.5 text-sm rounded-xl border focus:outline-none focus:ring-2 transition-all font-mono ${
                  isOverQuantity
                    ? 'border-rose-400 focus:ring-rose-500/20 focus:border-rose-500 bg-rose-50/30'
                    : 'border-slate-300 focus:ring-rose-500/20 focus:border-rose-500'
                }`}
              />
              <div className="absolute right-3 top-2.5 text-xs text-slate-400 pointer-events-none">
                {currentProduct?.unitAbbreviation || t.itemsUnit}
              </div>
            </div>
            {isOverQuantity && (
              <p className="text-[11px] text-rose-600 mt-1 font-medium">
                ⚠️ {t.issueAvailableStock} {availableInSelectedWarehouse}
              </p>
            )}
          </div>

          {/* Recipient Name (Required) */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.issueRecipientLabel}
            </label>
            <input
              type="text"
              placeholder={t.issueRecipientPlaceholder}
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              disabled={submitting}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all"
            />
          </div>

          {/* Reason / Work Order / Reference */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.issueReasonLabel}
            </label>
            <textarea
              rows={2}
              placeholder={t.issueReasonPlaceholder}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              disabled={submitting}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all resize-none"
            />
          </div>

          {/* Submit Actions */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2.5">
            <button
              type="button"
              disabled={!selectedProductId || !quantity || quantityNum <= 0}
              onClick={() => {
                const previewSlip: SlipData = {
                  type: 'issue',
                  documentNo: `ISS-DRAFT-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}`,
                  date: new Date().toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' }),
                  productName: currentProduct?.partName || 'สินค้า',
                  partNo: currentProduct?.partNo || undefined,
                  categoryName: currentProduct?.categoryName || undefined,
                  brandName: currentProduct?.brandName || undefined,
                  warehouseName:
                    selectedWarehouseStock?.warehouseName ||
                    meta?.warehouses.find((w) => w.id === selectedWarehouseId)?.name ||
                    'คลังพัสดุ',
                  quantity: quantityNum || 1,
                  unit: currentProduct?.unitAbbreviation || t.itemsUnit,
                  recipientName: recipientName.trim() || 'ผู้ขอเบิกพัสดุ',
                  reason: reason.trim() || undefined,
                  performedByName: 'เจ้าหน้าที่คลังพัสดุ',
                };
                setSlipData(previewSlip);
                setShowPrintModal(true);
              }}
              className="px-3 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
              title="ดูตัวอย่างใบเบิกพัสดุก่อนพิมพ์จริง"
            >
              <Printer className="w-3.5 h-3.5 text-slate-500" />
              <span>ดูตัวอย่างใบเบิก</span>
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
                disabled={submitting || isOverQuantity || !quantity || quantityNum <= 0}
                className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium transition-all shadow-md shadow-rose-600/20 flex items-center gap-2 disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
              >
                {submitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>{t.issueSubmitting}</span>
                  </>
                ) : (
                  <>
                    <PackageMinus className="w-4 h-4" />
                    <span>{t.issueBtnSubmit}</span>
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
