import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../lib/api';
import { ImageUploadField } from './ImageUploadField';
import { UnsavedChangesDialog } from './UnsavedChangesDialog';
import type { Product, InventoryMetadata, InventoryUnitItem } from '../types';
import {
  X,
  Pencil,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Plus,
  Scale,
} from 'lucide-react';

export interface EditProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  product: Product | null;
}

export const EditProductModal: React.FC<EditProductModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  product,
}) => {
  const { hasPermission } = useAuth();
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
    unitCost: '0',
    unitSellPrice: '0',
    reorderPoint: '',
    isActive: true,
    imagePath: '',
  });

  const [originalUnitId, setOriginalUnitId] = useState<string>('');
  const [initialSnapshot, setInitialSnapshot] = useState<string | null>(null);
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);

  // Inline "Add New Unit" state
  const [showNewUnitForm, setShowNewUnitForm] = useState(false);
  const [newUnitName, setNewUnitName] = useState('');
  const [newUnitAbbr, setNewUnitAbbr] = useState('');
  const [creatingUnit, setCreatingUnit] = useState(false);
  const [unitError, setUnitError] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  // Load metadata and populate form when modal opens
  useEffect(() => {
    if (!isOpen || !product) {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      return;
    }

    let active = true;
    setShowDiscardConfirm(false);
    setInitialSnapshot(null);
    setError(null);
    setSuccessMessage(null);
    setShowNewUnitForm(false);
    setNewUnitName('');
    setNewUnitAbbr('');
    setUnitError(null);
    setLoadingMeta(true);

    Promise.all([
      api.getInventoryMeta(),
      api.getProductById(product.id).catch(() => null),
    ])
      .then(([m, detailedRes]) => {
        if (!active) return;
        setMeta(m);

        const current = detailedRes?.product || product;
        const initialUnitId = current.unitId || m.units.find((u) => u.abbreviation === current.unitAbbreviation)?.id || m.units[0]?.id || '';
        setOriginalUnitId(initialUnitId);

        const loadedForm = {
          partName: current.partName || '',
          partNo: current.partNo || '',
          itemType: current.itemType || 'part',
          returnPolicy: (current.returnPolicy as 'none' | 'partial' | 'full' | 'container_only') || 'none',
          companyId: current.companyId || m.companies?.find((comp) => comp.name === current.companyName)?.id || m.companies?.[0]?.id || '',
          categoryId: current.categoryId || m.categories.find((c) => c.name === current.categoryName)?.id || m.categories[0]?.id || '',
          unitId: initialUnitId,
          brandId: current.brandId || m.brands.find((b) => b.name === current.brandName)?.id || m.brands?.[0]?.id || '',
          unitCost: current.unitCost !== undefined && current.unitCost !== null ? String(current.unitCost) : '0',
          unitSellPrice: current.unitSellPrice !== undefined && current.unitSellPrice !== null ? String(current.unitSellPrice) : '0',
          reorderPoint: current.reorderPoint !== null && current.reorderPoint !== undefined ? String(current.reorderPoint) : '',
          isActive: current.isActive !== false,
          imagePath: current.imagePath || '',
        };
        setFormData(loadedForm);
        setInitialSnapshot(JSON.stringify(loadedForm));
      })
      .catch((err) => {
        if (!active) return;
        console.error('Failed to load product details or metadata', err);
        setError(err instanceof Error ? err.message : t.prodErrLoadMeta);
      })
      .finally(() => {
        if (active) setLoadingMeta(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen, product]);

  const isDirty =
    !successMessage &&
    !loadingMeta &&
    initialSnapshot !== null &&
    (JSON.stringify(formData) !== initialSnapshot ||
      (showNewUnitForm && (newUnitName.trim().length > 0 || newUnitAbbr.trim().length > 0)));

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
      if (e.key === 'Escape' && !submitting) requestClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, showDiscardConfirm, onClose, submitting, isDirty]);

  if (!isOpen || !product) return null;

  // Handle inline creation of a new Unit
  const handleCreateNewUnit = async (e?: React.SyntheticEvent) => {
    e?.preventDefault();
    setUnitError(null);
    const trimmedName = newUnitName.trim();
    const trimmedAbbr = newUnitAbbr.trim() || trimmedName;

    if (!trimmedName) {
      setUnitError(t.prodUnitErrNameRequired);
      return;
    }

    try {
      setCreatingUnit(true);
      const res = await api.createUnit({
        name: trimmedName,
        abbreviation: trimmedAbbr,
      });

      const createdUnit: InventoryUnitItem = res.unit;

      // Update meta list with new unit
      setMeta((prev) => {
        if (!prev) return prev;
        const exists = prev.units.some((u) => u.id === createdUnit.id || u.name.toLowerCase() === createdUnit.name.toLowerCase());
        return {
          ...prev,
          units: exists ? prev.units : [...prev.units, createdUnit],
        };
      });

      // Auto-select newly created unit
      setFormData((prev) => ({ ...prev, unitId: createdUnit.id }));
      setShowNewUnitForm(false);
      setNewUnitName('');
      setNewUnitAbbr('');
    } catch (err) {
      setUnitError(err instanceof Error ? err.message : t.prodUnitErrCreateFailed);
    } finally {
      setCreatingUnit(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || successMessage) return;
    setError(null);
    setSuccessMessage(null);

    if (!formData.partName.trim()) {
      setError(t.prodAddErrPartName);
      return;
    }
    if (!formData.partNo.trim()) {
      setError(t.prodAddErrPartNo);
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

      await api.updateProduct(product.id, {
        partName: formData.partName.trim(),
        partNo: formData.partNo.trim(),
        itemType: formData.itemType as 'part' | 'product' | 'service' | 'tool',
        returnPolicy: formData.returnPolicy,
        companyId: formData.companyId || undefined,
        categoryId: formData.categoryId,
        unitId: formData.unitId,
        brandId: formData.brandId || null,
        unitCost: Number(formData.unitCost) || 0,
        unitSellPrice: Number(formData.unitSellPrice) || 0,
        reorderPoint: formData.reorderPoint !== '' ? Number(formData.reorderPoint) : null,
        isActive: formData.isActive,
        imagePath: formData.imagePath,
      });

      setSuccessMessage(t.prodEditSuccess);
      closeTimerRef.current = window.setTimeout(() => {
        closeTimerRef.current = null;
        onSuccess();
        onClose();
      }, 700);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t.prodEditErrGeneric);
    } finally {
      setSubmitting(false);
    }
  };

  const isUnitChanged = Boolean(originalUnitId && formData.unitId && formData.unitId !== originalUnitId);

  return createPortal(
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) requestClose();
      }}
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px] animate-fadeIn overflow-y-auto"
    >
      <div
        className="relative bg-white rounded-2xl shadow-2xl border border-slate-200/90 ring-1 ring-slate-900/5 w-full max-w-2xl max-h-[92vh] my-6 flex flex-col overflow-hidden animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1 w-full bg-sky-600 shrink-0" />
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200/80 flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 border border-sky-200/70 flex items-center justify-center shrink-0">
              <Pencil className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base font-bold text-slate-900 font-display leading-tight">
                  {t.prodEditModalTitle}
                </h2>
                {product.partNo && (
                  <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200/80">
                    {product.partNo}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5 truncate">
                {t.prodEditModalSubtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={requestClose}
            disabled={submitting}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="p-6 space-y-4 overflow-y-auto flex-1 text-xs sm:text-sm">
            {error && (
              <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs sm:text-sm flex items-center gap-2.5 animate-shake">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                <span className="flex-1">{error}</span>
              </div>
            )}

            {successMessage && (
              <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-xs sm:text-sm flex items-center gap-2.5 animate-fadeIn">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>{successMessage}</span>
              </div>
            )}

            {loadingMeta ? (
              <div className="space-y-4 py-2">
                <div className="space-y-2">
                  <div className="h-3.5 w-28 skeleton" />
                  <div className="h-10 w-full rounded-xl skeleton" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="h-3.5 w-24 skeleton" />
                    <div className="h-10 w-full rounded-xl skeleton" />
                  </div>
                  <div className="space-y-2">
                    <div className="h-3.5 w-24 skeleton" />
                    <div className="h-10 w-full rounded-xl skeleton" />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="h-10 w-full rounded-xl skeleton" />
                  <div className="h-10 w-full rounded-xl skeleton" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="h-10 w-full rounded-xl skeleton" />
                  <div className="h-10 w-full rounded-xl skeleton" />
                  <div className="h-10 w-full rounded-xl skeleton" />
                </div>
                <div className="flex items-center justify-center gap-2 pt-2 text-xs text-slate-400">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-sky-500" />
                  <span>{t.loading}</span>
                </div>
              </div>
            ) : (
              <>
                {/* Unit Change Warning */}
                {isUnitChanged && (
                  <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl text-xs flex items-start gap-2.5 animate-fadeIn">
                    <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                    <div>{t.prodUnitChangeWarning}</div>
                  </div>
                )}

                {/* Product Name */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t.prodAddPartName} <span className="text-rose-500">*</span>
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

                {/* Part No (SKU) & Unit of Measurement */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {t.prodAddPartNo} <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.partNo}
                      onChange={(e) => setFormData({ ...formData, partNo: e.target.value })}
                      placeholder="SKU-1002"
                      className="w-full h-10 px-3.5 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl text-sm text-slate-800 font-mono focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all uppercase"
                    />
                  </div>

                  {/* Unit of Measurement Selection */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                        <Scale className="w-3.5 h-3.5 text-sky-600" />
                        <span>{t.prodAddUnit}</span> <span className="text-rose-500">*</span>
                      </label>
                      {!showNewUnitForm && hasPermission('inventory.create') && (
                        <button
                          type="button"
                          onClick={() => setShowNewUnitForm(true)}
                          className="text-[11px] font-semibold text-sky-600 hover:text-sky-700 transition-colors flex items-center gap-0.5 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                          <span>{t.prodAddNewUnit}</span>
                        </button>
                      )}
                    </div>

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
                </div>

                {/* Inline Add New Unit Form */}
                {showNewUnitForm && (
                  <div className="p-3.5 bg-sky-50/70 border border-sky-200/90 rounded-xl space-y-3 animate-fadeIn">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-sky-900 flex items-center gap-1.5">
                        <Scale className="w-3.5 h-3.5 text-sky-600" />
                        <span>{t.prodModalNewUnitTitle}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setShowNewUnitForm(false);
                          setUnitError(null);
                        }}
                        className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>{t.cancel}</span>
                      </button>
                    </div>

                    {unitError && (
                      <div className="text-xs text-rose-600 bg-rose-50 p-2 rounded border border-rose-200">
                        {unitError}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <input
                          type="text"
                          value={newUnitName}
                          onChange={(e) => setNewUnitName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              void handleCreateNewUnit(e);
                            }
                          }}
                          placeholder={t.prodModalNewUnitName}
                          className="w-full h-9 px-3 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-sky-500"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={newUnitAbbr}
                          onChange={(e) => setNewUnitAbbr(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              void handleCreateNewUnit(e);
                            }
                          }}
                          placeholder={t.prodModalNewUnitAbbr}
                          className="w-full h-9 px-3 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-sky-500"
                        />
                        <button
                          type="button"
                          onClick={(e) => void handleCreateNewUnit(e)}
                          disabled={creatingUnit || !newUnitName.trim()}
                          className="px-3 h-9 bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs rounded-lg transition-colors shrink-0 disabled:opacity-50 cursor-pointer"
                        >
                          {creatingUnit ? '...' : t.prodModalNewUnitBtn}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Item Type & Return Policy */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {t.prodAddItemTypeLabel}
                    </label>
                    <select
                      value={formData.itemType}
                      onChange={(e) => {
                        const val = e.target.value;
                        const newPolicy = val === 'tool' ? 'full' : val === 'part' ? 'none' : formData.returnPolicy;
                        setFormData({
                          ...formData,
                          itemType: val,
                          returnPolicy: newPolicy,
                        });
                      }}
                      className="w-full h-10 px-3 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all font-medium"
                    >
                      <option value="part">{t.prodItemTypePart}</option>
                      <option value="tool">{t.prodItemTypeTool}</option>
                      <option value="product">{t.prodItemTypeProduct}</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {t.prodAddReturnPolicyLabel}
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
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {isEn ? 'Company' : 'สังกัดบริษัท (Company)'} <span className="text-rose-500">*</span>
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

                {/* Category & Brand */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {t.prodAddCategory} <span className="text-rose-500">*</span>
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
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {t.prodAddBrand} <span className="text-rose-500">*</span>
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
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {t.prodAddCost}
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.unitCost}
                      onKeyDown={(e) => {
                        if (['-', '+', 'e', 'E'].includes(e.key)) e.preventDefault();
                      }}
                      onChange={(e) =>
                        setFormData({ ...formData, unitCost: e.target.value.replace(/-/g, '') })
                      }
                      className="w-full h-10 px-3.5 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl text-sm text-slate-800 font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {t.prodAddPrice}
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.unitSellPrice}
                      onKeyDown={(e) => {
                        if (['-', '+', 'e', 'E'].includes(e.key)) e.preventDefault();
                      }}
                      onChange={(e) =>
                        setFormData({ ...formData, unitSellPrice: e.target.value.replace(/-/g, '') })
                      }
                      className="w-full h-10 px-3.5 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl text-sm text-slate-800 font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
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

                {/* Active / Inactive Status Toggle (v231 isActive) */}
                <div className="p-3.5 bg-slate-50/80 border border-slate-200/80 rounded-xl flex items-center justify-between">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {isEn ? 'Item Active Status' : 'สถานะการใช้งานสินค้า'}
                    </label>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {formData.isActive
                        ? isEn
                          ? 'Active — visible for new requisitions, sales, and stock operations.'
                          : 'เปิดใช้งาน — สามารถเบิก จ่าย ขาย และรับเข้าสต็อกได้ตามปกติ'
                        : isEn
                          ? 'Inactive — hidden from new transactions while preserving history.'
                          : 'ปิดใช้งาน — ซ่อนจากรายการทำธุรกรรมใหม่โดยยังเก็บประวัติเดิมไว้'}
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isActive}
                      disabled={submitting}
                      onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-emerald-500/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                  </label>
                </div>
              </>
            )}
          </div>

          {/* Footer Actions */}
          <div className="px-6 py-4 bg-slate-50/80 border-t border-slate-200/80 flex items-center justify-end gap-2.5 shrink-0">
            <button
              type="button"
              onClick={requestClose}
              disabled={submitting}
              className="px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200/90 rounded-xl font-medium text-xs sm:text-sm transition-colors cursor-pointer"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={submitting || loadingMeta || Boolean(successMessage)}
              className="px-5 py-2 bg-[#0B192C] hover:bg-[#162D4C] text-white rounded-xl font-semibold text-xs sm:text-sm shadow-sm transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {submitting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-sky-400" />
                  <span>{t.loading}</span>
                </>
              ) : (
                <span>{t.save}</span>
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
  );
};
