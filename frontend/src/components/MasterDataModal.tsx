import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import type {
  InventoryBrandItem,
  InventoryCategoryItem,
  InventoryUnitItem,
  SupplierRecord,
} from '../types';
import {
  X,
  Database,
  Tag,
  Layers,
  Ruler,
  Truck,
  Plus,
  Pencil,
  Check,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Search,
  Mail,
  Phone,
  MapPin,
  User,
  Landmark,
  Trash2,
  Power,
  ArrowUpRight,
} from 'lucide-react';

interface MasterDataModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpdated?: () => void;
  onFilterByBrand?: (brandId: string) => void;
}

type MasterTab = 'brands' | 'categories' | 'units' | 'suppliers';

interface SupplierBankAccountDraft {
  bankName: string;
  bankAccountName: string;
  bankAccountNumber: string;
}

interface SupplierFormState {
  name: string;
  abbreviation: string;
  contactName: string;
  email: string;
  phone: string;
  address: string;
  taxId: string;
  paymentTerms: string;
  notes: string;
  status: 'active' | 'inactive';
  bankAccounts: SupplierBankAccountDraft[];
  brandIds: string[];
}

const EMPTY_SUPPLIER_FORM: SupplierFormState = {
  name: '',
  abbreviation: '',
  contactName: '',
  email: '',
  phone: '',
  address: '',
  taxId: '',
  paymentTerms: '',
  notes: '',
  status: 'active',
  bankAccounts: [],
  brandIds: [],
};

