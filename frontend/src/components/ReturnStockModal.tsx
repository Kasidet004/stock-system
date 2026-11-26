import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { api } from '../lib/api';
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
  Camera,
  Layers,
  FileCheck2,
} from 'lucide-react';

interface ReturnStockModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const ReturnStockModal: React.FC<ReturnStockModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { t, locale } = useLanguage();
  const [pendingReqs, setPendingReqs] = useState<PendingRequisitionSummary[]>([]);
  const [loadingReqs, setLoadingReqs] = useState(false);
  const [selectedReqId, setSelectedReqId] = useState<string>('');
  const [selectedReq, setSelectedReq] = useState<PendingRequisitionSummary | null>(null);

  // Form inputs
  const [returnerName, setReturnerName] = useState<string>('');
  const [actualReturnDate, setActualReturnDate] = useState<string>(
    new Date().toISOString().slice(0, 10),
  );
  const [evidencePhotoUrl, setEvidencePhotoUrl] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  // Per-item return amounts, consumed amounts and conditions
  const [returnItemsState, setReturnItemsState] = useState<
    Record<string, { quantity: string; quantityConsumed: string; condition: 'good' | 'damaged' | 'lost'; notes: string }>
  >({});

  const [submitting, setSubmitting] = useState(false);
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
      api.getPendingRequisitions()
        .then((res) => {
          setPendingReqs(res.requisitions);
          if (res.requisitions.length > 0) {
            handleSelectRequisition(res.requisitions[0].id, res.requisitions);
          } else {
            setSelectedReq(null);
            setSelectedReqId('');
          }
        })
        .catch((err) => setError(err instanceof Error ? err.message : 'ไม่สามารถโหลดรายการใบเบิกได้'))
        .finally(() => setLoadingReqs(false));
    }
  }, [isOpen]);

  const handleSelectRequisition = (id: string, list = pendingReqs) => {
    setSelectedReqId(id);
    const found = list.find((r) => r.id === id) || null;
    setSelectedReq(found);
    if (found) {
      setReturnerName(found.borrowerName);
      // Initialize return and consumed quantities
      const initial: Record<string, { quantity: string; quantityConsumed: string; condition: 'good' | 'damaged' | 'lost'; notes: string }> = {};
      found.items.forEach((item) => {
        const remaining = Number(item.remainingQuantity);
        initial[item.id] = {
          quantity: remaining > 0 ? String(remaining) : '0',
          quantityConsumed: '0',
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

  const handleConsumedChange = (itemId: string, val: string) => {
    setReturnItemsState((prev) => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        quantityConsumed: val,
      },
    }));
  };

  const handleQuickAllConsumed = (itemId: string, remaining: number) => {
    setReturnItemsState((prev) => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        quantity: '0',
        quantityConsumed: String(remaining),
      },
    }));
  };

  const handleQuickAllReturned = (itemId: string, remaining: number) => {
    setReturnItemsState((prev) => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        quantity: String(remaining),
        quantityConsumed: '0',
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReq) {
      setError('กรุณาเลือกใบเบิกที่ต้องการคืน');
      return;
    }
    if (!returnerName.trim()) {
      setError('กรุณาระบุชื่อผู้นำส่งคืน');
      return;
    }

    const itemsToReturn: Array<{
      requisitionItemId: string;
      quantity: number;
      quantityReturned: number;
      quantityConsumed: number;
      condition: 'good' | 'damaged' | 'lost';
      notes?: string;
    }> = [];

    for (const item of selectedReq.items) {
      const state = returnItemsState[item.id];
      if (!state) continue;
      const returnQty = Number(state.quantity || 0);
      const consumedQty = Number(state.quantityConsumed || 0);

      if (returnQty < 0 || consumedQty < 0) {
        setError(`จำนวนคืนหรือจำนวนที่ใช้ไปต้องไม่ติดลบ (สินค้า: "${item.partName}")`);
        return;
      }

      if (returnQty > 0 || consumedQty > 0) {
        const maxRemaining = Number(item.remainingQuantity);
        if (returnQty + consumedQty > maxRemaining) {
          setError(
            `ยอดรวม (คืน ${returnQty} + ใช้ไป ${consumedQty}) เกินจำนวนที่ค้างอยู่ (${maxRemaining} ชิ้น) สำหรับสินค้า "${item.partName}"`,
          );
          return;
        }
        itemsToReturn.push({
          requisitionItemId: item.id,
          quantity: returnQty,
          quantityReturned: returnQty,
          quantityConsumed: consumedQty,
          condition: state.condition,
          notes: state.notes.trim() || undefined,
        });
      }
    }

    if (itemsToReturn.length === 0) {
      setError('กรุณาระบุจำนวนสินค้าที่คืน หรือจำนวนที่ใช้ไปในงาน อย่างน้อย 1 รายการ');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await api.recordReturn({
        requisitionId: selectedReq.id,
        returnerName: returnerName.trim(),
        actualReturnDate: actualReturnDate ? new Date(actualReturnDate).toISOString() : undefined,
        evidencePhotoUrl: evidencePhotoUrl.trim() || undefined,
        notes: notes.trim() || undefined,
        items: itemsToReturn,
      });

      setSuccessResult({
        returnNo: res.result.returnNo,
        daysText: res.result.daysText,
        isOverdue: res.result.isOverdue,
        requisitionStatus: res.result.requisitionStatus,
      });

      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการบันทึกการรับคืน');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px] animate-fadeIn"
    >
      <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-200/90 ring-1 ring-slate-900/5 overflow-hidden flex flex-col max-h-[90vh] animate-scale-up">
        <div className="h-1 w-full bg-violet-600 shrink-0" />
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200/80 bg-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-violet-50 border border-violet-200/70 text-violet-600 rounded-xl flex items-center justify-center shrink-0">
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
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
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
            <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-4 animate-fadeIn">
              <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-emerald-900">
                  {t.returnSuccessTitle}
                </h3>
                <p className="text-sm text-emerald-700 mt-1">
                  {t.returnDocNo}: <strong className="font-mono">{successResult.returnNo}</strong>
                </p>
                <div className="mt-3 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-white shadow-sm border border-emerald-200">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  <span className={successResult.isOverdue ? 'text-rose-600 font-bold' : 'text-emerald-600'}>
                    {successResult.daysText}
                  </span>
                  <span className="text-slate-300">|</span>
                  <span className="text-slate-700">{successResult.requisitionStatus === 'completed' ? t.returnStatusAllCompleted : t.returnStatusPartial}</span>
                </div>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm rounded-xl shadow-sm transition-colors cursor-pointer"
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
                  <FileCheck2 className="w-3.5 h-3.5 text-violet-600" />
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
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 text-slate-800 transition-all"
                  >
                    {pendingReqs.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.requisitionNo} — ผู้เบิก: {r.borrowerName} ({r.department || 'ไม่ระบุฝ่าย'}) | ค้าง {r.items.reduce((acc, it) => acc + Number(it.remainingQuantity), 0)} ชิ้น
                        {r.isOverdue ? ' [เกินกำหนด]' : ''}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Requisition Info Badge */}
              {selectedReq && (
                <div className="p-4 bg-violet-50/50 border border-violet-200/60 rounded-xl space-y-3">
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
                            <span className="text-slate-800">{new Date(selectedReq.expectedReturnDate).toLocaleDateString(locale)}</span>
                            {selectedReq.isOverdue ? (
                              <span className="text-rose-600 font-bold">({t.returnOverdueDays} {selectedReq.daysDiff} {t.date})</span>
                            ) : (
                              <span className="text-emerald-600">({Math.abs(selectedReq.daysDiff)} {t.date})</span>
                            )}
                          </>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </p>
                    </div>
                  </div>
                  {selectedReq.reason && (
                    <div className="text-xs border-t border-violet-200/50 pt-2">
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
                      <Layers className="w-3.5 h-3.5 text-violet-600" />
                      <span>{t.returnItemsTitle}</span>
                    </label>
                    <span className="text-[11px] text-slate-400">
                      * {t.returnConsumedHint}
                    </span>
                  </div>
                  <div className="border border-slate-200/80 rounded-xl overflow-x-auto">
                    <table className="w-full text-left text-xs min-w-[700px]">
                      <thead className="bg-slate-50/90 text-slate-500 font-semibold border-b border-slate-200/80">
                        <tr>
                          <th className="p-3">{t.movColItem}</th>
                          <th className="p-3 text-center">{t.movBadgeIssue}</th>
                          <th className="p-3 text-center text-emerald-600">{t.movBadgeReturn}</th>
                          <th className="p-3 text-center text-blue-600">{t.returnConsumedLabel}</th>
                          <th className="p-3 text-center font-bold text-amber-600">{t.movColBalance}</th>
                          <th className="p-3 text-center w-28">{t.returnQtyLabel}</th>
                          <th className="p-3 text-center w-28">{t.returnConsumedLabel}</th>
                          <th className="p-3 text-center w-28">{t.returnConditionLabel}</th>
                          <th className="p-3 text-center w-24">{t.actions}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {selectedReq.items.map((item) => {
                          const state = returnItemsState[item.id] || {
                            quantity: '0',
                            quantityConsumed: '0',
                            condition: 'good',
                            notes: '',
                          };
                          const maxRemaining = Number(item.remainingQuantity);
                          const consumedAlready = Number(item.quantityConsumed || 0);
                          return (
                            <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                              <td className="p-3">
                                <p className="font-semibold text-slate-900">{item.partName}</p>
                                <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                                  <span className="text-[11px] text-slate-400 font-mono">{item.partNo}</span>
                                  {item.returnPolicy === 'none' ? (
                                    <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                                      ของสิ้นเปลือง
                                    </span>
                                  ) : item.returnPolicy === 'partial' ? (
                                    <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                                      วัสดุเหลือคืน
                                    </span>
                                  ) : (
                                    <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                                      เครื่องมือยืม
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="p-3 text-center text-slate-600 font-mono tabular-nums">{Number(item.quantityIssued)}</td>
                              <td className="p-3 text-center text-emerald-600 font-mono tabular-nums">{Number(item.quantityReturned)}</td>
                              <td className="p-3 text-center text-blue-600 font-mono tabular-nums">{consumedAlready}</td>
                              <td className="p-3 text-center font-bold text-amber-600 font-mono tabular-nums">{maxRemaining}</td>
                              {maxRemaining === 0 ? (
                                <td colSpan={4} className="p-3 text-center bg-slate-50/50">
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                    ครบถ้วนแล้ว (ไม่มีค้างส่งคืน)
                                  </span>
                                </td>
                              ) : (
                                <>
                                  <td className="p-3 text-center">
                                    <input
                                      type="number"
                                      min="0"
                                      max={maxRemaining}
                                      step="any"
                                      value={state.quantity}
                                      onChange={(e) => handleQuantityChange(item.id, e.target.value)}
                                      className="w-20 px-2 py-1 text-center font-mono font-semibold tabular-nums bg-white border border-slate-200/90 hover:border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 text-slate-800"
                                    />
                                  </td>
                                  <td className="p-3 text-center">
                                    <input
                                      type="number"
                                      min="0"
                                      max={maxRemaining}
                                      step="any"
                                      value={state.quantityConsumed}
                                      onChange={(e) => handleConsumedChange(item.id, e.target.value)}
                                      className="w-20 px-2 py-1 text-center font-mono font-semibold tabular-nums bg-white border border-slate-200/90 hover:border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-blue-600"
                                    />
                                  </td>
                                  <td className="p-3 text-center">
                                    <select
                                      value={state.condition}
                                      onChange={(e) => handleConditionChange(item.id, e.target.value as 'good' | 'damaged' | 'lost')}
                                      className="w-full px-1.5 py-1 text-[11px] bg-white border border-slate-200/90 hover:border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 text-slate-700"
                                    >
                                      <option value="good">{t.returnConditionGood}</option>
                                      <option value="damaged">{t.returnConditionDamaged}</option>
                                      <option value="lost">{t.returnConditionLost}</option>
                                    </select>
                                  </td>
                                  <td className="p-3 text-center">
                                    <div className="flex flex-col gap-1 items-center">
                                      <button
                                        type="button"
                                        onClick={() => handleQuickAllConsumed(item.id, maxRemaining)}
                                        className="px-2 py-0.5 text-[10px] font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 rounded border border-blue-200/70 transition-colors cursor-pointer whitespace-nowrap"
                                        title={`บันทึกว่าใช้ไปในงานทั้งหมด ${maxRemaining} หน่วย`}
                                      >
                                        ใช้หมดแล้ว
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleQuickAllReturned(item.id, maxRemaining)}
                                        className="px-2 py-0.5 text-[10px] font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded border border-emerald-200/70 transition-colors cursor-pointer whitespace-nowrap"
                                        title={`นำส่งคืนคลังทั้งหมด ${maxRemaining} หน่วย`}
                                      >
                                        คืนทั้งหมด
                                      </button>
                                    </div>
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

              {/* General Return Details */}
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
                    className="w-full h-10 px-3.5 text-sm bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 text-slate-800 placeholder-slate-400 transition-all"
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
                    className="w-full h-10 px-3.5 text-sm bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 text-slate-800 tabular-nums transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="flex items-center gap-1.5 h-5 text-xs font-semibold text-slate-700">
                    <Camera className="w-3.5 h-3.5 text-slate-400" />
                    <span>{t.returnEvidencePhoto}</span>
                  </label>
                  <input
                    type="text"
                    value={evidencePhotoUrl}
                    onChange={(e) => setEvidencePhotoUrl(e.target.value)}
                    placeholder={t.returnEvidencePlaceholder}
                    className="w-full h-10 px-3.5 text-sm bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 text-slate-800 placeholder-slate-400 transition-all"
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
                    className="w-full h-10 px-3.5 text-sm bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 text-slate-800 placeholder-slate-400 transition-all"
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
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2 text-sm font-medium bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              form="return-form"
              disabled={submitting || !selectedReq || pendingReqs.length === 0}
              className="px-5 py-2 bg-violet-600 hover:bg-violet-700 text-white font-semibold text-sm rounded-xl shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 cursor-pointer"
            >
              {submitting ? t.returnSubmitting : t.returnBtnSubmit}
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
};
