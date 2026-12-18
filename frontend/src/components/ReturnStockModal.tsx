import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { api } from '../lib/api';
import { ImageUploadField } from './ImageUploadField';
import { UnsavedChangesDialog } from './UnsavedChangesDialog';
import type { PendingRequisitionSummary } from '../types';
import { useLanguage } from '../context/LanguageContext';
import {
  X,
  RotateCcw,
  AlertCircle,
  CheckCircle2,
  Calendar,
  User,
  Clock,
  Layers,
  FileCheck2,
} from 'lucide-react';

interface ReturnStockModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

function sanitizeDecimal(raw: string, maxDecimals = 3): string {
  const cleaned = raw.replace(/[^0-9.]/g, '');
  const parts = cleaned.split('.');
  if (parts.length <= 1) return parts[0];
  return `${parts[0]}.${parts.slice(1).join('').slice(0, maxDecimals)}`;
}

export const ReturnStockModal: React.FC<ReturnStockModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { t, locale } = useLanguage();
  const isEn = locale.startsWith('en');
  const [pendingReqs, setPendingReqs] = useState<PendingRequisitionSummary[]>([]);
  const [loadingReqs, setLoadingReqs] = useState(false);
  const [selectedReqId, setSelectedReqId] = useState<string>('');
  const [selectedReq, setSelectedReq] = useState<PendingRequisitionSummary | null>(null);

  const getLocalTodayStr = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  // Form inputs
  const [returnerName, setReturnerName] = useState<string>('');
  const [actualReturnDate, setActualReturnDate] = useState<string>(getLocalTodayStr);
  const [evidencePhotoUrl, setEvidencePhotoUrl] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  // Per-item return amounts and conditions
  const [returnItemsState, setReturnItemsState] = useState<
    Record<string, { quantity: string; condition: 'good' | 'damaged' | 'lost'; notes: string }>
  >({});

  const [submitting, setSubmitting] = useState(false);
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successResult, setSuccessResult] = useState<{
    returnNo: string;
    daysText: string;
    isOverdue: boolean;
    requisitionStatus: string;
  } | null>(null);

  // Load pending requisitions on open
  useEffect(() => {
    if (isOpen) {
      setLoadingReqs(true);
      setError(null);
      setSuccessResult(null);
      setActualReturnDate(getLocalTodayStr());
      setEvidencePhotoUrl('');
      setNotes('');
      api.getPendingRequisitions()
        .then((res) => {
          setPendingReqs(res.requisitions);
          if (res.requisitions.length > 0) {
            handleSelectRequisition(res.requisitions[0].id, res.requisitions);
          } else {
            setSelectedReq(null);
            setSelectedReqId('');
            setReturnerName('');
            setReturnItemsState({});
          }
        })
        .catch((err) => setError(err instanceof Error ? err.message : t.returnErrLoadReqs))
        .finally(() => setLoadingReqs(false));
    }
  }, [isOpen]);

  const handleSelectRequisition = (id: string, list = pendingReqs) => {
    setSelectedReqId(id);
    const found = list.find((r) => r.id === id) || null;
    setSelectedReq(found);
    if (found) {
      setReturnerName(found.borrowerName);
      // Initialize return quantities
      const initial: Record<string, { quantity: string; condition: 'good' | 'damaged' | 'lost'; notes: string }> = {};
      found.items.forEach((item) => {
        const remaining = Number(item.remainingQuantity);
        initial[item.id] = {
          quantity: remaining > 0 ? String(remaining) : '0',
          condition: 'good',
          notes: '',
        };
      });
      setReturnItemsState(initial);
    }
  };

  const handleQuantityChange = (itemId: string, val: string) => {
    setReturnItemsState((prev) => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        quantity: val,
      },
    }));
  };

  const handleQuickAllReturned = (itemId: string, remaining: number) => {
    setReturnItemsState((prev) => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        quantity: String(remaining),
      },
    }));
  };

  const handleConditionChange = (itemId: string, cond: 'good' | 'damaged' | 'lost') => {
    setReturnItemsState((prev) => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        condition: cond,
      },
    }));
  };

  const handleLineRemarkChange = (itemId: string, val: string) => {
    setReturnItemsState((prev) => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        notes: val,
      },
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || successResult) return;
    if (!selectedReq) {
      setError(t.returnErrSelectReq);
      return;
    }
    if (!returnerName.trim()) {
      setError(t.returnErrReturnerRequired);
      return;
    }
    const resolvedReturner = returnerName.trim();

    const itemsToReturn: Array<{
      requisitionItemId: string;
      quantity: number;
      quantityReturned: number;
      quantityConsumed: number;
      condition: 'good' | 'damaged' | 'lost';
      remark?: string;
      notes?: string;
    }> = [];

    const isEn = locale.startsWith('en');

    for (const item of selectedReq.items) {
      const state = returnItemsState[item.id];
      if (!state) continue;
      const returnQty = Number(state.quantity || 0);

      if (isNaN(returnQty) || returnQty < 0) {
        setError(`${t.returnErrNegativeQty} ("${item.partName}")`);
        return;
      }

      if (returnQty > 0) {
        const maxRemaining = Number(item.remainingQuantity);
        if (returnQty > maxRemaining) {
          setError(
            `${t.returnErrExceedRemaining} (${returnQty} > ${maxRemaining} ${t.unitPieces}: "${item.partName}")`,
          );
          return;
        }
        if (state.condition === 'damaged' && !state.notes.trim()) {
          setError(
            isEn
              ? `Please enter a damage remark for "${item.partName}" (required when condition is Damaged).`
              : `กรุณาระบุอาการชำรุด/หมายเหตุสำหรับ "${item.partName}" (บังคับกรอกเมื่อเลือกสภาพชำรุด)`,
          );
          return;
        }
        itemsToReturn.push({
          requisitionItemId: item.id,
          quantity: returnQty,
          quantityReturned: returnQty,
          quantityConsumed: 0,
          condition: state.condition,
          remark: state.notes.trim() || undefined,
          notes: state.notes.trim() || undefined,
        });
      }
    }

    if (itemsToReturn.length === 0) {
      setError(t.returnErrNoItemQty);
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const safeActualReturnDate =
        /^\d{4}-\d{2}-\d{2}$/.test(actualReturnDate.trim())
          ? actualReturnDate.trim()
          : undefined;
      const res = await api.recordReturn({
        requisitionId: selectedReq.id,
        returnerName: resolvedReturner,
        actualReturnDate: safeActualReturnDate,
        evidencePhotoUrl: evidencePhotoUrl.trim() || undefined,
        notes: notes.trim() || undefined,
        items: itemsToReturn,
      });

      const allItemsReturned = selectedReq.items.every((item) => {
        const remaining = Number(item.remainingQuantity);
        const returnedNow =
          itemsToReturn.find((x) => x.requisitionItemId === item.id)?.quantityReturned ?? 0;
        if (item.returnPolicy === 'container_only' && returnedNow > 0) return true;
        return Number((remaining - returnedNow).toFixed(3)) <= 0;
      });

      setSuccessResult({
        returnNo: res.result.returnNo,
        daysText: res.result.daysText,
        isOverdue: res.result.isOverdue,
        requisitionStatus: allItemsReturned ? 'completed' : 'partial',
      });

      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.returnErrFallback);
    } finally {
      setSubmitting(false);
    }
  };

  const isDirty =
    !successResult &&
    (Boolean(notes.trim()) ||
      Boolean(evidencePhotoUrl.trim()) ||
      Object.values(returnItemsState).some(
        (st) => st.condition !== 'good' || Boolean(st.notes.trim()),
      ));

  const requestClose = () => {
    if (submitting) return;
    if (isDirty) {
      setShowDiscardConfirm(true);
    } else {
      onClose();
    }
  };

  useEffect(() => {
    if (!isOpen) setShowDiscardConfirm(false);
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting && !showDiscardConfirm) {
        if (isDirty) {
          setShowDiscardConfirm(true);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, submitting, showDiscardConfirm, isDirty, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) requestClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/50 backdrop-blur-[2px] animate-fadeIn"
    >
      <div className="relative w-full max-w-[1180px] bg-white rounded-xl shadow-2xl border border-slate-200/90 ring-1 ring-slate-900/5 overflow-hidden flex flex-col max-h-[90vh] animate-scale-up">
        <div className="h-0.5 w-full bg-[#0B192C] shrink-0" />
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200/80 bg-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-sky-50 border border-sky-200/70 text-sky-700 rounded-xl flex items-center justify-center shrink-0">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                {t.returnModalTitle}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {t.returnModalSubtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={requestClose}
            disabled={submitting}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer disabled:opacity-40"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-rose-700 text-xs sm:text-sm animate-shake">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
              <span className="font-medium">{error}</span>
            </div>
          )}

          {successResult ? (
            <div
              className={`p-6 rounded-2xl text-center space-y-4 animate-fadeIn border ${
                successResult.requisitionStatus === 'pending_approval'
                  ? 'bg-amber-50/80 border-amber-200'
                  : 'bg-emerald-50 border-emerald-200'
              }`}
            >
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto ${
                  successResult.requisitionStatus === 'pending_approval'
                    ? 'bg-amber-100 text-amber-600'
                    : 'bg-emerald-100 text-emerald-600'
                }`}
              >
                {successResult.requisitionStatus === 'pending_approval' ? (
                  <Clock className="w-6 h-6" />
                ) : (
                  <CheckCircle2 className="w-6 h-6" />
                )}
              </div>
              <div>
                <h3
                  className={`text-lg font-bold ${
                    successResult.requisitionStatus === 'pending_approval'
                      ? 'text-amber-900'
                      : 'text-emerald-900'
                  }`}
                >
                  {successResult.requisitionStatus === 'pending_approval'
                    ? isEn
                      ? 'Return Request Submitted (Pending Approval)'
                      : 'ส่งคำขอรับคืนเรียบร้อยแล้ว (รออนุมัติ)'
                    : t.returnSuccessTitle}
                </h3>
                <p
                  className={`text-sm mt-1 ${
                    successResult.requisitionStatus === 'pending_approval'
                      ? 'text-amber-800'
                      : 'text-emerald-700'
                  }`}
                >
                  {t.returnDocNo}: <strong className="font-mono">{successResult.returnNo}</strong>
                </p>
                {successResult.requisitionStatus === 'pending_approval' && (
                  <p className="text-xs text-amber-700 mt-1.5 max-w-md mx-auto">
                    {isEn
                      ? 'Self-approval is restricted by policy. Please have another approver approve this return in the Approvals Center.'
                      : 'ระบบไม่อนุญาตให้ผู้สร้างใบคืนกดอนุมัติเอง กรุณาให้ผู้ดูแลท่านอื่นเข้าไปกดอนุมัติที่หน้า "ศูนย์อนุมัติคำขอฯ"'}
                  </p>
                )}
                <div
                  className={`mt-3 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-white shadow-sm border ${
                    successResult.requisitionStatus === 'pending_approval'
                      ? 'border-amber-200'
                      : 'border-emerald-200'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  <span className={successResult.isOverdue ? 'text-rose-600 font-bold' : 'text-emerald-600'}>
                    {successResult.daysText || (isEn ? 'Recorded' : 'บันทึกแล้ว')}
                  </span>
                  <span className="text-slate-300">|</span>
                  <span className="text-slate-700">
                    {successResult.requisitionStatus === 'pending_approval'
                      ? isEn
                        ? 'Pending Approval'
                        : 'รอผู้อนุมัติตรวจสอบ'
                      : successResult.requisitionStatus === 'completed'
                        ? t.returnStatusAllCompleted
                        : t.returnStatusPartial}
                  </span>
                </div>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className={`px-6 py-2 text-white font-semibold text-sm rounded-xl shadow-sm transition-colors cursor-pointer ${
                    successResult.requisitionStatus === 'pending_approval'
                      ? 'bg-amber-600 hover:bg-amber-700'
                      : 'bg-emerald-600 hover:bg-emerald-700'
                  }`}
                >
                  {t.returnCloseWindow}
                </button>
              </div>
            </div>
          ) : (
            <form id="return-form" onSubmit={handleSubmit} className="space-y-6">
              {/* Select Requisition */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <FileCheck2 className="w-3.5 h-3.5 text-sky-600" />
                  <span>{t.returnSelectRequisition}</span> <span className="text-rose-500">*</span>
                </label>
                {loadingReqs ? (
                  <div className="p-3 text-center text-sm text-slate-500">{t.returnLoadingReqs}</div>
                ) : pendingReqs.length === 0 ? (
                  <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-sm">
                    {t.returnNoPendingReqs}
                  </div>
                ) : (
                  <select
                    value={selectedReqId}
                    onChange={(e) => handleSelectRequisition(e.target.value)}
                    className="w-full h-10 px-3.5 text-sm bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 text-slate-800 transition-all"
                  >
                    {pendingReqs.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.requisitionNo} — {t.returnOptBorrower}: {r.borrowerName} ({r.department || t.returnOptNoDept}) | {t.returnOptRemaining} {r.items.reduce((acc, it) => acc + Number(it.remainingQuantity), 0)} {t.unitPieces}
                        {r.isOverdue ? ` ${t.returnOptOverdueTag}` : ''}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Requisition Info Badge */}
              {selectedReq && (
                <div className="p-4 bg-sky-50/50 border border-sky-200/60 rounded-xl space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <span className="text-slate-500">{t.returnBorrower}:</span>
                      <p className="font-semibold text-slate-800 mt-0.5">{selectedReq.borrowerName}</p>
                    </div>
                    <div>
                      <span className="text-slate-500">{t.returnBorrowDate}:</span>
                      <p className="font-semibold text-slate-800 font-mono tabular-nums mt-0.5">{new Date(selectedReq.createdAt).toLocaleDateString(locale)}</p>
                    </div>
                    <div>
                      <span className="text-slate-500">{t.returnExpectedDate}:</span>
                      <p className="font-semibold flex items-center gap-1 mt-0.5 font-mono tabular-nums">
                        {selectedReq.expectedReturnDate ? (
                          <>
                            <span className="text-slate-800">
                              {(() => {
                                const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(selectedReq.expectedReturnDate.trim());
                                const d = m
                                  ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
                                  : new Date(selectedReq.expectedReturnDate);
                                return d.toLocaleDateString(locale);
                              })()}
                            </span>
                            {selectedReq.isOverdue ? (
                              <span className="text-rose-600 font-bold">
                                ({t.returnOverdueDays} {selectedReq.daysDiff} {locale.startsWith('en') ? 'days' : 'วัน'})
                              </span>
                            ) : selectedReq.daysDiff === 0 ? (
                              <span className="text-amber-600 font-semibold">
                                ({locale.startsWith('en') ? 'Due today' : 'ครบกำหนดวันนี้'})
                              </span>
                            ) : (
                              <span className="text-emerald-600">
                                ({locale.startsWith('en') ? `${Math.abs(selectedReq.daysDiff)} days left` : `เหลือ ${Math.abs(selectedReq.daysDiff)} วัน`})
                              </span>
                            )}
                          </>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </p>
                    </div>
                  </div>
                  {selectedReq.reason && (
                    <div className="text-xs border-t border-sky-200/50 pt-2">
                      <span className="text-slate-500">{t.adjReasonHeader} </span>
                      <span className="text-slate-700 font-medium">{selectedReq.reason}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Items Table */}
              {selectedReq && selectedReq.items.length > 0 && (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-sky-600" />
                      <span>{t.returnItemsTitle}</span>
                    </label>
                  </div>
                  <div className="border border-slate-200/80 rounded-xl overflow-x-auto">
                    <table className="w-full text-left text-xs min-w-[760px]">
                      <thead className="bg-slate-50/90 text-slate-500 font-semibold border-b border-slate-200/80 leading-snug">
                        <tr>
                          <th className="p-3 min-w-[200px]">{t.movColItem}</th>
                          <th className="px-2 py-3 text-center w-[84px]">{t.movBadgeIssue}</th>
                          <th className="px-2 py-3 text-center text-emerald-600 w-[84px]">{t.movBadgeReturn}</th>
                          <th className="px-2 py-3 text-center font-bold text-amber-600 w-[106px]">{t.movColBalance}</th>
                          <th className="px-2 py-3 text-center w-[116px]">{t.returnQtyLabel}</th>
                          <th className="px-2.5 py-3 text-center w-[150px]">{t.returnConditionLabel}</th>
                          <th className="px-2.5 py-3 text-center w-[112px]">{t.actions}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {selectedReq.items.map((item) => {
                          const state = returnItemsState[item.id] || {
                            quantity: '0',
                            condition: 'good',
                            notes: '',
                          };
                          const maxRemaining = Number(item.remainingQuantity);
                          const enteredQty = Number(state.quantity || 0);
                          const isOverRemaining = enteredQty > maxRemaining || enteredQty < 0;
                          return (
                            <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                              <td className="p-3 min-w-[200px]">
                                <p className="font-semibold text-slate-900">{item.partName}</p>
                                <div className="flex flex-wrap items-center gap-1.5 mt-1">
                                  <span className="text-[11px] text-slate-400 font-mono whitespace-nowrap">{item.partNo}</span>
                                  {item.returnPolicy === 'none' ? (
                                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
                                      {t.returnPolicyNoneShort}
                                    </span>
                                  ) : item.returnPolicy === 'partial' ? (
                                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 whitespace-nowrap">
                                      {t.returnPolicyPartialShort}
                                    </span>
                                  ) : item.returnPolicy === 'container_only' ? (
                                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200 whitespace-nowrap">
                                      {t.returnPolicyContainerOnlyShort}
                                    </span>
                                  ) : (
                                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 whitespace-nowrap">
                                      {t.returnPolicyFullShort}
                                    </span>
                                  )}
                                </div>
                                {item.returnPolicy === 'container_only' && (
                                  <p className="text-[10px] text-purple-700 mt-1 leading-snug">
                                    {locale.startsWith('en')
                                      ? 'One-time return to settle this requisition (unused balance stays consumed).'
                                      : 'คืนได้ 1 ครั้งเพื่อปิดใบเบิก (กรอกจำนวนที่เหลือคืน ส่วนต่างถือว่าใช้หมดไปกับงาน)'}
                                  </p>
                                )}
                              </td>
                              <td className="px-2 py-3 text-center text-slate-600 font-mono tabular-nums whitespace-nowrap">{Number(item.quantityIssued)}</td>
                              <td className="px-2 py-3 text-center text-emerald-600 font-mono tabular-nums whitespace-nowrap">{Number(item.quantityReturned)}</td>
                              <td className="px-2 py-3 text-center font-bold text-amber-600 font-mono tabular-nums whitespace-nowrap">{maxRemaining}</td>
                              {maxRemaining === 0 ? (
                                <td colSpan={3} className="p-3 text-center bg-slate-50/50">
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                    {t.returnCompletedBadge}
                                  </span>
                                </td>
                              ) : (
                                <>
                                  <td className="px-2 py-3 text-center">
                                    <input
                                      type="text"
                                      inputMode="decimal"
                                      autoComplete="off"
                                      placeholder="0 / 0.5"
                                      value={state.quantity}
                                      onChange={(e) =>
                                        handleQuantityChange(item.id, sanitizeDecimal(e.target.value, 3))
                                      }
                                      className={`w-20 h-9 px-2 py-1 text-center font-mono font-semibold tabular-nums rounded-lg border focus:outline-none focus:ring-2 transition-all ${
                                        isOverRemaining
                                          ? 'border-rose-400 bg-rose-50/40 text-rose-800 focus:ring-rose-500/20 focus:border-rose-500'
                                          : 'bg-white border-slate-200/90 hover:border-slate-300 focus:ring-sky-500/20 focus:border-sky-500 text-slate-800'
                                      }`}
                                    />
                                  </td>
                                  <td className="px-2.5 py-3 text-center w-[190px]">
                                    <div className="space-y-1.5">
                                      <select
                                        value={state.condition}
                                        disabled={submitting}
                                        onChange={(e) => handleConditionChange(item.id, e.target.value as 'good' | 'damaged' | 'lost')}
                                        className={`w-full h-9 px-2.5 text-xs bg-white border rounded-lg focus:outline-none focus:ring-2 transition-all ${
                                          state.condition === 'damaged'
                                            ? 'border-amber-300 text-amber-800 focus:ring-amber-500/20 focus:border-amber-500 font-semibold'
                                            : state.condition === 'lost'
                                              ? 'border-rose-300 text-rose-800 focus:ring-rose-500/20 focus:border-rose-500 font-semibold'
                                              : 'border-slate-200/90 hover:border-slate-300 focus:ring-sky-500/20 focus:border-sky-500 text-slate-700'
                                        }`}
                                      >
                                        <option value="good">{t.returnConditionGood}</option>
                                        <option value="damaged">{t.returnConditionDamaged}</option>
                                        <option value="lost">{t.returnConditionLost}</option>
                                      </select>
                                      {state.condition === 'damaged' && (
                                        <input
                                          type="text"
                                          required
                                          disabled={submitting}
                                          value={state.notes}
                                          onChange={(e) => handleLineRemarkChange(item.id, e.target.value)}
                                          placeholder={
                                            locale.startsWith('en')
                                              ? 'Damage remark * (required)'
                                              : 'ระบุอาการชำรุด * (บังคับ)'
                                          }
                                          className="w-full h-8 px-2 text-[11px] bg-amber-50/70 border border-amber-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-amber-950 placeholder-amber-600/80"
                                        />
                                      )}
                                    </div>
                                  </td>
                                  <td className="px-2.5 py-3 text-center w-[112px]">
                                    <button
                                      type="button"
                                      onClick={() => handleQuickAllReturned(item.id, maxRemaining)}
                                      className="w-full px-2.5 py-1.5 text-[11px] font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg border border-emerald-200/70 transition-colors cursor-pointer whitespace-nowrap"
                                      title={`${t.returnQuickAllReturnedTitle} (${maxRemaining} ${t.unitUnits})`}
                                    >
                                      {t.returnQuickAllReturnedBtn}
                                    </button>
                                  </td>
                                </>
                              )}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* General Return Details (stored in returns.returner_name, actual_return_date, note) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="flex items-center gap-1.5 h-5 text-xs font-semibold text-slate-700">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>{t.returnReturnerName}</span> <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={returnerName}
                    onChange={(e) => setReturnerName(e.target.value)}
                    placeholder={t.returnReturnerPlaceholder}
                    className="w-full h-10 px-3.5 text-sm bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 text-slate-800 placeholder-slate-400 transition-all"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="flex items-center gap-1.5 h-5 text-xs font-semibold text-slate-700">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>{t.returnActualDate}</span>
                  </label>
                  <input
                    type="date"
                    value={actualReturnDate}
                    onChange={(e) => setActualReturnDate(e.target.value)}
                    className="w-full h-10 px-3.5 text-sm bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 text-slate-800 tabular-nums transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <ImageUploadField
                    label={t.returnEvidencePhoto}
                    value={evidencePhotoUrl}
                    onChange={setEvidencePhotoUrl}
                    disabled={submitting}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="flex items-center gap-1.5 h-5 text-xs font-semibold text-slate-700">
                    <span>{t.returnNotes}</span>
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={t.returnNotesPlaceholder}
                    className="w-full h-10 px-3.5 text-sm bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 text-slate-800 placeholder-slate-400 transition-all"
                  />
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        {!successResult && (
          <div className="flex items-center justify-end gap-2.5 px-6 py-3.5 border-t border-slate-200/80 bg-slate-50/80 shrink-0">
            <button
              type="button"
              onClick={requestClose}
              disabled={submitting}
              className="px-4 py-2 text-sm font-medium bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              form="return-form"
              disabled={submitting || !selectedReq || pendingReqs.length === 0}
              className="px-5 py-2 bg-[#0B192C] hover:bg-[#162D4C] text-white font-semibold text-sm rounded-xl shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 cursor-pointer"
            >
              {submitting
                ? t.returnSubmitting
                : isEn
                  ? 'Submit Return (Pending Approval)'
                  : 'ส่งคำขอรับคืน (รออนุมัติ)'}
            </button>
          </div>
        )}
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
