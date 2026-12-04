import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../lib/api';
import type { AlertHistoryItem } from '../types';
import {
  BellRing,
  Play,
  CheckCircle2,
  AlertCircle,
  Clock,
  RefreshCw,
  Mail,
  User,
  Lock,
} from 'lucide-react';

export const AlertsPage: React.FC = () => {
  const { hasPermission } = useAuth();
  const { t, locale } = useLanguage();
  const isEn = locale.startsWith('en');
  const canManageAlerts = hasPermission('inventory.alerts.manage');
  const [history, setHistory] = useState<AlertHistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [triggering, setTriggering] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadHistory = useCallback(async () => {
    if (!canManageAlerts) {
      setPermissionDenied(true);
      setHistory([]);
      return;
    }
    setLoading(true);
    setPermissionDenied(false);
    try {
      const data = await api.getAlertHistory(50, 0);
      setHistory(data.items);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('inventory.alerts.manage') || msg.includes('Forbidden') || msg.includes('403')) {
        setPermissionDenied(true);
      } else {
        setMessage({
          type: 'error',
          text: msg || t.error,
        });
      }
    } finally {
      setLoading(false);
    }
  }, [canManageAlerts, t.error]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleTriggerCheck = async (force: boolean) => {
    setTriggering(true);
    setMessage(null);

    try {
      const data = await api.triggerAlertCheck(force);
      setMessage({
        type: 'success',
        text: `${data.message}`,
      });
      await loadHistory();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : t.error,
      });
    } finally {
      setTriggering(false);
    }
  };

  const totalAlerts = history.length;
  const sentCount = history.filter((item) => item.deliveryStatus === 'sent').length;
  const pendingOrFailedCount = history.filter((item) => item.deliveryStatus !== 'sent').length;

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-white border border-slate-200/90 text-sky-600 shadow-sm flex items-center justify-center shrink-0">
            <BellRing className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight font-display">
              {t.alertHistoryHeader}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              {t.alertSubtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            onClick={() => loadHistory()}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-600 text-xs sm:text-sm font-medium rounded-lg border border-slate-200/90 shadow-sm transition-all cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>{t.refresh}</span>
          </button>

          {canManageAlerts && (
            <button
              onClick={() => handleTriggerCheck(true)}
              disabled={triggering}
              className="flex items-center gap-2 px-4 py-2 bg-[#0B192C] hover:bg-[#162D4C] text-white text-xs sm:text-sm font-semibold rounded-lg shadow-sm transition-all disabled:opacity-60 cursor-pointer"
            >
              {triggering ? (
                <RefreshCw className="w-4 h-4 animate-spin text-sky-400" />
              ) : (
                <Play className="w-4 h-4 text-sky-400" />
              )}
              <span>{triggering ? t.alertRunningCheck : t.alertBtnRunCheck}</span>
            </button>
          )}
        </div>
      </div>

      {/* Derived Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500">
              {t.alertTotalLogs}
            </div>
            <div className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-1">
              {totalAlerts}
            </div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-200/70 text-sky-600 flex items-center justify-center shrink-0">
            <BellRing className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500">
              {t.alertStatusSent}
            </div>
            <div className="text-2xl font-bold text-emerald-600 font-mono tabular-nums mt-1">
              {sentCount}
            </div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-200/70 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500">
              {`${t.alertStatusPending} / ${t.alertStatusFailed}`}
            </div>
            <div className={`text-2xl font-bold font-mono tabular-nums mt-1 ${pendingOrFailedCount > 0 ? 'text-amber-600' : 'text-slate-900'}`}>
              {pendingOrFailedCount}
            </div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-200/70 text-amber-600 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
        </div>
      </div>

      {permissionDenied && (
        <div className="p-4 rounded-xl text-sm border bg-amber-50/90 text-amber-900 border-amber-200/90 flex items-start gap-3 animate-fadeIn">
          <Lock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">
              {isEn
                ? 'Permission Required (inventory.alerts.manage)'
                : 'บัญชีนี้ยังไม่มีสิทธิ์จัดการแจ้งเตือนอีเมล (inventory.alerts.manage)'}
            </div>
            <p className="text-xs text-amber-800 mt-0.5 leading-relaxed">
              {isEn
                ? 'This module is connected to EMS API v234 (/inventory/low-stock-alerts/*). Please ask an administrator to grant the inventory.alerts.manage permission to your role.'
                : 'หน้านี้เชื่อมต่อกับ EMS API v234 (/inventory/low-stock-alerts/*) เรียบร้อยแล้ว หากต้องการดูประวัติและสั่งส่งอีเมลแจ้งเตือนสต็อกต่ำ กรุณาให้ผู้ดูแลระบบเพิ่มสิทธิ์ inventory.alerts.manage ให้กับบทบาทของคุณ'}
            </p>
          </div>
        </div>
      )}

      {message && (
        <div
          className={`p-4 rounded-xl text-sm border flex items-center gap-3 animate-fadeIn ${
            message.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-500 flex-shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* History Table */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50/90 border-b border-slate-200/80 text-xs uppercase font-semibold text-slate-500 tracking-wider">
              <tr>
                <th className="px-5 py-3.5">{t.alertDateCol}</th>
                <th className="px-5 py-3.5">{t.alertTableProductHeader}</th>
                <th className="px-5 py-3.5">{t.alertTableWarehouseHeader}</th>
                <th className="px-5 py-3.5">{t.alertTableManagerHeader}</th>
                <th className="px-5 py-3.5 text-right">{t.alertTableOnHandHeader}</th>
                <th className="px-5 py-3.5 text-right">{t.alertTableReorderHeader}</th>
                <th className="px-5 py-3.5 text-center">{t.alertTableStatusHeader}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading && history.length === 0 ? (
                [0, 1, 2, 3, 4].map((row) => (
                  <tr key={row}>
                    <td className="px-5 py-4"><div className="h-4 w-28 skeleton" /></td>
                    <td className="px-5 py-4"><div className="h-4 w-44 skeleton" /></td>
                    <td className="px-5 py-4"><div className="h-4 w-28 skeleton" /></td>
                    <td className="px-5 py-4"><div className="h-4 w-36 skeleton" /></td>
                    <td className="px-5 py-4"><div className="h-4 w-12 ml-auto skeleton" /></td>
                    <td className="px-5 py-4"><div className="h-4 w-12 ml-auto skeleton" /></td>
                    <td className="px-5 py-4"><div className="h-6 w-20 mx-auto rounded-full skeleton" /></td>
                  </tr>
                ))
              ) : history.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center gap-2.5">
                      <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center">
                        <BellRing className="w-6 h-6" />
                      </div>
                      <span className="text-sm font-semibold text-slate-600">{t.alertEmpty}</span>
                    </div>
                  </td>
                </tr>
              ) : (
                history.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-3.5 text-xs font-mono text-slate-500 whitespace-nowrap tabular-nums">
                      {new Date(item.detectedAt).toLocaleString(locale)}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-slate-900 font-mono text-xs">{item.partNo}</div>
                      <div className="text-xs text-slate-600 mt-0.5">{item.partName}</div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-700 font-medium">
                      {item.warehouseName}
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{item.recipientName}</span>
                      </div>
                      <div className="text-slate-400 flex items-center gap-1.5 font-mono text-[11px] mt-0.5">
                        <Mail className="w-3 h-3 shrink-0" />
                        <span>{item.recipientEmail}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono font-bold text-rose-600 tabular-nums">
                      {item.quantityOnHand}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono text-slate-500 tabular-nums">
                      {item.reorderPoint}
                    </td>
                    <td className="px-5 py-3.5 text-center whitespace-nowrap">
                      {item.deliveryStatus === 'sent' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {t.alertStatusSent}
                        </span>
                      ) : item.deliveryStatus === 'pending' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200/80">
                          <Clock className="w-3.5 h-3.5" />
                          {t.alertStatusPending}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200/80">
                          <AlertCircle className="w-3.5 h-3.5" />
                          {t.alertStatusFailed}
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
