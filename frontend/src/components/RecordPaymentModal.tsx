import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import type {
  RecordSalePaymentPayload,
  SalePaymentRecord,
} from '../types';
import { useLanguage } from '../context/LanguageContext';
import { CustomSelect } from './ui/CustomSelect';
import {
  X,
  Coins,
  Banknote,
  Landmark,
  CreditCard,
  AlertCircle,
  CheckCircle2,
  Receipt,
} from 'lucide-react';

export const MAX_DEPOSIT_ROUNDS = 5;

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function sanitizeMoney(raw: string): string {
  const cleaned = raw.replace(/[^0-9.]/g, '');
  const parts = cleaned.split('.');
  if (parts.length <= 1) return parts[0];
  return `${parts[0]}.${parts.slice(1).join('').slice(0, 2)}`;
}

export interface RecordPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoiceNo: string;
  customerName: string;
  invoiceTotal: number;
  payments: SalePaymentRecord[];
  onSubmitPayment: (payload: RecordSalePaymentPayload) => Promise<void>;
}

/**
 * Scaffolded modal for recording Deposit / Installment payments (up to 5 rounds).
 * Ready to wire into RequestsPage once Backend exposes POST /inventory/sales/:id/payments.
 */
export const RecordPaymentModal: React.FC<RecordPaymentModalProps> = ({
  isOpen,
  onClose,
  invoiceNo,
  customerName,
  invoiceTotal,
  payments,
  onSubmitPayment,
}) => {
  const { language, locale } = useLanguage();
  const isEn = language === 'en';

  const activePayments = payments.filter((p) => !p.reversesPaymentId);
  const roundsUsed = activePayments.length;
  const nextRound = roundsUsed + 1;
  const paidTotal = round2(
    activePayments.reduce((sum, p) => sum + Number(p.amount || 0), 0),
  );
  const balanceDue = round2(Math.max(0, invoiceTotal - paidTotal));
  const isFinalRound = nextRound >= MAX_DEPOSIT_ROUNDS;
  const isFullyPaid = balanceDue <= 0.001;
  const progressPct =
    invoiceTotal > 0 ? Math.min(100, Math.round((paidTotal / invoiceTotal) * 100)) : 100;

  const [amount, setAmount] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'transfer' | 'credit'>('transfer');
  const [reference, setReference] = useState<string>('');
  const [note, setNote] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setReference('');
    setNote('');
    setPaymentMethod('transfer');
    setAmount(isFinalRound ? balanceDue.toFixed(2) : '');
  }, [isOpen, isFinalRound, balanceDue]);

  if (!isOpen || typeof document === 'undefined') return null;

  const parsedAmount = Number(amount) || 0;
  const cardFee = paymentMethod === 'credit' ? round2(parsedAmount * 0.03) : 0;
  const totalReceived = round2(parsedAmount + cardFee);
  const remainingAfter = round2(Math.max(0, balanceDue - parsedAmount));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isFullyPaid) {
      setError(isEn ? 'This invoice is already fully paid.' : 'ใบแจ้งหนี้นี้ชำระครบแล้ว');
      return;
    }
    if (roundsUsed >= MAX_DEPOSIT_ROUNDS) {
      setError(
        isEn
          ? `Maximum ${MAX_DEPOSIT_ROUNDS} payment rounds reached.`
          : `ครบจำนวนรอบแบ่งจ่ายสูงสุด ${MAX_DEPOSIT_ROUNDS} รอบแล้ว`,
      );
      return;
    }
    if (parsedAmount <= 0) {
      setError(isEn ? 'Please enter a payment amount greater than 0.' : 'กรุณาระบุจำนวนเงินที่รับชำระมากกว่า 0');
      return;
    }
    if (parsedAmount > balanceDue + 0.001) {
      setError(
        isEn
          ? `Amount exceeds remaining balance (฿${balanceDue.toLocaleString('en-US', { minimumFractionDigits: 2 })}).`
          : `จำนวนเงินเกินยอดคงเหลือ (฿${balanceDue.toLocaleString('en-US', { minimumFractionDigits: 2 })})`,
      );
      return;
    }
    if (isFinalRound && Math.abs(parsedAmount - balanceDue) > 0.01) {
      setError(
        isEn
          ? `Final round (${MAX_DEPOSIT_ROUNDS}/${MAX_DEPOSIT_ROUNDS}) must pay the full remaining balance.`
          : `รอบสุดท้าย (${MAX_DEPOSIT_ROUNDS}/${MAX_DEPOSIT_ROUNDS}) ต้องชำระปิดยอดคงเหลือทั้งหมด`,
      );
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitPayment({
        amount: round2(parsedAmount),
        paymentMethod,
        reference: reference.trim() || undefined,
        note: note.trim() || undefined,
      });
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Failed to record payment'
            : 'บันทึกรับชำระเงินไม่สำเร็จ',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px] animate-fadeIn"
    >
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200/90 w-full max-w-xl overflow-hidden flex flex-col max-h-[90vh] animate-scale-up">
        <div className="h-0.5 w-full bg-[#0B192C] shrink-0" />

        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200/80 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-200/80 text-sky-700 flex items-center justify-center shrink-0">
              <Receipt className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                {isEn ? 'Record Deposit / Payment' : 'บันทึกรับชำระเงิน / มัดจำ (Deposit)'}
              </h3>
              <p className="text-xs text-slate-500 truncate">
                <span className="font-mono font-semibold text-slate-700">{invoiceNo}</span>
                {' • '}
                {customerName}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
              <span>{error}</span>
            </div>
          )}

          {/* Progress & Balance Summary */}
          <div className="p-4 rounded-xl bg-sky-50/60 border border-sky-200/80 space-y-3">
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div>
                <span className="text-slate-500 block">{isEn ? 'Invoice Total' : 'ยอดบิลรวม'}</span>
                <span className="font-mono font-bold text-slate-900 text-sm tabular-nums">
                  ฿{invoiceTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">{isEn ? 'Paid (Deposit)' : 'รับชำระแล้ว'}</span>
                <span className="font-mono font-bold text-emerald-700 text-sm tabular-nums">
                  ฿{paidTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="text-right">
                <span className="text-slate-500 block">{isEn ? 'Balance Due' : 'ยอดคงเหลือ'}</span>
                <span className="font-mono font-bold text-[#0B192C] text-sm tabular-nums">
                  ฿{balanceDue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>
            <div className="space-y-1">
              <div className="h-2 w-full bg-white rounded-full overflow-hidden border border-sky-200/70">
                <div
                  className="h-full bg-sky-600 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>
                  {isEn
                    ? `Rounds used: ${roundsUsed} / ${MAX_DEPOSIT_ROUNDS}`
                    : `ใช้ไปแล้ว ${roundsUsed} / ${MAX_DEPOSIT_ROUNDS} รอบ`}
                </span>
                <span className="font-mono font-semibold text-sky-700">{progressPct}%</span>
              </div>
            </div>
          </div>

          {/* Payment Input Form */}
          {isFullyPaid ? (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span className="font-semibold">
                {isEn
                  ? 'This invoice has been paid in full (Balance Due = ฿0.00).'
                  : 'ใบแจ้งหนี้นี้รับชำระครบเต็มจำนวนแล้ว (ยอดคงเหลือ ฿0.00)'}
              </span>
            </div>
          ) : (
            <form id="record-payment-form" onSubmit={handleSubmit} className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">
                  {isEn
                    ? `Round ${nextRound} of ${MAX_DEPOSIT_ROUNDS}`
                    : `บันทึกรับเงินรอบที่ ${nextRound} จากสูงสุด ${MAX_DEPOSIT_ROUNDS} รอบ`}
                </span>
                {!isFinalRound && (
                  <button
                    type="button"
                    onClick={() => setAmount(balanceDue.toFixed(2))}
                    className="text-[11px] font-semibold text-sky-700 hover:text-sky-800 underline cursor-pointer"
                  >
                    {isEn ? 'Pay full balance' : 'จ่ายปิดยอดทั้งหมด'}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 block">
                    {isEn ? 'Amount (฿)' : 'จำนวนเงินที่จ่ายรอบนี้ (฿)'}{' '}
                    <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    required
                    disabled={submitting || isFinalRound}
                    value={amount}
                    onChange={(e) => setAmount(sanitizeMoney(e.target.value))}
                    placeholder="0.00"
                    className="w-full h-10 px-3 text-sm font-mono font-bold text-right bg-white border border-slate-200/90 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 disabled:bg-slate-100"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 block">
                    {isEn ? 'Payment Method' : 'ช่องทางชำระเงิน'}
                  </label>
                  <CustomSelect
                    value={paymentMethod}
                    onChange={(v) => setPaymentMethod(v as 'cash' | 'transfer' | 'credit')}
                    disabled={submitting}
                    options={[
                      {
                        value: 'transfer',
                        label: isEn ? 'Bank Transfer' : 'โอนเงิน',
                        icon: <Landmark className="w-4 h-4" />,
                      },
                      {
                        value: 'cash',
                        label: isEn ? 'Cash' : 'เงินสด',
                        icon: <Banknote className="w-4 h-4" />,
                      },
                      {
                        value: 'credit',
                        label: isEn ? 'Credit Card' : 'บัตรเครดิต',
                        badge: '+3%',
                        badgeTone: 'amber',
                        icon: <CreditCard className="w-4 h-4" />,
                      },
                    ]}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 block">
                    {isEn ? 'Reference / Slip No.' : 'เลขอ้างอิง / สลิป'}
                  </label>
                  <input
                    type="text"
                    disabled={submitting}
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    placeholder={isEn ? 'Optional slip ref...' : 'เช่น เลขอ้างอิงการโอน...'}
                    className="w-full h-10 px-3 text-sm bg-white border border-slate-200/90 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 block">
                    {isEn ? 'Note' : 'หมายเหตุ'}
                  </label>
                  <input
                    type="text"
                    disabled={submitting}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder={isEn ? 'Optional note...' : 'เช่น มัดจำงวดที่ 1...'}
                    className="w-full h-10 px-3 text-sm bg-white border border-slate-200/90 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                  />
                </div>
              </div>

              {parsedAmount > 0 && (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs space-y-1">
                  {cardFee > 0 && (
                    <div className="flex justify-between text-sky-800">
                      <span>{isEn ? 'Credit Card Fee (+3%)' : 'ค่าธรรมเนียมบัตรเครดิต (+3%)'}</span>
                      <span className="font-mono font-semibold">
                        +฿{cardFee.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between font-semibold text-slate-800">
                    <span>{isEn ? 'Total Charged This Round' : 'ยอดรับเงินจริงรอบนี้'}</span>
                    <span className="font-mono">
                      ฿{totalReceived.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-500 pt-1 border-t border-slate-200/70">
                    <span>{isEn ? 'Remaining Balance After Payment' : 'ยอดคงเหลือหลังจ่ายรอบนี้'}</span>
                    <span className="font-mono font-bold text-[#0B192C]">
                      ฿{remainingAfter.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
              )}
            </form>
          )}

          {/* Payment History */}
          {activePayments.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-700">
                {isEn ? 'Payment History' : 'ประวัติการรับชำระเงิน'}
              </h4>
              <div className="border border-slate-200/80 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-500 font-semibold">
                    <tr>
                      <th className="px-3 py-2">{isEn ? 'Round' : 'รอบ'}</th>
                      <th className="px-3 py-2">{isEn ? 'Date' : 'วันที่'}</th>
                      <th className="px-3 py-2">{isEn ? 'Method' : 'ช่องทาง'}</th>
                      <th className="px-3 py-2 text-right">{isEn ? 'Amount' : 'ยอดหักบิล'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {activePayments.map((p) => (
                      <tr key={p.id}>
                        <td className="px-3 py-2 font-mono font-bold text-sky-700">#{p.roundNo}</td>
                        <td className="px-3 py-2 font-mono text-slate-500">
                          {new Date(p.paidAt).toLocaleDateString(locale)}
                        </td>
                        <td className="px-3 py-2 text-slate-700 uppercase">{p.paymentMethod}</td>
                        <td className="px-3 py-2 text-right font-mono font-bold text-slate-900">
                          ฿{Number(p.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-slate-50/80 border-t border-slate-200/80 flex items-center justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="px-4 py-2 text-xs sm:text-sm font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 rounded-xl cursor-pointer"
          >
            {isEn ? 'Close' : 'ปิดหน้าต่าง'}
          </button>
          {!isFullyPaid && (
            <button
              type="submit"
              form="record-payment-form"
              disabled={submitting || parsedAmount <= 0}
              className="px-5 py-2 text-xs sm:text-sm font-semibold bg-[#0B192C] hover:bg-[#162D4C] text-white rounded-xl shadow-sm flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              <Coins className="w-4 h-4" />
              <span>
                {submitting
                  ? isEn ? 'Saving...' : 'กำลังบันทึก...'
                  : isEn ? `Save Payment (#${nextRound})` : `บันทึกรับเงินรอบที่ ${nextRound}`}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
};
