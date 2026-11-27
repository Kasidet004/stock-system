import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../lib/api';
import type { InventoryMetadata } from '../types';
import {
  X,
  PackagePlus,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Info,
} from 'lucide-react';

export interface CreatedProductItem {
  id: string;
  partName: string;
  partNo: string;
  unitCost?: number;
  unitSellPrice?: number;
  unitAbbreviation?: string;
}

export interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (product: CreatedProductItem) => void;
  initialPartName?: string;
}

export const AddProductModal: React.FC<AddProductModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  initialPartName = '',
}) => {
  const { t } = useLanguage();

  const [meta, setMeta] = useState<InventoryMetadata | null>(null);
  const [loadingMeta, setLoadingMeta] = useState(false);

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
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Load metadata when modal opens
  useEffect(() => {
    if (isOpen) {
      setError(null);
      setSuccessMessage(null);
      setLoadingMeta(true);

      api.getInventoryMeta()
        .then((m) => {
          setMeta(m);
          setFormData((prev) => ({
            ...prev,
            partName: initialPartName || prev.partName,
            categoryId: prev.categoryId || m.categories[0]?.id || '',
            unitId: prev.unitId || m.units[0]?.id || '',
            brandId: prev.brandId || m.brands[0]?.id || '',
          }));
        })
        .catch((err) => {
          console.error('Failed to load inventory metadata', err);
          setError(err instanceof Error ? err.message : 'ไม่สามารถโหลดตัวเลือกหมวดหมู่ได้');
        })
        .finally(() => setLoadingMeta(false));
    }
  }, [isOpen, initialPartName]);

  // Handle Item Type change with Smart Default for Return Policy
  const handleItemTypeChange = (newItemType: string) => {
    const smartReturnPolicy: 'none' | 'partial' | 'full' =
      newItemType === 'tool' ? 'full' : 'none';
    setFormData((prev) => ({
      ...prev,
      itemType: newItemType,
      returnPolicy: smartReturnPolicy,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (!formData.partNo.trim()) {
      setError(t.prodAddErrPartNo);
      return;
    }
    if (!formData.partName.trim()) {
      setError(t.prodAddErrPartName);
      return;
    }
    if (!formData.categoryId) {
      setError(t.prodAddErrCategory);
      return;
    }
    if (!formData.unitId) {
      setError(t.prodAddErrUnit);
      return;
    }

    try {
      setSubmitting(true);
      const res = await api.createProduct({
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
        initialStock: 0,
        warehouseId: null,
      });

      const selectedUnit = meta?.units.find((u) => u.id === formData.unitId);
      const createdItem: CreatedProductItem = {
        id: res.product.id,
        partName: res.product.partName,
        partNo: res.product.partNo,
        unitCost: Number(formData.unitCost) || 0,
        unitSellPrice: Number(formData.unitSellPrice) || 0,
        unitAbbreviation: selectedUnit?.abbreviation,
      };

      setSuccessMessage(t.prodAddSuccessMsg);
      setTimeout(() => {
        onSuccess(createdItem);
        onClose();
      }, 500);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t.prodAddErrFallback);
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white border border-slate-200/90 rounded-2xl shadow-2xl overflow-hidden my-6 flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-slate-50 via-sky-50/40 to-slate-50 border-b border-slate-200/80 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-600 flex items-center justify-center shadow-sm">
              <PackagePlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800 leading-tight">
                {t.prodAddModalTitle}
              </h3>
              <p className="text-xs text-slate-500">
                ลงทะเบียนข้อมูลสินค้าหลักเข้าสู่ระบบ (ยอดสต็อกตั้งต้น = 0)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={submitting}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="p-6 space-y-4 overflow-y-auto flex-1">
            {/* Feedback Alerts */}
            {error && (
              <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2.5 text-sm text-rose-700 animate-fade-in">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                <span className="flex-1">{error}</span>
              </div>
            )}
            {successMessage && (
              <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2.5 text-sm text-emerald-700 animate-fade-in">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
                <span className="flex-1">{successMessage}</span>
              </div>
            )}

            {loadingMeta ? (
              <div className="py-12 flex flex-col items-center justify-center text-slate-400">
                <RefreshCw className="w-7 h-7 animate-spin text-sky-500 mb-2" />
                <p className="text-xs font-medium">{t.loading}</p>
              </div>
            ) : (
              <>
                {/* Part No. & Barcode */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="flex items-center gap-1.5 h-5 mb-1.5 text-xs font-semibold text-slate-700">
                      <span>{t.prodAddPartNo}</span> <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.partNo}
                      onChange={(e) => setFormData({ ...formData, partNo: e.target.value })}
                      placeholder={t.prodAddPartNoPlaceholder}
                      className="w-full h-10 px-3.5 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl text-sm text-slate-800 font-mono focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all"
                    />
                  </div>

                  <div>
                    <label className="flex items-center gap-1.5 h-5 mb-1.5 text-xs font-semibold text-slate-700">
                      <span>{t.prodAddBarcode}</span>
                    </label>
                    <input
                      type="text"
                      value={formData.barcode}
                      onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                      placeholder={t.prodAddBarcodePlaceholder}
                      className="w-full h-10 px-3.5 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all font-mono"
                    />
                  </div>
                </div>

                {/* Part Name */}
                <div>
                  <label className="flex items-center gap-1.5 h-5 mb-1.5 text-xs font-semibold text-slate-700">
                    <span>{t.prodAddPartName}</span> <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.partName}
                    onChange={(e) => setFormData({ ...formData, partName: e.target.value })}
                    placeholder={t.prodAddPartNamePlaceholder}
                    className="w-full h-10 px-3.5 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all"
                  />
                </div>

                {/* Item Type & Return Policy Configuration */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-3.5 bg-slate-50/80 rounded-xl border border-slate-200/80">
                  <div>
                    <label className="flex items-center justify-between h-5 mb-1.5 text-xs font-semibold text-slate-700">
                      <span>{t.prodAddItemTypeLabel}</span>
                    </label>
                    <select
                      value={formData.itemType}
                      onChange={(e) => handleItemTypeChange(e.target.value)}
                      className="w-full h-10 px-3 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all font-medium"
                    >
                      <option value="part">{t.prodItemTypePart}</option>
                      <option value="tool">{t.prodItemTypeTool}</option>
                      <option value="product">{t.prodItemTypeProduct}</option>
                    </select>
                  </div>

                  <div>
                    <label className="flex items-center justify-between h-5 mb-1.5 text-xs font-semibold text-slate-700">
                      <span>{t.prodAddReturnPolicyLabel}</span>
                      <span className="text-[10px] text-slate-400 font-normal">{t.prodAddReturnPolicyHint}</span>
                    </label>
                    <select
                      value={formData.returnPolicy}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          returnPolicy: e.target.value as 'none' | 'partial' | 'full',
                        })
                      }
                      className="w-full h-10 px-3 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all font-medium"
                    >
                      <option value="none">{t.prodReturnPolicyOptNone}</option>
                      <option value="partial">{t.prodReturnPolicyOptPartial}</option>
                      <option value="full">{t.prodReturnPolicyOptFull}</option>
                    </select>
                  </div>
                </div>

                {/* Category, Unit, Brand */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="flex items-center gap-1.5 h-5 mb-1.5 text-xs font-semibold text-slate-700">
                      <span>{t.prodAddCategory}</span> <span className="text-rose-500">*</span>
                    </label>
                    <select
                      required
                      value={formData.categoryId}
                      onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                      className="w-full h-10 px-3 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all"
                    >
                      {meta?.categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="flex items-center gap-1.5 h-5 mb-1.5 text-xs font-semibold text-slate-700">
                      <span>{t.prodAddUnit}</span> <span className="text-rose-500">*</span>
                    </label>
                    <select
                      required
                      value={formData.unitId}
                      onChange={(e) => setFormData({ ...formData, unitId: e.target.value })}
                      className="w-full h-10 px-3 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all"
                    >
                      {meta?.units.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name} ({u.abbreviation})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="flex items-center gap-1.5 h-5 mb-1.5 text-xs font-semibold text-slate-700">
                      <span>{t.prodAddBrand}</span>
                    </label>
                    <select
                      value={formData.brandId}
                      onChange={(e) => setFormData({ ...formData, brandId: e.target.value })}
                      className="w-full h-10 px-3 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all"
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

                {/* Prices & Reorder Point */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="flex items-center h-5 mb-1.5 text-xs font-semibold text-slate-700">
                      {t.prodAddCost}
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.unitCost}
                      onChange={(e) => setFormData({ ...formData, unitCost: e.target.value })}
                      className="w-full h-10 px-3.5 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl text-sm text-slate-800 font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all"
                    />
                  </div>
                  <div>
                    <label className="flex items-center h-5 mb-1.5 text-xs font-semibold text-slate-700">
                      {t.prodAddPrice}
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.unitSellPrice}
                      onChange={(e) => setFormData({ ...formData, unitSellPrice: e.target.value })}
                      className="w-full h-10 px-3.5 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl text-sm text-slate-800 font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all"
                    />
                  </div>
                  <div>
                    <label className="flex items-center h-5 mb-1.5 text-xs font-semibold text-slate-700">
                      {t.prodAddReorder}
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={formData.reorderPoint}
                      onChange={(e) => setFormData({ ...formData, reorderPoint: e.target.value })}
                      placeholder="10"
                      className="w-full h-10 px-3.5 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl text-sm text-slate-800 font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all"
                    />
                  </div>
                </div>

                {/* Informative Guidance Banner (No initial stock) */}
                <div className="p-3.5 bg-sky-50/60 border border-sky-200/70 rounded-xl flex items-start gap-2.5 text-xs text-sky-800">
                  <Info className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    การบันทึกนี้เป็นการขึ้นทะเบียนสินค้าในระบบ (ยอดคงเหลือเริ่มต้น = 0 ชิ้น) 
                    เมื่อมีของจริงมาส่ง ให้บันทึกรับเข้าที่เมนู <strong>"รับพัสดุเข้าคลัง"</strong> พร้อมระบุเลขที่ใบสั่งซื้อ (PO) และหมายเลขล็อต (Lot) เพื่อความถูกต้องทางบัญชี
                  </p>
                </div>
              </>
            )}
          </div>

          {/* Modal Footer */}
          <div className="px-6 py-3.5 bg-slate-50/80 border-t border-slate-200/80 flex items-center justify-end gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2 text-sm font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-200/70 rounded-xl transition-all cursor-pointer"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={submitting || loadingMeta}
              className="px-5 py-2 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-500 active:bg-sky-700 rounded-xl shadow-sm hover:shadow transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {submitting && <RefreshCw className="w-4 h-4 animate-spin" />}
              <span>{t.prodAddBtnSave}</span>
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};
