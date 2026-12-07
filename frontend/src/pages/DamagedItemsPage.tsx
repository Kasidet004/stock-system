import React, { useState, useEffect, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import type { DamagedItemRecord, DamagedItemDetail } from '../types';
import {
  ShieldAlert,
  RefreshCw,
  Search,
  Eye,
  CheckCircle2,
  Ban,
  Clock,
  AlertCircle,
  X,
  History,
  Package,
  ArrowRight,
  Lock,
} from 'lucide-react';

interface DamagedItemsPageProps {
  onStatusChanged?: () => void;
}

export const DamagedItemsPage: React.FC<DamagedItemsPageProps> = ({ onStatusChanged }) => {
  const { hasPermission } = useAuth();
  const { locale } = useLanguage();
  const { showToast } = useToast();
  const isEn = locale.startsWith('en');
  const canManage = hasPermission('damaged_items.manage');

  const [items, setItems] = useState<DamagedItemRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'damaged' | 'good' | 'deactivated'>('all');

  const [selectedDetail, setSelectedDetail] = useState<DamagedItemDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<'mark-good' | 'deactivate' | null>(null);
  const [submittingAction, setSubmittingAction] = useState(false);

  const loadReqIdRef = useRef(0);
  const detailReqIdRef = useRef(0);

  const loadItems = useCallback(async () => {
    const reqId = ++loadReqIdRef.current;
    setLoading(true);
    setError(null);
    try {
      const list = await api.listDamagedItems();
      if (loadReqIdRef.current !== reqId) return;
      setItems(list);
    } catch (err) {
      if (loadReqIdRef.current !== reqId) return;
      setError(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Failed to load damaged items'
            : 'โหลดรายการสินค้าชำรุดไม่สำเร็จ',
      );
    } finally {
      if (loadReqIdRef.current === reqId) {
        setLoading(false);
      }
    }
  }, [isEn]);

  useEffect(() => {
    void loadItems();
  }, [loadItems]);

  const closeDetailModal = useCallback(() => {
    if (submittingAction) return;
    detailReqIdRef.current += 1;
    setSelectedDetail(null);
    setLoadingDetail(false);
    setDetailError(null);
    setConfirmAction(null);
  }, [submittingAction]);

  useEffect(() => {
    if (!loadingDetail && !selectedDetail) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (confirmAction && !submittingAction) {
          setConfirmAction(null);
        } else {
          closeDetailModal();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [loadingDetail, selectedDetail, confirmAction, submittingAction, closeDetailModal]);

  const handleOpenDetail = async (rec: DamagedItemRecord) => {
    const reqId = ++detailReqIdRef.current;
    setLoadingDetail(true);
    setDetailError(null);
    setConfirmAction(null);
    try {
      const detail = await api.getDamagedItemDetail(rec.id);
      if (detailReqIdRef.current !== reqId) return;
      setSelectedDetail(detail);
    } catch (err) {
      if (detailReqIdRef.current !== reqId) return;
      // Fallback to list record if GET /:id fails so user can still inspect remark & metadata
      setSelectedDetail({ ...rec, history: [] });
      setDetailError(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Could not load status history'
            : 'ไม่สามารถโหลดประวัติสถานะเพิ่มเติมได้',
      );
    } finally {
      if (detailReqIdRef.current === reqId) {
        setLoadingDetail(false);
      }
    }
  };

  const handleConfirmTransition = async () => {
    if (!selectedDetail || !confirmAction || submittingAction || !canManage) return;
    setSubmittingAction(true);
    setDetailError(null);
    try {
      if (confirmAction === 'mark-good') {
        await api.markDamagedItemGood(selectedDetail.id);
        showToast({
          type: 'success',
          title: isEn ? 'Restored to Stock' : 'คืนเข้าสต็อกสำเร็จ',
          description: isEn
            ? `${selectedDetail.partName} (${selectedDetail.quantity}) has been marked good and credited back to stock.`
            : `${selectedDetail.partName} (${selectedDetail.quantity}) ถูกเปลี่ยนเป็นสภาพดีและคืนเข้าสต็อกแล้ว`,
        });
      } else {
        await api.deactivateDamagedItem(selectedDetail.id);
        showToast({
          type: 'success',
          title: isEn ? 'Permanently Deactivated' : 'ตัดจำหน่ายถาวรสำเร็จ',
          description: isEn
            ? `${selectedDetail.partName} (${selectedDetail.quantity}) has been permanently deactivated.`
            : `${selectedDetail.partName} (${selectedDetail.quantity}) ถูกตัดจำหน่ายถาวรเรียบร้อยแล้ว`,
        });
      }

      setConfirmAction(null);
      onStatusChanged?.();
      await loadItems();
      try {
        const refreshed = await api.getDamagedItemDetail(selectedDetail.id);
        setSelectedDetail(refreshed);
      } catch {
        setSelectedDetail((prev) =>
          prev
            ? {
                ...prev,
                status: confirmAction === 'mark-good' ? 'good' : 'deactivated',
              }
            : null,
        );
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : isEn
            ? 'Failed to update damaged item status'
            : 'อัปเดตสถานะสินค้าชำรุดไม่สำเร็จ';
      setDetailError(msg);
      setConfirmAction(null);
      showToast({
        type: 'error',
        title: isEn ? 'Action Failed' : 'ดำเนินการไม่สำเร็จ',
        description: msg,
      });
    } finally {
      setSubmittingAction(false);
    }
  };

  const renderStatusBadge = (status: string) => {
    const s = status.toLowerCase();
    if (s === 'good') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
          <CheckCircle2 className="w-3 h-3" />
          <span>{isEn ? 'Restored (Good)' : 'คืนเข้าสต็อกแล้ว'}</span>
        </span>
      );
    }
    if (s === 'deactivated') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200/80">
          <Ban className="w-3 h-3" />
          <span>{isEn ? 'Deactivated' : 'ตัดจำหน่ายถาวร'}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200/80">
        <ShieldAlert className="w-3 h-3" />
        <span>{isEn ? 'Quarantined (Damaged)' : 'กักกัน (ชำรุด)'}</span>
      </span>
    );
  };

  const formatStatusLabel = (status: string | null) => {
    if (!status) return isEn ? 'Created' : 'รับเข้ากักกัน';
    const s = status.toLowerCase();
    if (s === 'good') return isEn ? 'Good (Restored)' : 'สภาพดี (คืนเข้าสต็อก)';
    if (s === 'deactivated') return isEn ? 'Deactivated' : 'ตัดจำหน่ายถาวร';
    return isEn ? 'Damaged' : 'ชำรุด (กักกัน)';
  };

  const filteredItems = items.filter((item) => {
    if (statusFilter !== 'all' && item.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return (
        item.partName.toLowerCase().includes(q) ||
        item.partNo.toLowerCase().includes(q) ||
        item.lotNo.toLowerCase().includes(q) ||
        item.remark.toLowerCase().includes(q) ||
        item.createdByName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const totalCount = items.length;
  const damagedCount = items.filter((x) => x.status === 'damaged').length;
  const restoredCount = items.filter((x) => x.status === 'good').length;
  const deactivatedCount = items.filter((x) => x.status === 'deactivated').length;

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-white border border-slate-200/90 text-amber-600 shadow-sm flex items-center justify-center shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight font-display">
              {isEn ? 'Damaged Items Quarantine' : 'จัดการสินค้าชำรุด (Damaged Items)'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              {isEn
                ? 'Inspect returned damaged items, restore repaired stock, or permanently deactivate unsalvageable items.'
                : 'ตรวจสอบพัสดุชำรุดจากการรับคืน เพื่อคืนเข้าสต็อกหลังซ่อมแซมหรือตัดจำหน่ายถาวร'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void loadItems()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-600 text-xs sm:text-sm font-medium rounded-lg border border-slate-200/90 shadow-sm transition-all cursor-pointer self-start sm:self-auto disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>{isEn ? 'Refresh' : 'รีเฟรช'}</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="text-xs font-semibold text-slate-500">
            {isEn ? 'Total Records' : 'รายการทั้งหมด'}
          </div>
          <div className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-1">
            {totalCount}
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-amber-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="text-xs font-semibold text-amber-700">
            {isEn ? 'Pending Quarantine' : 'รอตรวจสอบ (ชำรุด)'}
          </div>
          <div className="text-2xl font-bold text-amber-600 font-mono tabular-nums mt-1">
            {damagedCount}
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-emerald-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="text-xs font-semibold text-emerald-700">
            {isEn ? 'Restored to Stock' : 'คืนเข้าสต็อกแล้ว'}
          </div>
          <div className="text-2xl font-bold text-emerald-600 font-mono tabular-nums mt-1">
            {restoredCount}
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-rose-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="text-xs font-semibold text-rose-700">
            {isEn ? 'Deactivated' : 'ตัดจำหน่ายถาวร'}
          </div>
          <div className="text-2xl font-bold text-rose-600 font-mono tabular-nums mt-1">
            {deactivatedCount}
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filter Bar & Table */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        <div className="p-4 border-b border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                isEn
                  ? 'Search item, SKU, lot, remark...'
                  : 'ค้นหาชื่อสินค้า, รหัสสินค้า, ล็อต, อาการชำรุด...'
              }
              className="w-full h-9 pl-9 pr-3 text-xs sm:text-sm bg-white border border-slate-200/90 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-slate-800 placeholder-slate-400"
            />
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {(
              [
                { id: 'all', label: isEn ? 'All' : 'ทั้งหมด' },
                { id: 'damaged', label: isEn ? 'Damaged' : 'กักกัน (ชำรุด)' },
                { id: 'good', label: isEn ? 'Restored' : 'คืนเข้าสต็อก' },
                { id: 'deactivated', label: isEn ? 'Deactivated' : 'ตัดจำหน่าย' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setStatusFilter(opt.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  statusFilter === opt.id
                    ? 'bg-[#0B192C] text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200/90 hover:bg-slate-50'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm text-slate-600">
            <thead className="bg-slate-50/90 border-b border-slate-200/80 text-xs uppercase font-semibold text-slate-500 tracking-wider">
              <tr>
                <th className="px-5 py-3.5">{isEn ? 'Item / Lot' : 'สินค้า / ล็อต'}</th>
                <th className="px-4 py-3.5 text-right">{isEn ? 'Qty' : 'จำนวน'}</th>
                <th className="px-4 py-3.5">{isEn ? 'Damage Remark' : 'อาการชำรุด / หมายเหตุ'}</th>
                <th className="px-4 py-3.5 text-center">{isEn ? 'Status' : 'สถานะ'}</th>
                <th className="px-4 py-3.5">{isEn ? 'Recorded By' : 'ผู้บันทึก / วันที่'}</th>
                <th className="px-5 py-3.5 text-right">{isEn ? 'Action' : 'จัดการ'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading && items.length === 0 ? (
                [0, 1, 2, 3].map((row) => (
                  <tr key={row}>
                    <td className="px-5 py-4"><div className="h-4 w-44 skeleton" /></td>
                    <td className="px-4 py-4"><div className="h-4 w-12 ml-auto skeleton" /></td>
                    <td className="px-4 py-4"><div className="h-4 w-56 skeleton" /></td>
                    <td className="px-4 py-4"><div className="h-6 w-24 mx-auto rounded-full skeleton" /></td>
                    <td className="px-4 py-4"><div className="h-4 w-28 skeleton" /></td>
                    <td className="px-5 py-4"><div className="h-7 w-20 ml-auto skeleton" /></td>
                  </tr>
                ))
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center">
                        <Package className="w-6 h-6" />
                      </div>
                      <span className="text-sm font-semibold text-slate-600">
                        {isEn ? 'No damaged items found' : 'ไม่พบรายการสินค้าชำรุดในสถานะนี้'}
                      </span>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-slate-900 text-xs sm:text-sm">{item.partName}</div>
                      <div className="text-[11px] font-mono text-slate-400 mt-0.5 flex items-center gap-2">
                        <span>{item.partNo}</span>
                        <span>•</span>
                        <span>{item.lotNo}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono font-bold text-slate-900 tabular-nums whitespace-nowrap">
                      {Number(item.quantity).toLocaleString(locale)}
                    </td>
                    <td className="px-4 py-3.5 max-w-xs">
                      <p className="text-xs text-slate-700 line-clamp-2 leading-relaxed">
                        {item.remark || '-'}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-center whitespace-nowrap">
                      {renderStatusBadge(item.status)}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="text-xs font-semibold text-slate-700">{item.createdByName}</div>
                      <div className="text-[11px] font-mono text-slate-400 tabular-nums">
                        {new Date(item.createdAt).toLocaleString(locale, {
                          dateStyle: 'short',
                          timeStyle: 'short',
                        })}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => void handleOpenDetail(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold text-xs cursor-pointer transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{isEn ? 'Inspect' : 'ดู / จัดการ'}</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail & Action Modal */}
      {(loadingDetail || selectedDetail) &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            onClick={(e) => {
              if (e.target === e.currentTarget) closeDetailModal();
            }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px] animate-fadeIn"
          >
            <div className="bg-white rounded-2xl shadow-2xl border border-slate-200/90 ring-1 ring-slate-900/5 w-full max-w-2xl overflow-hidden flex flex-col max-h-[88vh] animate-scale-up">
              <div className="h-0.5 w-full bg-amber-500 shrink-0" />

              {/* Header */}
              <div className="px-5 py-4 bg-slate-50/90 border-b border-slate-200/80 flex items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="font-bold text-sm sm:text-base text-slate-900 truncate">
                    {selectedDetail?.partName || (isEn ? 'Loading...' : 'กำลังโหลด...')}
                  </span>
                  {selectedDetail && renderStatusBadge(selectedDetail.status)}
                </div>
                <button
                  type="button"
                  onClick={closeDetailModal}
                  disabled={submittingAction}
                  aria-label="Close detail"
                  className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Body */}
              {loadingDetail ? (
                <div className="p-12 text-center text-xs text-slate-400">
                  <RefreshCw className="w-5 h-5 animate-spin inline mr-2 text-amber-600" />
                  {isEn ? 'Loading damaged item details...' : 'กำลังโหลดรายละเอียดสินค้าชำรุด...'}
                </div>
              ) : selectedDetail ? (
                <>
                  <div className="p-5 space-y-4 overflow-y-auto flex-1">
                    {detailError && (
                      <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                        <span>{detailError}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/70">
                      <div>
                        <span className="text-slate-500">{isEn ? 'Part No:' : 'รหัสสินค้า:'}</span>
                        <div className="font-mono font-semibold text-slate-800 mt-0.5">{selectedDetail.partNo}</div>
                      </div>
                      <div>
                        <span className="text-slate-500">{isEn ? 'Lot:' : 'ล็อตสินค้า:'}</span>
                        <div className="font-mono font-semibold text-slate-800 mt-0.5">{selectedDetail.lotNo}</div>
                      </div>
                      <div>
                        <span className="text-slate-500">{isEn ? 'Quantity:' : 'จำนวน:'}</span>
                        <div className="font-mono font-bold text-amber-700 mt-0.5 tabular-nums">
                          {Number(selectedDetail.quantity).toLocaleString(locale)}
                        </div>
                      </div>
                      <div>
                        <span className="text-slate-500">{isEn ? 'Approved By:' : 'ผู้อนุมัติรับคืน:'}</span>
                        <div className="font-semibold text-slate-800 mt-0.5">{selectedDetail.createdByName}</div>
                      </div>
                    </div>

                    {/* Prominent Damage Remark */}
                    <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80 text-xs space-y-1">
                      <div className="font-bold text-amber-900 flex items-center gap-1.5">
                        <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
                        <span>{isEn ? 'Damage Remark' : 'รายละเอียดอาการชำรุด'}</span>
                      </div>
                      <p className="text-amber-950 leading-relaxed whitespace-pre-wrap">
                        {selectedDetail.remark || '-'}
                      </p>
                    </div>

                    {/* Status History Timeline */}
                    <div className="space-y-2">
                      <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                        <History className="w-3.5 h-3.5 text-slate-500" />
                        <span>{isEn ? 'Status History' : 'ประวัติการเปลี่ยนสถานะ'}</span>
                      </div>
                      {selectedDetail.history.length === 0 ? (
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs text-slate-500 flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>
                            {isEn
                              ? `Recorded on ${new Date(selectedDetail.createdAt).toLocaleString(locale)}`
                              : `บันทึกเข้ากักกันเมื่อ ${new Date(selectedDetail.createdAt).toLocaleString(locale)}`}
                          </span>
                        </div>
                      ) : (
                        <div className="border border-slate-200/80 rounded-xl divide-y divide-slate-100 overflow-hidden">
                          {selectedDetail.history.map((h) => (
                            <div key={h.id} className="px-3.5 py-2.5 text-xs flex items-center justify-between gap-2 bg-white">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-medium text-slate-500">
                                  {formatStatusLabel(h.fromStatus)}
                                </span>
                                <ArrowRight className="w-3 h-3 text-slate-400" />
                                <span className="font-bold text-slate-900">
                                  {formatStatusLabel(h.toStatus)}
                                </span>
                                {h.changedByName && (
                                  <span className="text-slate-400">• {h.changedByName}</span>
                                )}
                              </div>
                              <span className="font-mono text-[11px] text-slate-400 shrink-0 tabular-nums">
                                {new Date(h.changedAt).toLocaleString(locale, {
                                  dateStyle: 'short',
                                  timeStyle: 'short',
                                })}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Inline Confirmation Box */}
                    {confirmAction && (
                      <div
                        className={`p-4 rounded-xl border text-xs space-y-3 animate-fadeIn ${
                          confirmAction === 'mark-good'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                            : 'bg-rose-50 border-rose-200 text-rose-950'
                        }`}
                      >
                        <div className="font-bold text-sm">
                          {confirmAction === 'mark-good'
                            ? isEn
                              ? 'Confirm Restore to Stock?'
                              : 'ยืนยันการคืนสินค้ากลับเข้าสต็อก?'
                            : isEn
                              ? 'Confirm Permanent Deactivation?'
                              : 'ยืนยันการตัดจำหน่ายถาวร?'}
                        </div>
                        <p className="leading-relaxed">
                          {confirmAction === 'mark-good'
                            ? isEn
                              ? `This will mark ${selectedDetail.quantity} unit(s) of "${selectedDetail.partName}" as Good and post a stock credit back into inventory.`
                              : `ระบบจะเปลี่ยนสถานะ "${selectedDetail.partName}" จำนวน ${selectedDetail.quantity} หน่วยเป็นสภาพดี และคืนยอดเข้าสต็อกพร้อมใช้งานทันที`
                            : isEn
                              ? `This will permanently deactivate ${selectedDetail.quantity} unit(s) of "${selectedDetail.partName}". No stock will be restored and this action cannot be undone.`
                              : `ระบบจะตัดจำหน่าย "${selectedDetail.partName}" จำนวน ${selectedDetail.quantity} หน่วยแบบถาวร (ไม่คืนเข้าสต็อก และไม่สามารถย้อนกลับได้)`}
                        </p>
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            disabled={submittingAction}
                            onClick={() => setConfirmAction(null)}
                            className="px-3.5 py-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold cursor-pointer disabled:opacity-50"
                          >
                            {isEn ? 'Cancel' : 'ยกเลิก'}
                          </button>
                          <button
                            type="button"
                            disabled={submittingAction}
                            onClick={() => void handleConfirmTransition()}
                            className={`px-4 py-1.5 rounded-lg text-white font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 ${
                              confirmAction === 'mark-good'
                                ? 'bg-emerald-600 hover:bg-emerald-700'
                                : 'bg-rose-600 hover:bg-rose-700'
                            }`}
                          >
                            {submittingAction && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                            <span>
                              {confirmAction === 'mark-good'
                                ? isEn
                                  ? 'Confirm Mark Good'
                                  : 'ยืนยันคืนเข้าสต็อก'
                                : isEn
                                  ? 'Confirm Deactivate'
                                  : 'ยืนยันตัดจำหน่ายถาวร'}
                            </span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="px-5 py-3.5 bg-slate-50/80 border-t border-slate-200/80 flex items-center justify-between gap-2.5 shrink-0">
                    <div>
                      {selectedDetail.status === 'damaged' && !canManage && (
                        <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                          <Lock className="w-3.5 h-3.5" />
                          <span>
                            {isEn
                              ? 'Requires damaged_items.manage permission'
                              : 'ต้องมีสิทธิ์ damaged_items.manage เพื่อเปลี่ยนสถานะ'}
                          </span>
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={closeDetailModal}
                        disabled={submittingAction}
                        className="px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-50"
                      >
                        {isEn ? 'Close' : 'ปิดหน้าต่าง'}
                      </button>

                      {selectedDetail.status === 'damaged' && canManage && !confirmAction && (
                        <>
                          <button
                            type="button"
                            disabled={submittingAction}
                            onClick={() => setConfirmAction('deactivate')}
                            className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs sm:text-sm font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                          >
                            <Ban className="w-4 h-4" />
                            <span>{isEn ? 'Deactivate' : 'ตัดจำหน่ายถาวร'}</span>
                          </button>
                          <button
                            type="button"
                            disabled={submittingAction}
                            onClick={() => setConfirmAction('mark-good')}
                            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>{isEn ? 'Mark Good (Restore)' : 'คืนเข้าสต็อก (สภาพดี)'}</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </>
              ) : null}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
};
