import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { api } from '../lib/api';
import { useLanguage } from '../context/LanguageContext';
import type {
  InventoryBrandItem,
  InventoryCategoryItem,
  InventoryUnitItem,
} from '../types';
import {
  X,
  Database,
  Tag,
  Layers,
  Ruler,
  Plus,
  Pencil,
  Check,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

interface MasterDataModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpdated?: () => void;
}

type MasterTab = 'brands' | 'categories' | 'units';

export const MasterDataModal: React.FC<MasterDataModalProps> = ({
  isOpen,
  onClose,
  onUpdated,
}) => {
  const { language } = useLanguage();
  const isEn = language === 'en';

  const [activeTab, setActiveTab] = useState<MasterTab>('brands');
  const [brands, setBrands] = useState<InventoryBrandItem[]>([]);
  const [categories, setCategories] = useState<InventoryCategoryItem[]>([]);
  const [units, setUnits] = useState<InventoryUnitItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Add form state
  const [newName, setNewName] = useState('');
  const [newAbbr, setNewAbbr] = useState('');
  const [newCode, setNewCode] = useState('');

  // Inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editAbbr, setEditAbbr] = useState('');
  const [editCode, setEditCode] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const meta = await api.getInventoryMeta();
      setBrands(meta.brands);
      setCategories(meta.categories);
      setUnits(meta.units);
    } catch (err) {
      setError(err instanceof Error ? err.message : isEn ? 'Failed to load master data' : 'โหลดข้อมูลหลักไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  }, [isEn]);

  useEffect(() => {
    if (isOpen) {
      setError(null);
      setSuccessMsg(null);
      setEditingId(null);
      setNewName('');
      setNewAbbr('');
      setNewCode('');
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
  }, [activeTab]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving) {
        if (editingId) {
          setEditingId(null);
          setError(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, saving, editingId, onClose]);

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
        if (!newAbbr.trim()) {
          setError(isEn ? 'Abbreviation is required (e.g. MRC).' : 'กรุณาระบุตัวย่อแบรนด์ (เช่น MRC)');
          return;
        }
        await api.createBrand({ name: newName, abbreviation: newAbbr });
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
        await api.createCategory({ name: newName, abbreviation: newAbbr, code: newCode });
        setSuccessMsg(isEn ? 'Category created successfully.' : 'เพิ่มหมวดหมู่เรียบร้อยแล้ว');
      } else {
        await api.createUnit({
          name: newName.trim(),
          abbreviation: newAbbr.trim() || newName.trim(),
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
        await api.updateBrand(editingId, {
          name: editName,
          abbreviation: editAbbr.trim() || undefined,
        });
      } else if (activeTab === 'categories') {
        await api.updateCategory(editingId, {
          name: editName,
          abbreviation: editAbbr.trim() || undefined,
          code: editCode.trim() || undefined,
        });
      } else {
        await api.updateUnit(editingId, {
          name: editName,
          abbreviation: editAbbr.trim() || undefined,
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

  const tabs: Array<{ id: MasterTab; label: string; count: number; icon: React.ReactNode }> = [
    { id: 'brands', label: isEn ? 'Brands' : 'ยี่ห้อ / แบรนด์', count: brands.length, icon: <Tag className="w-3.5 h-3.5" /> },
    { id: 'categories', label: isEn ? 'Categories' : 'หมวดหมู่สินค้า', count: categories.length, icon: <Layers className="w-3.5 h-3.5" /> },
    { id: 'units', label: isEn ? 'Units' : 'หน่วยนับ', count: units.length, icon: <Ruler className="w-3.5 h-3.5" /> },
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
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200/90 ring-1 ring-slate-900/5 w-full max-w-2xl overflow-hidden flex flex-col max-h-[88vh] animate-scale-up">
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
                  ? 'Add or edit Brands, Categories, and Units directly on the central database'
                  : 'เพิ่มและแก้ไข ยี่ห้อ/แบรนด์ หมวดหมู่สินค้า และหน่วยนับ บนระบบกลางโดยตรง'}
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
        <div className="px-6 pt-3 bg-slate-50/70 border-b border-slate-200/80 flex items-center gap-2 shrink-0">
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

          {/* Create Form */}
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
                value={newAbbr}
                onChange={(e) => setNewAbbr(e.target.value)}
                disabled={saving}
                placeholder={
                  activeTab === 'brands'
                    ? isEn ? 'Abbr * (e.g. MRC)' : 'ตัวย่อ * (เช่น MRC)'
                    : activeTab === 'categories'
                    ? isEn ? 'Abbr * (e.g. CLN)' : 'ตัวย่อ * (เช่น CLN)'
                    : isEn ? 'Abbr (e.g. PCS)' : 'ตัวย่อ (เช่น PCS)'
                }
                className={`${activeTab === 'categories' ? 'sm:col-span-3' : 'sm:col-span-3'} h-9 px-3 text-xs font-mono bg-white border border-slate-200/90 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500`}
              />
              {activeTab === 'categories' && (
                <input
                  type="text"
                  required
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  disabled={saving}
                  placeholder={isEn ? 'Code * (e.g. 09)' : 'รหัส * (เช่น 09)'}
                  className="sm:col-span-2 h-9 px-3 text-xs font-mono bg-white border border-slate-200/90 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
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
                              value={editAbbr}
                              onChange={(e) => setEditAbbr(e.target.value)}
                              className="w-full h-8 px-2 text-xs font-mono bg-white border border-sky-400 rounded-md focus:outline-none"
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
                                onChange={(e) => setEditCode(e.target.value)}
                                className="w-full h-8 px-2 text-xs font-mono bg-white border border-sky-400 rounded-md focus:outline-none"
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
    </div>,
    document.body,
  );
};
