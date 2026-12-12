import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../lib/api';
import { ImageUploadField } from './ImageUploadField';
import { UnsavedChangesDialog } from './UnsavedChangesDialog';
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
  const { t, language } = useLanguage();
  const isEn = language === 'en';

  const [meta, setMeta] = useState<InventoryMetadata | null>(null);
  const [loadingMeta, setLoadingMeta] = useState(false);

  const [formData, setFormData] = useState({
    partName: '',
    partNo: '',
    itemType: 'part',
    returnPolicy: 'none' as 'none' | 'partial' | 'full' | 'container_only',
    companyId: '',
    categoryId: '',
    unitId: '',
    brandId: '',
    unitCost: '',
    unitSellPrice: '',
    reorderPoint: '',
    imagePath: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen && closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
    };
  }, [isOpen]);

  // Reset form and load metadata when modal opens
  useEffect(() => {
    if (isOpen) {
      setShowDiscardConfirm(false);
      setError(null);
      setSuccessMessage(null);
      setLoadingMeta(true);
      setFormData({
        partName: initialPartName || '',
        partNo: '',
        itemType: 'part',
        returnPolicy: 'none',
        companyId: meta?.companies?.find((c) => c.code === 'M' || c.code === 'CM')?.id || meta?.companies?.[0]?.id || '',
        categoryId: meta?.categories[0]?.id || '',
        unitId: meta?.units[0]?.id || '',
        brandId: meta?.brands[0]?.id || '',
        unitCost: '',
        unitSellPrice: '',
        reorderPoint: '',
        imagePath: '',
      });

      api.getInventoryMeta()
        .then((m) => {
          setMeta(m);
          setFormData((prev) => ({
            ...prev,
            partName: initialPartName || prev.partName,
            companyId: prev.companyId || m.companies?.find((c) => c.code === 'M' || c.code === 'CM')?.id || m.companies?.[0]?.id || '',
            categoryId: prev.categoryId || m.categories[0]?.id || '',
            unitId: prev.unitId || m.units[0]?.id || '',
            brandId: prev.brandId || m.brands[0]?.id || '',
          }));
        })
        .catch((err) => {
          console.error('Failed to load inventory metadata', err);
          setError(err instanceof Error ? err.message : t.prodErrLoadMeta);
        })
        .finally(() => setLoadingMeta(false));
    }
  }, [isOpen, initialPartName]);

  const isDirty =
    !successMessage &&
    ((formData.partName.trim().length > 0 && formData.partName !== (initialPartName || '')) ||
      formData.partNo.trim().length > 0 ||
      formData.unitCost.trim().length > 0 ||
      formData.unitSellPrice.trim().length > 0 ||
      formData.reorderPoint.trim().length > 0 ||
      Boolean(formData.imagePath));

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
    if (submitting || successMessage) return;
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
    if (!formData.companyId) {
      setError(isEn ? 'Please select a company.' : 'กรุณาเลือกสังกัดบริษัท');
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
    if (!formData.brandId) {
      setError(isEn ? 'Please select a brand.' : 'กรุณาเลือกแบรนด์สินค้า');
      return;
    }
    const costNum = formData.unitCost !== '' ? Number(formData.unitCost) : 0;
    if (isNaN(costNum) || costNum < 0) {
      setError(isEn ? 'Unit cost cannot be negative.' : 'ราคาต้นทุนต่อหน่วยต้องไม่ติดลบ');
      return;
    }
    const sellNum = formData.unitSellPrice !== '' ? Number(formData.unitSellPrice) : 0;
    if (isNaN(sellNum) || sellNum < 0) {
      setError(isEn ? 'Unit sell price cannot be negative.' : 'ราคาขายต่อหน่วยต้องไม่ติดลบ');
      return;
    }
    if (formData.reorderPoint !== '') {
      const rpNum = Number(formData.reorderPoint);
      if (isNaN(rpNum) || rpNum < 0) {
        setError(isEn ? 'Reorder point cannot be negative.' : 'จุดสั่งซื้อต้องไม่ติดลบ');
        return;
      }
    }

    try {
      setSubmitting(true);
      const res = await api.createProduct({
        partName: formData.partName.trim(),
        partNo: formData.partNo.trim(),
        barcode: null,
        itemType: formData.itemType,
        returnPolicy: formData.returnPolicy,
        companyId: formData.companyId || undefined,
        categoryId: formData.categoryId,
        unitId: formData.unitId,
        brandId: formData.brandId || null,
        unitCost: Number(formData.unitCost) || 0,
        unitSellPrice: Number(formData.unitSellPrice) || 0,
        reorderPoint: formData.reorderPoint !== '' ? Number(formData.reorderPoint) : null,
        imagePath: formData.imagePath || null,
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
      closeTimerRef.current = window.setTimeout(() => {
        closeTimerRef.current = null;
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
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) requestClose();
      }}
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px] animate-fadeIn overflow-y-auto"
    >
      <div className="relative w-full max-w-2xl bg-white border border-slate-200/90 ring-1 ring-slate-900/5 rounded-2xl shadow-2xl overflow-hidden my-6 flex flex-col max-h-[92vh] animate-scale-up">
        <div className="h-0.5 w-full bg-sky-600 shrink-0" />
        {/* Modal Header */}
        <div className="px-6 py-4 bg-white border-b border-slate-200/80 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-200/70 text-sky-600 flex items-center justify-center shrink-0">
              <PackagePlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 leading-tight">
                {t.prodAddModalTitle}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {t.prodAddCatalogSubtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={requestClose}
            disabled={submitting}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="p-6 space-y-4 overflow-y-auto flex-1">
            {/* Feedback Alerts */}
            {error && (
              <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2.5 text-sm text-rose-700 animate-shake">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                <span className="flex-1">{error}</span>
              </div>
            )}
            {successMessage && (
              <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2.5 text-sm text-emerald-700 animate-fadeIn">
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
                {/* Part No. */}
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
                          returnPolicy: e.target.value as 'none' | 'partial' | 'full' | 'container_only',
                        })
                      }
                      className="w-full h-10 px-3 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all font-medium"
                    >
                      <option value="none">{t.prodReturnPolicyOptNone}</option>
                      <option value="partial">{t.prodReturnPolicyOptPartial}</option>
                      <option value="full">{t.prodReturnPolicyOptFull}</option>
                      <option value="container_only">{t.prodReturnPolicyOptContainerOnly}</option>
                    </select>
                  </div>
                </div>

                {/* Company Selection */}
                <div>
                  <label className="flex items-center gap-1.5 h-5 mb-1.5 text-xs font-semibold text-slate-700">
                    <span>{isEn ? 'Company' : 'สังกัดบริษัท (Company)'}</span> <span className="text-rose-500">*</span>
                  </label>
                  <select
                    required
                    value={formData.companyId}
                    onChange={(e) => setFormData({ ...formData, companyId: e.target.value })}
                    className="w-full h-10 px-3 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all font-medium"
                  >
                    {meta?.companies?.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code} - {c.name}
                      </option>
                    ))}
                  </select>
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
                      <span>{t.prodAddBrand}</span> <span className="text-rose-500">*</span>
                    </label>
                    <select
                      required
                      value={formData.brandId}
                      onChange={(e) => setFormData({ ...formData, brandId: e.target.value })}
                      className="w-full h-10 px-3 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all"
                    >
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
                      placeholder="0.00"
                      value={formData.unitCost}
                      onKeyDown={(e) => {
                        if (['-', '+', 'e', 'E'].includes(e.key)) e.preventDefault();
                      }}
                      onChange={(e) =>
                        setFormData({ ...formData, unitCost: e.target.value.replace(/-/g, '') })
                      }
                      className="w-full h-10 px-3.5 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl text-sm text-slate-800 placeholder-slate-400 font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all"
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
                      placeholder="0.00"
                      value={formData.unitSellPrice}
                      onKeyDown={(e) => {
                        if (['-', '+', 'e', 'E'].includes(e.key)) e.preventDefault();
                      }}
                      onChange={(e) =>
                        setFormData({ ...formData, unitSellPrice: e.target.value.replace(/-/g, '') })
                      }
                      className="w-full h-10 px-3.5 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl text-sm text-slate-800 placeholder-slate-400 font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all"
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
                      onKeyDown={(e) => {
                        if (['-', '+', 'e', 'E'].includes(e.key)) e.preventDefault();
                      }}
                      onChange={(e) =>
                        setFormData({ ...formData, reorderPoint: e.target.value.replace(/-/g, '') })
                      }
                      placeholder="10"
                      className="w-full h-10 px-3.5 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl text-sm text-slate-800 font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all"
                    />
                  </div>
                </div>

                {/* Product Image Upload */}
                <ImageUploadField
                  label={isEn ? 'Product Image (Optional)' : 'รูปภาพสินค้า (ไม่บังคับ)'}
                  value={formData.imagePath}
                  onChange={(storageKey) => setFormData({ ...formData, imagePath: storageKey })}
                  disabled={submitting}
                  hint={
                    isEn
                      ? 'Auto-compressed before upload (JPG, PNG, WebP, max 5 MB)'
                      : 'ย่อขนาดอัตโนมัติก่อนอัปโหลด (JPG, PNG, WebP สูงสุด 5 MB)'
                  }
                />

                {/* Informative Guidance Banner (No initial stock) */}
                <div className="p-3.5 bg-sky-50/60 border border-sky-200/70 rounded-xl flex items-start gap-2.5 text-xs text-sky-800">
                  <Info className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    {t.prodAddNoInitialStockNotice}
                  </p>
                </div>
              </>
            )}
          </div>

          {/* Modal Footer */}
          <div className="px-6 py-3.5 bg-slate-50/80 border-t border-slate-200/80 flex items-center justify-end gap-2.5 shrink-0">
            <button
              type="button"
              onClick={requestClose}
              disabled={submitting}
              className="px-4 py-2 text-sm font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-200/70 rounded-xl transition-all cursor-pointer"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={submitting || loadingMeta || Boolean(successMessage)}
              className="px-5 py-2 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-500 active:bg-sky-700 rounded-xl shadow-sm hover:shadow transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {submitting && <RefreshCw className="w-4 h-4 animate-spin" />}
              <span>{t.prodAddBtnSave}</span>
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
    document.body
  );
};
