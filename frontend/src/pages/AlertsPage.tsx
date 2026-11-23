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
} from 'lucide-react';

export const AlertsPage: React.FC = () => {
  const { isAdmin } = useAuth();
  const { t, locale } = useLanguage();
  const [history, setHistory] = useState<AlertHistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [triggering, setTriggering] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getAlertHistory(50, 0);
      setHistory(data.items);
    } catch (err) {
      console.error('Failed to load alert history', err);
    } finally {
      setLoading(false);
    }
  }, []);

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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <BellRing className="w-7 h-7 text-sky-600" />
            <span>{t.alertHistoryHeader}</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {t.alertSubtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={() => loadHistory()}
            className="flex items-center gap-2 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-600 text-sm font-medium rounded-xl border border-slate-200 shadow-sm transition-all"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>{t.refresh}</span>
          </button>

          {isAdmin && (
            <button
              onClick={() => handleTriggerCheck(true)}
              disabled={triggering}
              className="flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold rounded-xl shadow-md shadow-sky-600/20 transition-all disabled:opacity-60"
            >
              {triggering ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Play className="w-4 h-4" />
              )}
              <span>{triggering ? t.alertRunningCheck : t.alertBtnRunCheck}</span>
            </button>
          )}
        </div>
      </div>

      {message && (
        <div
          className={`p-4 rounded-xl text-sm border flex items-center gap-3 ${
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
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase font-semibold text-slate-500 tracking-wider">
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
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center gap-2">
                      <RefreshCw className="w-6 h-6 animate-spin text-sky-500" />
                      <span>{t.alertLoadingHistory}</span>
                    </div>
                  </td>
                </tr>
              ) : history.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-slate-400">
                    {t.alertEmpty}
                  </td>
                </tr>
              ) : (
                history.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-4 text-xs font-mono text-slate-500 whitespace-nowrap">
                      {new Date(item.detectedAt).toLocaleString(locale)}
                    </td>
                    <td className="px-5 py-4">
                      <div className="font-semibold text-slate-900 font-mono">{item.partNo}</div>
                      <div className="text-xs text-slate-500">{item.partName}</div>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-700">
                      {item.warehouseName}
                    </td>
                    <td className="px-5 py-4 text-xs">
                      <div className="font-medium text-slate-800 flex items-center gap-1">
                        <User className="w-3 h-3 text-slate-400" />
                        {item.recipientName}
                      </div>
                      <div className="text-slate-400 flex items-center gap-1 font-mono text-[11px]">
                        <Mail className="w-3 h-3" />
                        {item.recipientEmail}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right font-mono font-bold text-rose-600">
                      {item.quantityOnHand}
                    </td>
                    <td className="px-5 py-4 text-right font-mono text-slate-500">
                      {item.reorderPoint}
                    </td>
                    <td className="px-5 py-4 text-center">
                      {item.deliveryStatus === 'sent' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {t.alertStatusSent}
                        </span>
                      ) : item.deliveryStatus === 'pending' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                          <Clock className="w-3.5 h-3.5" />
                          {t.alertStatusPending}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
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