export const MasterDataModal: React.FC<MasterDataModalProps> = ({
  isOpen,
  onClose,
  onUpdated,
  onFilterByBrand,
}) => {
  const { hasPermission, isAdmin } = useAuth();
  const { language } = useLanguage();
  const isEn = language === 'en';

  const canReadSuppliers = isAdmin || hasPermission('procurement.read');
  const canCreateSupplier = isAdmin || hasPermission('procurement.create');
  const canUpdateSupplier = isAdmin || hasPermission('procurement.update');
  const canDeleteSupplier = isAdmin || hasPermission('procurement.delete');

  const [activeTab, setActiveTab] = useState<MasterTab>('brands');
  const [brands, setBrands] = useState<InventoryBrandItem[]>([]);
  const [categories, setCategories] = useState<InventoryCategoryItem[]>([]);
  const [units, setUnits] = useState<InventoryUnitItem[]>([]);
  const [suppliers, setSuppliers] = useState<SupplierRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Add form state (brands / categories / units)
  const [newName, setNewName] = useState('');
  const [newAbbr, setNewAbbr] = useState('');
  const [newCode, setNewCode] = useState('');

  // Inline edit state (brands / categories / units)
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editAbbr, setEditAbbr] = useState('');
  const [editCode, setEditCode] = useState('');

  // Suppliers tab state
  const [supplierSearch, setSupplierSearch] = useState('');
  const [supplierStatusFilter, setSupplierStatusFilter] = useState<'active' | 'inactive' | 'all'>('active');
  const [showSupplierForm, setShowSupplierForm] = useState(false);
  const [editingSupplierId, setEditingSupplierId] = useState<string | null>(null);
  const [supplierForm, setSupplierForm] = useState<SupplierFormState>(EMPTY_SUPPLIER_FORM);
  const [brandPickerSearch, setBrandPickerSearch] = useState('');
  const [confirmDeleteSupplierId, setConfirmDeleteSupplierId] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [meta, supList] = await Promise.all([
        api.getInventoryMeta(),
        canReadSuppliers ? api.getSuppliers().catch(() => []) : Promise.resolve([]),
      ]);
      setBrands(meta.brands);
      setCategories(meta.categories);
      setUnits(meta.units);
      setSuppliers(supList);
    } catch (err) {
      setError(err instanceof Error ? err.message : isEn ? 'Failed to load master data' : 'โหลดข้อมูลหลักไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  }, [isEn, canReadSuppliers]);

  useEffect(() => {
    if (isOpen) {
      setError(null);
      setSuccessMsg(null);
      setEditingId(null);
      setNewName('');
      setNewAbbr('');
      setNewCode('');
      setShowSupplierForm(false);
      setEditingSupplierId(null);
      setSupplierForm(EMPTY_SUPPLIER_FORM);
      setConfirmDeleteSupplierId(null);
      void loadAll();
    }
  }, [isOpen, loadAll]);

  useEffect(() => {
    setError(null);
    setSuccessMsg(null);
    setEditingId(null);
    setNewName('');
    setNewAbbr('');
    setNewCode('');
    setConfirmDeleteSupplierId(null);
  }, [activeTab]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving) {
        if (confirmDeleteSupplierId) {
          setConfirmDeleteSupplierId(null);
        } else if (showSupplierForm) {
          setShowSupplierForm(false);
          setEditingSupplierId(null);
          setError(null);
        } else if (editingId) {
          setEditingId(null);
          setError(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, saving, editingId, showSupplierForm, confirmDeleteSupplierId, onClose]);

  const brandById = useMemo(() => {
    const map = new Map<string, InventoryBrandItem>();
    for (const b of brands) map.set(b.id, b);
    return map;
  }, [brands]);

  const filteredPickerBrands = useMemo(() => {
    const q = brandPickerSearch.trim().toLowerCase();
    if (!q) return brands;
    return brands.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        (b.abbreviation || '').toLowerCase().includes(q),
    );
  }, [brands, brandPickerSearch]);

  const filteredSuppliers = useMemo(() => {
    const q = supplierSearch.trim().toLowerCase();
    return suppliers.filter((s) => {
      const st = s.status.toLowerCase();
      if (supplierStatusFilter === 'active' && st !== 'active') return false;
      if (supplierStatusFilter === 'inactive' && st === 'active') return false;
      if (!q) return true;
      const matchesBrand = s.brandIds.some((bid) => {
        const b = brandById.get(bid);
        return (
          b &&
          (b.name.toLowerCase().includes(q) ||
            (b.abbreviation || '').toLowerCase().includes(q))
        );
      });
      const matchesBank = s.bankAccounts.some(
        (acc) =>
          (acc.bankName || '').toLowerCase().includes(q) ||
          acc.bankAccountName.toLowerCase().includes(q) ||
          acc.bankAccountNumber.toLowerCase().includes(q),
      );
      return (
        s.name.toLowerCase().includes(q) ||
        (s.abbreviation || '').toLowerCase().includes(q) ||
        (s.contactName || '').toLowerCase().includes(q) ||
        (s.email || '').toLowerCase().includes(q) ||
        (s.phone || '').toLowerCase().includes(q) ||
        (s.taxId || '').toLowerCase().includes(q) ||
        matchesBrand ||
        matchesBank
      );
    });
  }, [suppliers, supplierSearch, supplierStatusFilter, brandById]);

  if (!isOpen) return null;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!newName.trim()) {
      setError(isEn ? 'Name is required.' : 'กรุณาระบุชื่อ');
      return;
    }

    setSaving(true);
    try {
      if (activeTab === 'brands') {
        const normalizedBrandAbbr = newAbbr.trim().toUpperCase();
        if (!/^[A-Z]{3}$/.test(normalizedBrandAbbr)) {
          setError(
            isEn
              ? 'Brand abbreviation must be exactly 3 English letters A–Z (e.g. MRC, FCI).'
              : 'ตัวย่อแบรนด์ต้องเป็นตัวอักษรภาษาอังกฤษ 3 ตัวอักษรเท่านั้น ห้ามมีตัวเลข (เช่น MRC, FCI)',
          );
          return;
        }
        await api.createBrand({ name: newName, abbreviation: normalizedBrandAbbr });
        setSuccessMsg(isEn ? 'Brand created successfully.' : 'เพิ่มแบรนด์เรียบร้อยแล้ว');
      } else if (activeTab === 'categories') {
        if (!newAbbr.trim() || !newCode.trim()) {
          setError(
            isEn
              ? 'Both Abbreviation and Code are required (e.g. CLN / 06).'
              : 'กรุณาระบุตัวย่อและรหัสหมวดหมู่ให้ครบ (เช่น CLN / 06)',
          );
          return;
        }
        await api.createCategory({
          name: newName,
          abbreviation: newAbbr.trim().toUpperCase(),
          code: newCode.trim().toUpperCase(),
        });
        setSuccessMsg(isEn ? 'Category created successfully.' : 'เพิ่มหมวดหมู่เรียบร้อยแล้ว');
      } else if (activeTab === 'units') {
        await api.createUnit({
          name: newName.trim(),
          abbreviation: (newAbbr.trim() || newName.trim()).toUpperCase(),
        });
        setSuccessMsg(isEn ? 'Unit created successfully.' : 'เพิ่มหน่วยนับเรียบร้อยแล้ว');
      }
      setNewName('');
      setNewAbbr('');
      setNewCode('');
      await loadAll();
      onUpdated?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : isEn ? 'Failed to create' : 'ไม่สามารถบันทึกข้อมูลได้');
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (item: { id: string; name: string; abbreviation?: string; code?: string }) => {
    setError(null);
    setSuccessMsg(null);
    setEditingId(item.id);
    setEditName(item.name);
    setEditAbbr(item.abbreviation || '');
    setEditCode(item.code || '');
  };

  const handleSaveEdit = async () => {
    if (!editingId) return;
    if (!editName.trim()) {
      setError(isEn ? 'Name is required.' : 'กรุณาระบุชื่อ');
      return;
    }
    setError(null);
    setSuccessMsg(null);
    setSaving(true);
    try {
      if (activeTab === 'brands') {
        const normalizedBrandAbbr = editAbbr.trim().toUpperCase();
        if (!/^[A-Z]{3}$/.test(normalizedBrandAbbr)) {
          setError(
            isEn
              ? 'Brand abbreviation must be exactly 3 English letters A–Z (e.g. MRC, FCI).'
              : 'ตัวย่อแบรนด์ต้องเป็นตัวอักษรภาษาอังกฤษ 3 ตัวอักษรเท่านั้น ห้ามมีตัวเลข (เช่น MRC, FCI)',
          );
          return;
        }
        await api.updateBrand(editingId, {
          name: editName,
          abbreviation: normalizedBrandAbbr,
        });
      } else if (activeTab === 'categories') {
        await api.updateCategory(editingId, {
          name: editName,
          abbreviation: editAbbr.trim().toUpperCase() || undefined,
          code: editCode.trim().toUpperCase() || undefined,
        });
      } else if (activeTab === 'units') {
        await api.updateUnit(editingId, {
          name: editName,
          abbreviation: editAbbr.trim().toUpperCase() || undefined,
        });
      }
      setEditingId(null);
      await loadAll();
      setSuccessMsg(isEn ? 'Updated successfully.' : 'อัปเดตข้อมูลเรียบร้อยแล้ว');
      onUpdated?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : isEn ? 'Failed to update' : 'ไม่สามารถแก้ไขข้อมูลได้');
    } finally {
      setSaving(false);
    }
  };

  const openAddSupplier = () => {
    setError(null);
    setSuccessMsg(null);
    setEditingSupplierId(null);
    setBrandPickerSearch('');
    setSupplierForm(EMPTY_SUPPLIER_FORM);
    setShowSupplierForm(true);
  };

  const openEditSupplier = (sup: SupplierRecord) => {
    setError(null);
    setSuccessMsg(null);
    setEditingSupplierId(sup.id);
    setBrandPickerSearch('');
    setSupplierForm({
      name: sup.name || '',
      abbreviation: sup.abbreviation || '',
      contactName: sup.contactName || '',
      email: sup.email || '',
      phone: sup.phone || '',
      address: sup.address || '',
      taxId: sup.taxId || '',
      paymentTerms: sup.paymentTerms || '',
      notes: sup.notes || '',
      status: sup.status.toLowerCase() === 'active' ? 'active' : 'inactive',
      bankAccounts: (sup.bankAccounts || []).map((b) => ({
        bankName: b.bankName || '',
        bankAccountName: b.bankAccountName || '',
        bankAccountNumber: b.bankAccountNumber || '',
      })),
      brandIds: [...(sup.brandIds || [])],
    });
    setShowSupplierForm(true);
  };

  const addBankAccountRow = () => {
    setSupplierForm((prev) => ({
      ...prev,
      bankAccounts: [
        ...prev.bankAccounts,
        { bankName: '', bankAccountName: '', bankAccountNumber: '' },
      ],
    }));
  };

  const updateBankAccountRow = (
    index: number,
    field: keyof SupplierBankAccountDraft,
    value: string,
  ) => {
    setSupplierForm((prev) => ({
      ...prev,
      bankAccounts: prev.bankAccounts.map((row, idx) =>
        idx === index ? { ...row, [field]: value } : row,
      ),
    }));
  };

  const removeBankAccountRow = (index: number) => {
    setSupplierForm((prev) => ({
      ...prev,
      bankAccounts: prev.bankAccounts.filter((_, idx) => idx !== index),
    }));
  };

  const toggleSupplierBrand = (brandId: string) => {
    setSupplierForm((prev) => ({
      ...prev,
      brandIds: prev.brandIds.includes(brandId)
        ? prev.brandIds.filter((id) => id !== brandId)
        : [...prev.brandIds, brandId],
    }));
  };

  const handleSaveSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!supplierForm.name.trim()) {
      setError(isEn ? 'Supplier name is required.' : 'กรุณาระบุชื่อซัพพลายเออร์');
      return;
    }

    // Validate bank account rows: ignore fully blank rows, require account name & number for filled rows
    const validBankAccounts: SupplierBankAccountDraft[] = [];
    for (let i = 0; i < supplierForm.bankAccounts.length; i++) {
      const row = supplierForm.bankAccounts[i];
      const hasAny = row.bankName.trim() || row.bankAccountName.trim() || row.bankAccountNumber.trim();
      if (!hasAny) continue;
      if (!row.bankAccountName.trim() || !row.bankAccountNumber.trim()) {
        setError(
          isEn
            ? `Bank account #${i + 1}: Account name and account number are required.`
            : `บัญชีธนาคารรายการที่ ${i + 1}: กรุณาระบุชื่อบัญชีและเลขที่บัญชีให้ครบถ้วน`,
        );
        return;
      }
      validBankAccounts.push({
        bankName: row.bankName.trim(),
        bankAccountName: row.bankAccountName.trim(),
        bankAccountNumber: row.bankAccountNumber.trim(),
      });
    }

    setSaving(true);
    try {
      if (editingSupplierId) {
        await api.updateSupplier(editingSupplierId, {
          name: supplierForm.name,
          abbreviation: supplierForm.abbreviation,
          contactName: supplierForm.contactName,
          email: supplierForm.email,
          phone: supplierForm.phone,
          address: supplierForm.address,
          taxId: supplierForm.taxId,
          paymentTerms: supplierForm.paymentTerms,
          notes: supplierForm.notes,
          status: supplierForm.status,
          bankAccounts: validBankAccounts,
          brandIds: supplierForm.brandIds,
        });
        setSuccessMsg(isEn ? 'Supplier updated successfully.' : 'อัปเดตข้อมูลซัพพลายเออร์เรียบร้อยแล้ว');
      } else {
        await api.createSupplier({
          name: supplierForm.name,
          abbreviation: supplierForm.abbreviation || undefined,
          contactName: supplierForm.contactName || undefined,
          email: supplierForm.email || undefined,
          phone: supplierForm.phone || undefined,
          address: supplierForm.address || undefined,
          taxId: supplierForm.taxId || undefined,
          paymentTerms: supplierForm.paymentTerms || undefined,
          notes: supplierForm.notes || undefined,
          status: 'active',
          bankAccounts: validBankAccounts,
          brandIds: supplierForm.brandIds,
        });
        setSuccessMsg(isEn ? 'Supplier created successfully.' : 'เพิ่มซัพพลายเออร์เรียบร้อยแล้ว');
      }
      setShowSupplierForm(false);
      setEditingSupplierId(null);
      setSupplierForm(EMPTY_SUPPLIER_FORM);
      await loadAll();
      onUpdated?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : isEn ? 'Failed to save supplier' : 'ไม่สามารถบันทึกซัพพลายเออร์ได้');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleSupplierStatus = async (sup: SupplierRecord) => {
    setError(null);
    setSuccessMsg(null);
    setSaving(true);
    try {
      const nextStatus: 'active' | 'inactive' = sup.status.toLowerCase() === 'active' ? 'inactive' : 'active';
      await api.updateSupplier(sup.id, { status: nextStatus });
      await loadAll();
      setSuccessMsg(
        nextStatus === 'active'
          ? isEn ? `Activated "${sup.name}".` : `เปิดใช้งาน "${sup.name}" แล้ว`
          : isEn ? `Deactivated "${sup.name}".` : `ปิดใช้งาน "${sup.name}" แล้ว`,
      );
      onUpdated?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : isEn ? 'Failed to update status' : 'ไม่สามารถเปลี่ยนสถานะได้');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSupplier = async (sup: SupplierRecord) => {
    setError(null);
    setSuccessMsg(null);
    setSaving(true);
    try {
      await api.deleteSupplier(sup.id);
      setConfirmDeleteSupplierId(null);
      await loadAll();
      setSuccessMsg(isEn ? `Deleted "${sup.name}".` : `ลบซัพพลายเออร์ "${sup.name}" เรียบร้อยแล้ว`);
      onUpdated?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : isEn ? 'Failed to delete supplier' : 'ไม่สามารถลบซัพพลายเออร์ได้');
    } finally {
      setSaving(false);
    }
  };

  const tabs: Array<{ id: MasterTab; label: string; count: number; icon: React.ReactNode }> = [
    { id: 'brands', label: isEn ? 'Brands' : 'ยี่ห้อ / แบรนด์', count: brands.length, icon: <Tag className="w-3.5 h-3.5" /> },
    { id: 'categories', label: isEn ? 'Categories' : 'หมวดหมู่สินค้า', count: categories.length, icon: <Layers className="w-3.5 h-3.5" /> },
    { id: 'units', label: isEn ? 'Units' : 'หน่วยนับ', count: units.length, icon: <Ruler className="w-3.5 h-3.5" /> },
    ...(canReadSuppliers
      ? [{ id: 'suppliers' as MasterTab, label: isEn ? 'Suppliers' : 'ซัพพลายเออร์', count: suppliers.length, icon: <Truck className="w-3.5 h-3.5" /> }]
      : []),
  ];

  const activeRows =
    activeTab === 'brands'
      ? brands.map((b) => ({ id: b.id, name: b.name, abbreviation: b.abbreviation || '', code: '' }))
      : activeTab === 'categories'
      ? categories.map((c) => ({ id: c.id, name: c.name, abbreviation: c.abbreviation || '', code: c.code || '' }))
      : units.map((u) => ({ id: u.id, name: u.name, abbreviation: u.abbreviation || '', code: '' }));

  return createPortal(
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px] animate-fadeIn"
    >
      <div
        className={`bg-white rounded-2xl shadow-2xl border border-slate-200/90 ring-1 ring-slate-900/5 w-full overflow-hidden flex flex-col max-h-[90vh] animate-scale-up transition-all ${
          activeTab === 'suppliers' ? 'max-w-3xl' : 'max-w-2xl'
        }`}
      >
        <div className="h-0.5 w-full bg-sky-600 shrink-0" />

        {/* Header */}
        <div className="px-6 py-4 bg-white border-b border-slate-200/80 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-200/70 text-sky-600 flex items-center justify-center shrink-0">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg text-slate-900 tracking-tight">
                {isEn ? 'Master Data Management' : 'จัดการข้อมูลหลัก (Master Data)'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {isEn
                  ? 'Manage Brands, Categories, Units, and Suppliers on the central database'
                  : 'เพิ่มและแก้ไข ยี่ห้อ/แบรนด์ หมวดหมู่ หน่วยนับ และซัพพลายเออร์ บนระบบกลางโดยตรง'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-6 pt-3 bg-slate-50/70 border-b border-slate-200/80 flex flex-wrap items-center gap-2 shrink-0">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-t-xl border-b-2 flex items-center gap-1.5 transition-all cursor-pointer ${
                  active
                    ? 'border-sky-600 text-sky-700 bg-white'
                    : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100/60'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-slate-100 text-slate-600 font-mono">
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 overflow-y-auto flex-1">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
              <span className="font-medium">{error}</span>
            </div>
          )}
          {successMsg && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span className="font-medium">{successMsg}</span>
            </div>
          )}

          {activeTab === 'suppliers' ? (
            <div className="space-y-4">
              {/* Suppliers Toolbar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={supplierSearch}
                    onChange={(e) => setSupplierSearch(e.target.value)}
                    placeholder={
                      isEn
                        ? 'Search supplier name, contact, email, phone...'
                        : 'ค้นหาชื่อซัพพลายเออร์, ผู้ติดต่อ, อีเมล, เบอร์โทร...'
                    }
                    className="w-full h-9 pl-8 pr-3 text-xs bg-white border border-slate-200/90 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                  />
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="bg-slate-100 p-0.5 rounded-lg inline-flex items-center text-[11px]">
                    {(['active', 'inactive', 'all'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setSupplierStatusFilter(st)}
                        className={`px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                          supplierStatusFilter === st
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        {st === 'active'
                          ? isEn ? 'Active' : 'เปิดใช้งาน'
                          : st === 'inactive'
                            ? isEn ? 'Inactive' : 'ปิดใช้งาน'
                            : isEn ? 'All' : 'ทั้งหมด'}
                      </button>
                    ))}
                  </div>
                  {canCreateSupplier && (
                    <button
                      type="button"
                      onClick={openAddSupplier}
                      className="h-9 px-3 bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Add Supplier' : 'เพิ่มซัพพลายเออร์'}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Suppliers List */}
              {loading && suppliers.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-400 border border-slate-200/80 rounded-xl">
                  <RefreshCw className="w-4 h-4 animate-spin inline mr-2" />
                  {isEn ? 'Loading suppliers...' : 'กำลังโหลดข้อมูลซัพพลายเออร์...'}
                </div>
              ) : filteredSuppliers.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-400 border border-slate-200/80 rounded-xl">
                  {isEn ? 'No suppliers found' : 'ไม่พบข้อมูลซัพพลายเออร์'}
                </div>
              ) : (
                <div className="space-y-2.5">
                  {filteredSuppliers.map((sup) => {
                    const isActive = sup.status.toLowerCase() === 'active';
                    const confirmingDelete = confirmDeleteSupplierId === sup.id;
                    return (
                      <div
                        key={sup.id}
                        className={`p-3.5 rounded-xl border transition-all ${
                          isActive
                            ? 'bg-white border-slate-200/90 hover:border-slate-300'
                            : 'bg-slate-50/70 border-slate-200/70 opacity-80'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 space-y-1.5 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-bold text-slate-900">{sup.name}</span>
                              {sup.abbreviation && (
                                <span className="px-1.5 py-0.5 text-[10px] font-mono font-semibold bg-slate-100 text-slate-600 rounded border border-slate-200/80">
                                  {sup.abbreviation}
                                </span>
                              )}
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                                  isActive
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : 'bg-slate-100 text-slate-500 border-slate-200'
                                }`}
                              >
                                <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                                {isActive ? (isEn ? 'Active' : 'เปิดใช้งาน') : (isEn ? 'Inactive' : 'ปิดใช้งาน')}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                              {sup.contactName && (
                                <span className="inline-flex items-center gap-1">
                                  <User className="w-3.5 h-3.5 text-slate-400" />
                                  {sup.contactName}
                                </span>
                              )}
                              {sup.phone && (
                                <span className="inline-flex items-center gap-1">
                                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                                  {sup.phone}
                                </span>
                              )}
                              {sup.email && (
                                <span className="inline-flex items-center gap-1">
                                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                                  {sup.email}
                                </span>
                              )}
                            </div>

                            {(sup.address || sup.taxId || sup.paymentTerms) && (
                              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
                                {sup.address && (
                                  <span className="inline-flex items-center gap-1">
                                    <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                                    {sup.address}
                                  </span>
                                )}
                                {sup.taxId && (
                                  <span className="font-mono">
                                    {isEn ? 'Tax ID:' : 'เลขผู้เสียภาษี:'} {sup.taxId}
                                  </span>
                                )}
                                {sup.paymentTerms && (
                                  <span>
                                    {isEn ? 'Terms:' : 'เงื่อนไข:'} {sup.paymentTerms}
                                  </span>
                                )}
                              </div>
                            )}

                            {sup.bankAccounts.length > 0 && (
                              <div className="space-y-1 pt-0.5">
                                {sup.bankAccounts.map((acc, idx) => (
                                  <div
                                    key={acc.id || `${sup.id}-bank-${idx}`}
                                    className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-700 bg-slate-50 border border-slate-200/80 px-2.5 py-1.5 rounded-lg"
                                  >
                                    <Landmark className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                    {acc.bankName && (
                                      <span className="font-semibold text-slate-800">{acc.bankName}</span>
                                    )}
                                    {acc.bankName && <span className="text-slate-300">•</span>}
                                    <span className="break-words">{acc.bankAccountName}</span>
                                    <span className="text-slate-300">•</span>
                                    <span className="font-mono font-semibold text-slate-700 whitespace-nowrap">
                                      {acc.bankAccountNumber}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}

                            {sup.brandIds.length > 0 && (
                              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                                {sup.brandIds.map((bid) => {
                                  const brand = brandById.get(bid);
                                  const label = brand?.name || bid.slice(0, 8);
                                  const abbr = brand?.abbreviation;
                                  if (onFilterByBrand && brand) {
                                    return (
                                      <button
                                        key={bid}
                                        type="button"
                                        onClick={() => onFilterByBrand(brand.id)}
                                        title={
                                          isEn
                                            ? `View products of brand "${label}" in stock`
                                            : `คลิกเพื่อดูสินค้าของแบรนด์ "${label}" ในคลัง`
                                        }
                                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200/80 hover:border-sky-300 transition-colors cursor-pointer"
                                      >
                                        <Tag className="w-2.5 h-2.5" />
                                        <span>{label}</span>
                                        {abbr && <span className="font-mono opacity-75">({abbr})</span>}
                                        <ArrowUpRight className="w-2.5 h-2.5 opacity-70" />
                                      </button>
                                    );
                                  }
                                  return (
                                    <span
                                      key={bid}
                                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-sky-50 text-sky-700 border border-sky-200/70"
                                    >
                                      <Tag className="w-2.5 h-2.5" />
                                      <span>{label}</span>
                                      {abbr && <span className="font-mono opacity-75">({abbr})</span>}
                                    </span>
                                  );
                                })}
                              </div>
                            )}

                            {sup.notes && (
                              <p className="text-[11px] text-slate-500 italic">{sup.notes}</p>
                            )}
                          </div>

                          {/* Row Actions */}
                          <div className="flex items-center gap-1 shrink-0">
                            {confirmingDelete ? (
                              <div className="inline-flex items-center gap-1 bg-rose-50 border border-rose-200 rounded-lg px-2 py-1">
                                <span className="text-[11px] font-semibold text-rose-700">
                                  {isEn ? 'Delete?' : 'ยืนยันลบ?'}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteSupplier(sup)}
                                  disabled={saving}
                                  className="px-2 py-0.5 text-[11px] font-semibold bg-rose-600 hover:bg-rose-700 text-white rounded cursor-pointer"
                                >
                                  {isEn ? 'Yes' : 'ลบ'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteSupplierId(null)}
                                  disabled={saving}
                                  className="px-1.5 py-0.5 text-[11px] text-slate-600 hover:text-slate-900 cursor-pointer"
                                >
                                  {isEn ? 'No' : 'ไม่'}
                                </button>
                              </div>
                            ) : (
                              <>
                                {canUpdateSupplier && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => openEditSupplier(sup)}
                                      disabled={saving}
                                      className="p-1.5 rounded-lg text-slate-400 hover:text-sky-700 hover:bg-sky-50 transition-colors cursor-pointer"
                                      title={isEn ? 'Edit' : 'แก้ไข'}
                                    >
                                      <Pencil className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleToggleSupplierStatus(sup)}
                                      disabled={saving}
                                      className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                                        isActive
                                          ? 'text-slate-400 hover:text-amber-700 hover:bg-amber-50'
                                          : 'text-emerald-600 hover:bg-emerald-50'
                                      }`}
                                      title={
                                        isActive
                                          ? isEn ? 'Deactivate' : 'ปิดใช้งาน'
                                          : isEn ? 'Activate' : 'เปิดใช้งาน'
                                      }
                                    >
                                      <Power className="w-3.5 h-3.5" />
                                    </button>
                                  </>
                                )}
                                {canDeleteSupplier && (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteSupplierId(sup.id)}
                                    disabled={saving}
                                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                                    title={isEn ? 'Delete' : 'ลบ'}
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Create Form (Brands / Categories / Units) */}
              <form
                onSubmit={handleCreate}
                className="p-3.5 bg-slate-50/80 border border-slate-200/80 rounded-xl space-y-2.5"
              >
                <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Plus className="w-3.5 h-3.5 text-sky-600" />
                  <span>
                    {activeTab === 'brands'
                      ? isEn ? 'Add New Brand' : 'เพิ่มแบรนด์ใหม่'
                      : activeTab === 'categories'
                      ? isEn ? 'Add New Category' : 'เพิ่มหมวดหมู่ใหม่'
                      : isEn ? 'Add New Unit' : 'เพิ่มหน่วยนับใหม่'}
                  </span>
                </div>
                <div className={`grid grid-cols-1 gap-2 ${activeTab === 'categories' ? 'sm:grid-cols-12' : 'sm:grid-cols-10'}`}>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    disabled={saving}
                    placeholder={
                      activeTab === 'brands'
                        ? isEn ? 'Brand Name (e.g. Marco)' : 'ชื่อแบรนด์ (เช่น Marco)'
                        : activeTab === 'categories'
                        ? isEn ? 'Category Name' : 'ชื่อหมวดหมู่'
                        : isEn ? 'Unit Name (e.g. Piece)' : 'ชื่อหน่วยนับ (เช่น ชิ้น)'
                    }
                    className={`${activeTab === 'categories' ? 'sm:col-span-5' : 'sm:col-span-5'} h-9 px-3 text-xs bg-white border border-slate-200/90 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500`}
                  />
                  <input
                    type="text"
                    required={activeTab !== 'units'}
                    maxLength={activeTab === 'brands' ? 3 : undefined}
                    value={newAbbr}
                    onChange={(e) => {
                      const raw = e.target.value.toUpperCase();
                      setNewAbbr(activeTab === 'brands' ? raw.replace(/[^A-Z]/g, '').slice(0, 3) : raw);
                    }}
                    disabled={saving}
                    placeholder={
                      activeTab === 'brands'
                        ? isEn ? 'Abbr * (3 letters, e.g. MRC)' : 'ตัวย่อ * (3 ตัวอักษร A-Z)'
                        : activeTab === 'categories'
                        ? isEn ? 'Abbr * (e.g. CLN)' : 'ตัวย่อ * (เช่น CLN)'
                        : isEn ? 'Abbr (e.g. PCS)' : 'ตัวย่อ (เช่น PCS)'
                    }
                    className={`${activeTab === 'categories' ? 'sm:col-span-3' : 'sm:col-span-3'} h-9 px-3 text-xs font-mono uppercase bg-white border border-slate-200/90 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500`}
                  />
                  {activeTab === 'categories' && (
                    <input
                      type="text"
                      required
                      value={newCode}
                      onChange={(e) => setNewCode(e.target.value.toUpperCase())}
                      disabled={saving}
                      placeholder={isEn ? 'Code * (e.g. 09)' : 'รหัส * (เช่น 09)'}
                      className="sm:col-span-2 h-9 px-3 text-xs font-mono uppercase bg-white border border-slate-200/90 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                    />
                  )}
                  <button
                    type="submit"
                    disabled={saving}
                    className="sm:col-span-2 h-9 px-3 bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
                  >
                    {saving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                    <span>{isEn ? 'Add' : 'เพิ่ม'}</span>
                  </button>
                </div>
              </form>

              {/* Existing Items List */}
              <div className="border border-slate-200/80 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-500 font-semibold">
                    <tr>
                      <th className="px-4 py-2.5">{isEn ? 'Name' : 'ชื่อรายการ'}</th>
                      <th className="px-3 py-2.5 w-28">{isEn ? 'Abbr.' : 'ตัวย่อ'}</th>
                      {activeTab === 'categories' && (
                        <th className="px-3 py-2.5 w-24">{isEn ? 'Code' : 'รหัส'}</th>
                      )}
                      <th className="px-3 py-2.5 text-right w-24">{isEn ? 'Edit' : 'แก้ไข'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {loading && activeRows.length === 0 ? (
                      <tr>
                        <td colSpan={activeTab === 'categories' ? 4 : 3} className="px-4 py-8 text-center text-slate-400">
                          <RefreshCw className="w-4 h-4 animate-spin inline mr-2" />
                          {isEn ? 'Loading...' : 'กำลังโหลด...'}
                        </td>
                      </tr>
                    ) : activeRows.length === 0 ? (
                      <tr>
                        <td colSpan={activeTab === 'categories' ? 4 : 3} className="px-4 py-8 text-center text-slate-400">
                          {isEn ? 'No records found' : 'ยังไม่มีข้อมูล'}
                        </td>
                      </tr>
                    ) : (
                      activeRows.map((row) => {
                        const isEditing = editingId === row.id;
                        return (
                          <tr key={row.id} className="hover:bg-slate-50/70">
                            <td className="px-4 py-2.5 font-medium text-slate-800">
                              {isEditing ? (
                                <input
                                  type="text"
                                  value={editName}
                                  onChange={(e) => setEditName(e.target.value)}
                                  className="w-full h-8 px-2 text-xs bg-white border border-sky-400 rounded-md focus:outline-none"
                                />
                              ) : (
                                row.name
                              )}
                            </td>
                            <td className="px-3 py-2.5 font-mono text-slate-600">
                              {isEditing ? (
                                <input
                                  type="text"
                                  maxLength={activeTab === 'brands' ? 3 : undefined}
                                  value={editAbbr}
                                  onChange={(e) => {
                                    const raw = e.target.value.toUpperCase();
                                    setEditAbbr(activeTab === 'brands' ? raw.replace(/[^A-Z]/g, '').slice(0, 3) : raw);
                                  }}
                                  className="w-full h-8 px-2 text-xs font-mono uppercase bg-white border border-sky-400 rounded-md focus:outline-none"
                                />
                              ) : (
                                row.abbreviation || '-'
                              )}
                            </td>
                            {activeTab === 'categories' && (
                              <td className="px-3 py-2.5 font-mono text-slate-600">
                                {isEditing ? (
                                  <input
                                    type="text"
                                    value={editCode}
                                    onChange={(e) => setEditCode(e.target.value.toUpperCase())}
                                    className="w-full h-8 px-2 text-xs font-mono uppercase bg-white border border-sky-400 rounded-md focus:outline-none"
                                  />
                                ) : (
                                  row.code || '-'
                                )}
                              </td>
                            )}
                            <td className="px-3 py-2.5 text-right">
                              {isEditing ? (
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={handleSaveEdit}
                                    disabled={saving}
                                    className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 cursor-pointer"
                                    title={isEn ? 'Save' : 'บันทึก'}
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingId(null)}
                                    disabled={saving}
                                    className="p-1.5 rounded-lg bg-slate-100 text-slate-500 hover:bg-slate-200 cursor-pointer"
                                    title={isEn ? 'Cancel' : 'ยกเลิก'}
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => startEdit(row)}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-sky-700 hover:bg-sky-50 transition-colors cursor-pointer"
                                  title={isEn ? 'Edit' : 'แก้ไข'}
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-50/80 border-t border-slate-200/80 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
          >
            {isEn ? 'Close' : 'ปิดหน้าต่าง'}
          </button>
        </div>
      </div>

      {/* Floating Add / Edit Supplier Sub-Modal (keeps scroll position in long supplier list) */}
      {showSupplierForm && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget && !saving) {
              setShowSupplierForm(false);
              setEditingSupplierId(null);
            }
          }}
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-[2px] animate-fadeIn"
        >
          <form
            onSubmit={handleSaveSupplier}
            className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200/90 ring-1 ring-slate-900/5 overflow-hidden flex flex-col max-h-[88vh] animate-scale-up"
          >
            <div className="h-0.5 w-full bg-sky-600 shrink-0" />
            <div className="px-5 py-3.5 border-b border-slate-200/80 flex items-center justify-between bg-white shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-sky-50 border border-sky-200/70 text-sky-600 flex items-center justify-center shrink-0">
                  {editingSupplierId ? <Pencil className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    {editingSupplierId
                      ? isEn ? 'Edit Supplier' : 'แก้ไขข้อมูลซัพพลายเออร์'
                      : isEn ? 'Add New Supplier' : 'เพิ่มซัพพลายเออร์ใหม่'}
                  </h4>
                  {editingSupplierId && supplierForm.name && (
                    <p className="text-[11px] text-slate-500 truncate max-w-xs">{supplierForm.name}</p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowSupplierForm(false);
                  setEditingSupplierId(null);
                }}
                disabled={saving}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3 overflow-y-auto flex-1">
              {error && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
                  <span className="font-medium">{error}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {isEn ? 'Supplier Name' : 'ชื่อซัพพลายเออร์'} <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    autoFocus
                    value={supplierForm.name}
                    onChange={(e) => setSupplierForm({ ...supplierForm, name: e.target.value })}
                    disabled={saving}
                    placeholder={isEn ? 'e.g. Marine Parts Co., Ltd.' : 'เช่น บจก. มารีน ซัพพลาย'}
                    className="w-full h-9 px-3 text-xs bg-white border border-slate-200/90 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {isEn ? 'Abbreviation' : 'ชื่อย่อ (Abbr)'}
                  </label>
                  <input
                    type="text"
                    value={supplierForm.abbreviation}
                    onChange={(e) =>
                      setSupplierForm({ ...supplierForm, abbreviation: e.target.value.toUpperCase() })
                    }
                    disabled={saving}
                    placeholder={isEn ? 'e.g. MP' : 'เช่น MS'}
                    className="w-full h-9 px-3 text-xs font-mono uppercase bg-white border border-slate-200/90 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {isEn ? 'Contact Person' : 'ชื่อผู้ติดต่อ'}
                  </label>
                  <input
                    type="text"
                    value={supplierForm.contactName}
                    onChange={(e) => setSupplierForm({ ...supplierForm, contactName: e.target.value })}
                    disabled={saving}
                    placeholder={isEn ? 'Contact name' : 'เช่น คุณสมชาย'}
                    className="w-full h-9 px-3 text-xs bg-white border border-slate-200/90 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {isEn ? 'Email' : 'อีเมล'}
                  </label>
                  <input
                    type="email"
                    value={supplierForm.email}
                    onChange={(e) => setSupplierForm({ ...supplierForm, email: e.target.value })}
                    disabled={saving}
                    placeholder="sales@supplier.com"
                    className="w-full h-9 px-3 text-xs bg-white border border-slate-200/90 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {isEn ? 'Phone' : 'เบอร์โทรศัพท์'}
                  </label>
                  <input
                    type="text"
                    value={supplierForm.phone}
                    onChange={(e) => setSupplierForm({ ...supplierForm, phone: e.target.value })}
                    disabled={saving}
                    placeholder="02-xxx-xxxx / 08x-xxx-xxxx"
                    className="w-full h-9 px-3 text-xs bg-white border border-slate-200/90 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {isEn ? 'Tax ID' : 'เลขประจำตัวผู้เสียภาษี'}
                  </label>
                  <input
                    type="text"
                    value={supplierForm.taxId}
                    onChange={(e) => setSupplierForm({ ...supplierForm, taxId: e.target.value })}
                    disabled={saving}
                    placeholder="01055xxxxxxxx"
                    className="w-full h-9 px-3 text-xs font-mono bg-white border border-slate-200/90 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {isEn ? 'Payment Terms' : 'เงื่อนไขชำระเงิน'}
                  </label>
                  <input
                    type="text"
                    value={supplierForm.paymentTerms}
                    onChange={(e) => setSupplierForm({ ...supplierForm, paymentTerms: e.target.value })}
                    disabled={saving}
                    placeholder={isEn ? 'e.g. Credit 30 Days' : 'เช่น เครดิต 30 วัน / เงินสด'}
                    className="w-full h-9 px-3 text-xs bg-white border border-slate-200/90 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                  />
                </div>
                {editingSupplierId && (
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      {isEn ? 'Status' : 'สถานะ'}
                    </label>
                    <select
                      value={supplierForm.status}
                      onChange={(e) =>
                        setSupplierForm({ ...supplierForm, status: e.target.value as 'active' | 'inactive' })
                      }
                      disabled={saving}
                      className="w-full h-9 px-3 text-xs bg-white border border-slate-200/90 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                    >
                      <option value="active">{isEn ? 'Active' : 'เปิดใช้งาน'}</option>
                      <option value="inactive">{isEn ? 'Inactive' : 'ปิดใช้งาน'}</option>
                    </select>
                  </div>
                )}
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {isEn ? 'Address' : 'ที่อยู่'}
                  </label>
                  <input
                    type="text"
                    value={supplierForm.address}
                    onChange={(e) => setSupplierForm({ ...supplierForm, address: e.target.value })}
                    disabled={saving}
                    placeholder={isEn ? 'Full address...' : 'ระบุที่อยู่บริษัท / ร้านค้า...'}
                    className="w-full h-9 px-3 text-xs bg-white border border-slate-200/90 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {isEn ? 'Notes' : 'หมายเหตุ'}
                  </label>
                  <input
                    type="text"
                    value={supplierForm.notes}
                    onChange={(e) => setSupplierForm({ ...supplierForm, notes: e.target.value })}
                    disabled={saving}
                    placeholder={isEn ? 'Additional notes...' : 'หมายเหตุเพิ่มเติม (เช่น ข้อมูลโอนเงินชั่วคราว)...'}
                    className="w-full h-9 px-3 text-xs bg-white border border-slate-200/90 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                  />
                </div>
              </div>

              {/* Bank Accounts Section (1 : N) */}
              <div className="pt-2 border-t border-slate-200/80 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                    <Landmark className="w-3.5 h-3.5 text-sky-600" />
                    <span>{isEn ? 'Bank Accounts' : 'บัญชีธนาคาร'}</span>
                    <span className="px-1.5 py-0.5 text-[10px] font-mono rounded-full bg-slate-100 text-slate-600">
                      {supplierForm.bankAccounts.length}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={addBankAccountRow}
                    disabled={saving}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200/80 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Plus className="w-3 h-3" />
                    <span>{isEn ? 'Add Bank Account' : 'เพิ่มบัญชีธนาคาร'}</span>
                  </button>
                </div>

                {supplierForm.bankAccounts.length === 0 ? (
                  <p className="text-[11px] text-slate-400 bg-slate-50/70 border border-dashed border-slate-200 rounded-xl px-3 py-2.5 text-center">
                    {isEn
                      ? 'No bank accounts added yet. Click "Add Bank Account" to add one or more.'
                      : 'ยังไม่ได้เพิ่มบัญชีธนาคาร กด "+ เพิ่มบัญชีธนาคาร" เพื่อเพิ่มได้หลายบัญชี'}
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {supplierForm.bankAccounts.map((acc, idx) => (
                      <div
                        key={`bank-draft-${idx}`}
                        className="p-3.5 bg-slate-50/80 border border-slate-200/80 rounded-xl space-y-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-slate-700">
                            {isEn ? `Account #${idx + 1}` : `บัญชีที่ ${idx + 1}`}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeBankAccountRow(idx)}
                            disabled={saving}
                            className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                            title={isEn ? 'Remove account' : 'ลบบัญชีนี้'}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="space-y-2.5">
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                              {isEn ? 'Account Name' : 'ชื่อบัญชี'} <span className="text-rose-500">*</span>
                            </label>
                            <input
                              type="text"
                              required
                              value={acc.bankAccountName}
                              onChange={(e) => updateBankAccountRow(idx, 'bankAccountName', e.target.value)}
                              disabled={saving}
                              placeholder={
                                isEn
                                  ? 'e.g. Marine Supply & Engineering Co., Ltd.'
                                  : 'เช่น บริษัท มารีน ซัพพลาย แอนด์ เอ็นจิเนียริ่ง จำกัด'
                              }
                              className="w-full h-9 px-3 text-xs bg-white border border-slate-200/90 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                            />
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <div>
                              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                                {isEn ? 'Bank Name' : 'ชื่อธนาคาร'}
                              </label>
                              <input
                                type="text"
                                value={acc.bankName}
                                onChange={(e) => updateBankAccountRow(idx, 'bankName', e.target.value)}
                                disabled={saving}
                                placeholder={
                                  isEn ? 'e.g. Kasikornbank (KBANK)' : 'เช่น ธนาคารกสิกรไทย (KBANK)'
                                }
                                className="w-full h-9 px-3 text-xs bg-white border border-slate-200/90 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                                {isEn ? 'Account Number' : 'เลขที่บัญชี'} <span className="text-rose-500">*</span>
                              </label>
                              <input
                                type="text"
                                required
                                value={acc.bankAccountNumber}
                                onChange={(e) => updateBankAccountRow(idx, 'bankAccountNumber', e.target.value)}
                                disabled={saving}
                                placeholder="xxx-x-xxxxx-x"
                                className="w-full h-9 px-3 text-xs font-mono bg-white border border-slate-200/90 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Linked Brands Section (M : N) */}
              <div className="pt-2 border-t border-slate-200/80 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                    <Tag className="w-3.5 h-3.5 text-sky-600" />
                    <span>{isEn ? 'Brands Supplied' : 'แบรนด์ที่ซัพพลายเออร์ดูแล'}</span>
                    <span className="px-1.5 py-0.5 text-[10px] font-mono rounded-full bg-sky-50 text-sky-700 border border-sky-200/70">
                      {supplierForm.brandIds.length}
                    </span>
                  </div>
                  {supplierForm.brandIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSupplierForm((prev) => ({ ...prev, brandIds: [] }))}
                      disabled={saving}
                      className="text-[11px] font-medium text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      {isEn ? 'Clear all' : 'ล้างทั้งหมด'}
                    </button>
                  )}
                </div>

                {supplierForm.brandIds.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {supplierForm.brandIds.map((bid) => {
                      const b = brandById.get(bid);
                      return (
                        <span
                          key={bid}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-sky-50 text-sky-700 border border-sky-200/80"
                        >
                          <span>{b?.name || bid.slice(0, 8)}</span>
                          {b?.abbreviation && <span className="font-mono opacity-70">({b.abbreviation})</span>}
                          <button
                            type="button"
                            onClick={() => toggleSupplierBrand(bid)}
                            disabled={saving}
                            className="ml-0.5 text-sky-500 hover:text-rose-600 cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      );
                    })}
                  </div>
                )}

                <div className="border border-slate-200/90 rounded-xl overflow-hidden bg-white">
                  <div className="relative border-b border-slate-100">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={brandPickerSearch}
                      onChange={(e) => setBrandPickerSearch(e.target.value)}
                      disabled={saving}
                      placeholder={isEn ? 'Search brands to link...' : 'ค้นหาชื่อแบรนด์หรือตัวย่อเพื่อเลือกผูก...'}
                      className="w-full h-8 pl-8 pr-3 text-xs bg-slate-50/60 focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div className="max-h-36 overflow-y-auto divide-y divide-slate-100">
                    {filteredPickerBrands.length === 0 ? (
                      <div className="px-3 py-4 text-center text-[11px] text-slate-400">
                        {isEn ? 'No matching brands' : 'ไม่พบแบรนด์ที่ค้นหา'}
                      </div>
                    ) : (
                      filteredPickerBrands.map((b) => {
                        const checked = supplierForm.brandIds.includes(b.id);
                        return (
                          <label
                            key={b.id}
                            className={`flex items-center justify-between gap-2 px-3 py-1.5 text-xs cursor-pointer transition-colors ${
                              checked ? 'bg-sky-50/70 text-sky-900 font-medium' : 'hover:bg-slate-50 text-slate-700'
                            }`}
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleSupplierBrand(b.id)}
                                disabled={saving}
                                className="rounded border-slate-300 text-sky-600 focus:ring-sky-500/30 cursor-pointer"
                              />
                              <span className="truncate">{b.name}</span>
                            </span>
                            {b.abbreviation && (
                              <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded shrink-0">
                                {b.abbreviation}
                              </span>
                            )}
                          </label>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="px-5 py-3.5 bg-slate-50/80 border-t border-slate-200/80 flex items-center justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setShowSupplierForm(false);
                  setEditingSupplierId(null);
                }}
                disabled={saving}
                className="px-3.5 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                {isEn ? 'Cancel' : 'ยกเลิก'}
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-xl flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-sm"
              >
                {saving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                <span>
                  {editingSupplierId
                    ? isEn ? 'Save Changes' : 'บันทึกการแก้ไข'
                    : isEn ? 'Create Supplier' : 'บันทึกซัพพลายเออร์'}
                </span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>,
    document.body,
  );
};
