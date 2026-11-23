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
  Plus,
  Trash2,
  User,
  FileText,
  Hash,
} from 'lucide-react';
import { ProductCombobox } from './ProductCombobox';
import { PrintSlipModal, type SlipData, type SlipItem } from './PrintSlipModal';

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
  const { t } = useLanguage();
  const [recipientName, setRecipientName] = useState<string>('');
  const [reason, setReason] = useState<string>('');
  const [defaultWarehouseId, setDefaultWarehouseId] = useState<string>('');

  const [items, setItems] = useState<IssueItemRow[]>([]);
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
        .then((m) => {
          setMeta(m);
          if (m.warehouses.length > 0 && !defaultWarehouseId) {
            setDefaultWarehouseId(m.warehouses[0].id);
          }
        })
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
      setRecipientName('');
      setReason('');

      const prod = preselectedProduct || (products.length > 0 ? products[0] : null);
      const initialRow: IssueItemRow = {
        rowId: Math.random().toString(36).slice(2, 9),
        productId: prod?.id || '',
        product: prod || null,
        productDetail: null,
        warehouseId: defaultWarehouseId || (meta?.warehouses[0]?.id || ''),
        quantity: '1',
        loadingStock: false,
      };

      setItems([initialRow]);

      // If there's an initial product, fetch its stock detail
      if (prod?.id) {
        api.getProductStock(prod.id)
          .then((detail) => {
            setItems((prev) =>
              prev.map((row) => {
                if (row.productId === prod.id) {
                  let whId = row.warehouseId;
                  if (detail && detail.warehouses.length > 0) {
                    const withStock = detail.warehouses.find((w) => Number(w.quantityAvailable) > 0);
                    if (withStock) whId = withStock.warehouseId;
                  }
                  return { ...row, productDetail: detail, warehouseId: whId };
                }
                return row;
              }),
            );
          })
          .catch((err) => console.error('Failed to load stock detail for item', err));
      }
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
    if (!prod) {
      setItems((prev) =>
        prev.map((item, i) => (i === index ? { ...item, productId: '', product: null, productDetail: null } : item)),
      );
      return;
    }

    setItems((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, productId: prod.id, product: prod, loadingStock: true } : item,
      ),
    );

    api.getProductStock(prod.id)
      .then((detail) => {
        setItems((prev) =>
          prev.map((item, i) => {
            if (i === index) {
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
          prev.map((item, i) => (i === index ? { ...item, loadingStock: false } : item)),
        );
      });
  };

  const handleUpdateItem = (index: number, patch: Partial<IssueItemRow>) => {
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };

  // Check if any item has quantity > available stock
  const hasInvalidStock = items.some((it) => {
    const qty = Number(it.quantity);
    if (isNaN(qty) || qty <= 0) return true;
    const whStock = it.productDetail?.warehouses.find((w) => w.warehouseId === it.warehouseId);
    const available = whStock ? Number(whStock.quantityAvailable) : 0;
    return qty > available;
  });

  const totalPieces = items.reduce((acc, it) => acc + (Number(it.quantity) || 0), 0);

  const buildSlipData = (isDraft = false): SlipData => {
    const slipItems: SlipItem[] = items.map((it) => {
      const prod = it.product || products.find((p) => p.id === it.productId);
      const whObj = meta?.warehouses.find((w) => w.id === it.warehouseId);
      return {
        id: it.rowId,
        productName: prod?.partName || 'สินค้า',
        partNo: prod?.partNo || undefined,
        categoryName: prod?.categoryName || undefined,
        brandName: prod?.brandName || undefined,
        warehouseName: whObj?.name || 'คลังพัสดุ',
        quantity: Number(it.quantity) || 1,
        unit: prod?.unitAbbreviation || t.itemsUnit,
      };
    });

    const docNo = `${isDraft ? 'ISS-DRAFT' : 'ISS'}-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;

    return {
      type: 'issue',
      documentNo: docNo,
      date: new Date().toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' }),
      warehouseName: meta?.warehouses.find((w) => w.id === defaultWarehouseId)?.name || 'คลังพัสดุ',
      recipientName: recipientName.trim(),
      reason: reason.trim() || undefined,
      performedByName: 'เจ้าหน้าที่คลังพัสดุ',
      items: slipItems,
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (!recipientName.trim()) {
      setError('กรุณาระบุชื่อผู้ขอเบิก แผนก หรือช่างผู้รับผิดชอบ');
      return;
    }

    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (!it.productId) {
        setError(`กรุณาเลือกสินค้าในรายการที่ ${i + 1}`);
        return;
      }
      if (!it.warehouseId) {
        setError(`รายการที่ ${i + 1}: กรุณาเลือกคลังสินค้าที่ต้องการเบิก`);
        return;
      }
      const qtyNum = Number(it.quantity);
      if (isNaN(qtyNum) || qtyNum <= 0) {
        setError(`รายการที่ ${i + 1}: กรุณาระบุจำนวนที่เบิกเป็นตัวเลขมากกว่า 0`);
        return;
      }
      const whStock = it.productDetail?.warehouses.find((w) => w.warehouseId === it.warehouseId);
      const available = whStock ? Number(whStock.quantityAvailable) : 0;
      if (qtyNum > available) {
        setError(
          `รายการที่ ${i + 1} (${it.product?.partName}): จำนวนที่ต้องการเบิก (${qtyNum}) เกินจำนวนคงเหลือที่ใช้ได้ในคลังนี้ (${available})`,
        );
        return;
      }
    }

    setSubmitting(true);
    try {
      const payload = {
        recipientName: recipientName.trim(),
        warehouseId: defaultWarehouseId || undefined,
        reason: reason.trim() || undefined,
        items: items.map((it) => ({
          itemId: it.productId,
          warehouseId: it.warehouseId,
          quantity: Number(it.quantity),
          reason: reason.trim() || undefined,
        })),
      };

      const res = await api.issueStockBatch(payload);

      const createdSlip = buildSlipData(false);
      setSlipData(createdSlip);
      setShowPrintModal(true);

      setSuccessMessage(
        `เบิกพัสดุสำเร็จทั้งหมด ${res.result.totalItems} รายการ! (ตัดยอดรวม ${totalPieces} ชิ้น)`,
      );
      onSuccess();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการเบิกจ่ายพัสดุ');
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
          <div className="px-6 py-4 bg-gradient-to-r from-rose-900 via-rose-800 to-slate-900 text-white flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-rose-500/20 border border-rose-400/30 flex items-center justify-center text-rose-300">
                <PackageMinus className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base tracking-tight">เบิกจ่ายพัสดุ (Goods Issue)</h3>
                <p className="text-xs text-rose-200/80">
                  รองรับการเบิกสินค้าครั้งละหลายรายการ (Batch Issue) พร้อมออกใบเบิกพัสดุ
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="p-1.5 rounded-lg text-rose-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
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

            {/* Document Header Card */}
            <div className="p-4 bg-slate-50/80 border border-slate-200 rounded-2xl space-y-3.5">
              <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5 border-b border-slate-200/80 pb-2">
                <User className="w-4 h-4 text-rose-600" />
                <span>ข้อมูลผู้ขอเบิกและวัตถุประสงค์ (Issue Header)</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {/* Recipient Name */}
                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-slate-600 mb-1 flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>ชื่อผู้ขอเบิก / แผนก / ช่างผู้รับผิดชอบ</span>
                    <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="เช่น ช่างสมชาย (แผนกเครื่องกลเรือ)"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    disabled={submitting}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all bg-white font-medium"
                  />
                </div>

                {/* Default Warehouse */}
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1 flex items-center gap-1">
                    <Building2 className="w-3.5 h-3.5 text-slate-400" />
                    <span>คลังสินค้าหลัก</span>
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
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all bg-white"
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

              {/* Reason / Work Order */}
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1 flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5 text-slate-400" />
                  <span>เหตุผลการเบิก / เลขที่ใบสั่งงาน (Reason / Work Order)</span>
                </label>
                <input
                  type="text"
                  placeholder="เช่น ซ่อมบำรุงเรือตรวจการณ์ประจำเดือน หรือ Work Order #WO-092"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  disabled={submitting}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all bg-white placeholder-slate-400"
                />
              </div>
            </div>

            {/* Line Items Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-800">
                    รายการพัสดุที่ต้องการเบิก ({items.length} รายการ)
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 font-semibold">
                    รวม {totalPieces} หน่วย
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleAddItem}
                  disabled={submitting}
                  className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ เพิ่มรายการพัสดุ</span>
                </button>
              </div>

              {/* Items Card List */}
              <div className="space-y-3">
                {items.map((item, idx) => {
                  const selectedWhStock = item.productDetail?.warehouses.find(
                    (w) => w.warehouseId === item.warehouseId,
                  );
                  const availableInWh = selectedWhStock
                    ? Number(selectedWhStock.quantityAvailable)
                    : 0;
                  const itemQtyNum = Number(item.quantity);
                  const isItemOver = itemQtyNum > availableInWh;

                  return (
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
                            {item.product?.partName || 'เลือกสินค้าที่ต้องการเบิก'}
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
                          onChange={(prod) => handleSelectProduct(idx, prod)}
                          initialProduct={item.product}
                          fallbackProducts={products}
                          disabled={submitting}
                        />
                      </div>

                      {/* Warehouse, Available Stock & Quantity */}
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                        {/* Warehouse Select */}
                        <div className="sm:col-span-6">
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1 flex items-center justify-between">
                            <span>คลังสินค้าที่เบิกออก</span>
                            {item.loadingStock && (
                              <span className="text-[10px] text-sky-600 flex items-center gap-1">
                                <RefreshCw className="w-2.5 h-2.5 animate-spin" /> เช็กสต็อก...
                              </span>
                            )}
                          </label>
                          <select
                            value={item.warehouseId}
                            onChange={(e) => handleUpdateItem(idx, { warehouseId: e.target.value })}
                            disabled={submitting}
                            className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 bg-white"
                          >
                            {item.productDetail && item.productDetail.warehouses.length > 0 ? (
                              item.productDetail.warehouses.map((w) => (
                                <option key={w.warehouseId} value={w.warehouseId}>
                                  {w.warehouseName} (ใช้ได้: {w.quantityAvailable})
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
                          <div className="p-2 bg-slate-50 border border-slate-200 rounded-xl text-center">
                            <span className="text-[10px] text-slate-500 block">คงเหลือในคลังนี้:</span>
                            <span
                              className={`font-mono text-xs font-bold ${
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
                            จำนวนที่เบิก *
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
                              className={`w-full px-2.5 py-1.5 text-xs rounded-xl border focus:outline-none focus:ring-2 font-mono ${
                                isItemOver
                                  ? 'border-rose-400 focus:ring-rose-500/20 focus:border-rose-500 bg-rose-50/40 text-rose-800'
                                  : 'border-slate-300 focus:ring-rose-500/20 focus:border-rose-500 text-slate-800'
                              }`}
                            />
                            <div className="absolute right-2.5 top-1.5 text-[10px] text-slate-400 pointer-events-none">
                              {item.product?.unitAbbreviation || t.itemsUnit}
                            </div>
                          </div>
                        </div>
                      </div>

                      {isItemOver && (
                        <p className="text-[11px] text-rose-600 font-medium pt-1">
                          ⚠️ จำนวนที่เบิก ({itemQtyNum}) เกินสต็อกที่มีอยู่ในคลังนี้ ({availableInWh})
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Summary Bar */}
            <div className="p-3 bg-rose-50/60 border border-rose-200/80 rounded-2xl flex items-center justify-between text-xs">
              <div className="flex items-center gap-4 text-rose-900">
                <span className="flex items-center gap-1 font-medium">
                  <Hash className="w-3.5 h-3.5 text-rose-600" />
                  จำนวนรายการ: <b>{items.length} รายการ</b>
                </span>
                <span className="flex items-center gap-1 font-medium">
                  <PackageMinus className="w-3.5 h-3.5 text-rose-600" />
                  ยอดตัดพัสดุรวม: <b>{totalPieces} หน่วย</b>
                </span>
              </div>
              {hasInvalidStock && (
                <span className="text-rose-600 font-semibold text-[11px]">
                  ⚠️ มีบางรายการที่ระบุจำนวนเกินสต็อกคงเหลือ
                </span>
              )}
            </div>

            {/* Submit Actions */}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2.5">
              <button
                type="button"
                disabled={
                  hasInvalidStock ||
                  items.some((it) => !it.productId || !it.quantity || Number(it.quantity) <= 0)
                }
                onClick={() => {
                  const previewSlip = buildSlipData(true);
                  setSlipData(previewSlip);
                  setShowPrintModal(true);
                }}
                className="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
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
                  disabled={
                    submitting ||
                    hasInvalidStock ||
                    items.some((it) => !it.productId || !it.quantity || Number(it.quantity) <= 0)
                  }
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
                      <span>ยืนยันการเบิกพัสดุ ({items.length} รายการ)</span>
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
