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
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-3xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 rounded-xl">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {t.returnModalTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.returnModalSubtitle}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {error && (
            <div className="p-4 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 rounded-xl flex items-start gap-3 text-rose-700 dark:text-rose-400 text-sm">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {successResult ? (
            <div className="p-6 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-2xl text-center space-y-4">
              <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-emerald-900 dark:text-emerald-200">
                  {t.returnSuccessTitle}
                </h3>
                <p className="text-sm text-emerald-700 dark:text-emerald-400 mt-1">
                  {t.returnDocNo}: <strong className="font-mono">{successResult.returnNo}</strong>
                </p>
                <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-900 shadow-sm border border-emerald-200 dark:border-emerald-800">
                  <Clock className="w-3.5 h-3.5" />
                  <span className={successResult.isOverdue ? 'text-rose-600 dark:text-rose-400 font-bold' : 'text-emerald-600 dark:text-emerald-400'}>
                    {successResult.daysText}
                  </span>
                  <span className="text-slate-400">|</span>
                  <span>{successResult.requisitionStatus === 'completed' ? t.returnStatusAllCompleted : t.returnStatusPartial}</span>
                </div>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-sm rounded-xl shadow-sm transition-colors"
                >
                  {t.returnCloseWindow}
                </button>
              </div>
            </div>
          ) : (
            <form id="return-form" onSubmit={handleSubmit} className="space-y-6">
              {/* Select Requisition */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                  <FileCheck2 className="w-3.5 h-3.5" />
                  {t.returnSelectRequisition} <span className="text-rose-500">*</span>
                </label>
                {loadingReqs ? (
                  <div className="p-3 text-center text-sm text-slate-500">{t.returnLoadingReqs}</div>
                ) : pendingReqs.length === 0 ? (
                  <div className="p-4 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 rounded-xl text-amber-700 dark:text-amber-400 text-sm">
                    {t.returnNoPendingReqs}
                  </div>
                ) : (
                  <select
                    value={selectedReqId}
                    onChange={(e) => handleSelectRequisition(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none"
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
                <div className="p-4 bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40 rounded-xl space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <span className="text-slate-500 dark:text-slate-400">{t.returnBorrower}:</span>
                      <p className="font-semibold text-slate-800 dark:text-slate-200">{selectedReq.borrowerName}</p>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400">{t.returnBorrowDate}:</span>
                      <p className="font-semibold text-slate-800 dark:text-slate-200">{new Date(selectedReq.createdAt).toLocaleDateString(locale)}</p>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400">{t.returnExpectedDate}:</span>
                      <p className="font-semibold flex items-center gap-1">
                        {selectedReq.expectedReturnDate ? (
                          <>
                            <span>{new Date(selectedReq.expectedReturnDate).toLocaleDateString(locale)}</span>
                            {selectedReq.isOverdue ? (
                              <span className="text-rose-600 dark:text-rose-400 font-bold">({t.returnOverdueDays} {selectedReq.daysDiff} {t.date})</span>
                            ) : (
                              <span className="text-emerald-600 dark:text-emerald-400">({Math.abs(selectedReq.daysDiff)} {t.date})</span>
                            )}
                          </>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </p>
                    </div>
                  </div>
                  {selectedReq.reason && (
                    <div className="text-xs border-t border-purple-100 dark:border-purple-900/30 pt-2">
                      <span className="text-slate-500 dark:text-slate-400">{t.adjReasonHeader} </span>
                      <span className="text-slate-700 dark:text-slate-300">{selectedReq.reason}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Items Table */}
              {selectedReq && selectedReq.items.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5" />
                      {t.returnItemsTitle}
                    </label>
                    <span className="text-[11px] text-slate-400">
                      * {t.returnConsumedHint}
                    </span>
                  </div>
                  <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
                    <table className="w-full text-left text-xs min-w-[700px]">
                      <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
                        <tr>
                          <th className="p-3">{t.movColItem}</th>
                          <th className="p-3 text-center">{t.movBadgeIssue}</th>
                          <th className="p-3 text-center text-emerald-600 dark:text-emerald-400">{t.movBadgeReturn}</th>
                          <th className="p-3 text-center text-blue-600 dark:text-blue-400">{t.returnConsumedLabel}</th>
                          <th className="p-3 text-center font-bold text-amber-600 dark:text-amber-400">{t.movColBalance}</th>
                          <th className="p-3 text-center w-28">{t.returnQtyLabel}</th>
                          <th className="p-3 text-center w-28">{t.returnConsumedLabel}</th>
                          <th className="p-3 text-center w-28">{t.returnConditionLabel}</th>
                          <th className="p-3 text-center w-24">{t.actions}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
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
                            <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                              <td className="p-3">
                                <p className="font-semibold text-slate-900 dark:text-white">{item.partName}</p>
                                <p className="text-[10px] text-slate-400 font-mono">{item.partNo}</p>
                              </td>
                              <td className="p-3 text-center text-slate-600 dark:text-slate-400">{Number(item.quantityIssued)}</td>
                              <td className="p-3 text-center text-emerald-600 dark:text-emerald-400">{Number(item.quantityReturned)}</td>
                              <td className="p-3 text-center text-blue-600 dark:text-blue-400">{consumedAlready}</td>
                              <td className="p-3 text-center font-bold text-amber-600 dark:text-amber-400">{maxRemaining}</td>
                              <td className="p-3 text-center">
                                <input
                                  type="number"
                                  min="0"
                                  max={maxRemaining}
                                  step="any"
                                  value={state.quantity}
                                  onChange={(e) => handleQuantityChange(item.id, e.target.value)}
                                  className="w-20 px-2 py-1 text-center font-semibold bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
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
                                  className="w-20 px-2 py-1 text-center font-semibold bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-blue-600 dark:text-blue-400"
                                />
                              </td>
                              <td className="p-3 text-center">
                                <select
                                  value={state.condition}
                                  onChange={(e) => handleConditionChange(item.id, e.target.value as 'good' | 'damaged' | 'lost')}
                                  className="w-full px-1.5 py-1 text-[11px] bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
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
                                    className="px-1.5 py-0.5 text-[10px] font-medium bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-300 hover:bg-blue-100 rounded border border-blue-200 dark:border-blue-800 transition-colors"
                                    title={t.returnConsumedHint}
                                  >
                                    {t.returnConditionLost}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleQuickAllReturned(item.id, maxRemaining)}
                                    className="px-1.5 py-0.5 text-[10px] font-medium bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-300 hover:bg-purple-100 rounded border border-purple-200 dark:border-purple-800 transition-colors"
                                    title={t.returnBtnSubmit}
                                  >
                                    {t.returnConditionGood}
                                  </button>
                                </div>
                              </td>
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
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5" />
                    {t.returnReturnerName} <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={returnerName}
                    onChange={(e) => setReturnerName(e.target.value)}
                    placeholder={t.returnReturnerPlaceholder}
                    className="w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {t.returnActualDate}
                  </label>
                  <input
                    type="date"
                    value={actualReturnDate}
                    onChange={(e) => setActualReturnDate(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                    <Camera className="w-3.5 h-3.5" />
                    {t.returnEvidencePhoto}
                  </label>
                  <input
                    type="text"
                    value={evidencePhotoUrl}
                    onChange={(e) => setEvidencePhotoUrl(e.target.value)}
                    placeholder={t.returnEvidencePlaceholder}
                    className="w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {t.returnNotes}
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={t.returnNotesPlaceholder}
                    className="w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none"
                  />
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        {!successResult && (
          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              form="return-form"
              disabled={submitting || !selectedReq || pendingReqs.length === 0}
              className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white font-medium text-sm rounded-xl shadow-sm hover:shadow transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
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
