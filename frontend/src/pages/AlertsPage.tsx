import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';
import type {
  AlertHistoryItem,
  LowStockAlertIntervalUnit,
  LowStockAlertItem,
  LowStockAlertRecipient,
  LowStockAlertSettings,
} from '../types';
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
  Settings,
  Plus,
  Trash2,
  Package,
  Save,
  AlertTriangle,
} from 'lucide-react';

export const AlertsPage: React.FC = () => {
  const { hasPermission } = useAuth();
  const { t, locale } = useLanguage();
  const { showToast } = useToast();
  const isEn = locale.startsWith('en');
  const canManageAlerts = hasPermission('inventory.alerts.manage');

  const [history, setHistory] = useState<AlertHistoryItem[]>([]);
  const [settings, setSettings] = useState<LowStockAlertSettings | null>(null);
  const [recipients, setRecipients] = useState<LowStockAlertRecipient[]>([]);
  const [lowItems, setLowItems] = useState<LowStockAlertItem[]>([]);

  // Settings form state
  const [draftEnabled, setDraftEnabled] = useState(false);
  const [draftIntervalValue, setDraftIntervalValue] = useState('1');
  const [draftIntervalUnit, setDraftIntervalUnit] = useState<LowStockAlertIntervalUnit>('day');
  const [savingSettings, setSavingSettings] = useState(false);

  // Recipients form state
  const [newEmail, setNewEmail] = useState('');
  const [addingRecipient, setAddingRecipient] = useState(false);
  const [busyRecipientId, setBusyRecipientId] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [triggering, setTriggering] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadAll = useCallback(async () => {
    if (!canManageAlerts) {
      setPermissionDenied(true);
      setHistory([]);
      return;
    }
    setLoading(true);
    setPermissionDenied(false);
    try {
      const [histRes, settingsRes, recipientsRes, itemsRes] = await Promise.all([
        api.getAlertHistory(50, 0),
        api.getLowStockAlertSettings().catch(() => null),
        api.getLowStockAlertRecipients().catch(() => []),
        api.getLowStockAlertItems().catch(() => []),
      ]);
      setHistory(histRes.items);
      if (settingsRes) {
        setSettings(settingsRes);
        setDraftEnabled(Boolean(settingsRes.isEnabled));
        setDraftIntervalValue(String(settingsRes.intervalValue ?? 1));
        setDraftIntervalUnit(settingsRes.intervalUnit || 'day');
      }
      setRecipients(recipientsRes);
      setLowItems(itemsRes);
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
    void loadAll();
  }, [loadAll]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedInterval = parseInt(draftIntervalValue, 10);
    if (Number.isNaN(parsedInterval) || parsedInterval < 1) {
      setMessage({
        type: 'error',
        text: isEn ? 'Interval must be an integer of at least 1.' : 'รอบเวลาต้องเป็นจำนวนเต็มอย่างน้อย 1',
      });
      return;
    }
    setSavingSettings(true);
    setMessage(null);
    try {
      const updated = await api.updateLowStockAlertSettings({
        isEnabled: draftEnabled,
        intervalValue: parsedInterval,
        intervalUnit: draftIntervalUnit,
      });
      setSettings(updated);
      showToast({
        type: 'success',
        title: isEn ? 'Alert settings saved' : 'บันทึกการตั้งค่าแจ้งเตือนแล้ว',
      });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : t.error,
      });
    } finally {
      setSavingSettings(false);
    }
  };

  const handleAddRecipient = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newEmail.trim().toLowerCase();
    if (!trimmed) return;
    setAddingRecipient(true);
    setMessage(null);
    try {
      const added = await api.addLowStockAlertRecipient(trimmed);
      setRecipients((prev) => [...prev, added]);
      setNewEmail('');
      showToast({
        type: 'success',
        title: isEn ? 'Recipient added' : 'เพิ่มอีเมลผู้รับเรียบร้อยแล้ว',
        description: added.email,
      });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : t.error,
      });
    } finally {
      setAddingRecipient(false);
    }
  };

  const handleToggleRecipient = async (rec: LowStockAlertRecipient) => {
    setBusyRecipientId(rec.id);
    setMessage(null);
    try {
      const updated = await api.updateLowStockAlertRecipient(rec.id, !rec.isActive);
      setRecipients((prev) => prev.map((r) => (r.id === rec.id ? updated : r)));
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : t.error,
      });
    } finally {
      setBusyRecipientId(null);
    }
  };

  const handleDeleteRecipient = async (rec: LowStockAlertRecipient) => {
    setBusyRecipientId(rec.id);
    setMessage(null);
    try {
      await api.deleteLowStockAlertRecipient(rec.id);
      setRecipients((prev) => prev.filter((r) => r.id !== rec.id));
      showToast({
        type: 'info',
        title: isEn ? 'Recipient removed' : 'ลบอีเมลผู้รับออกแล้ว',
        description: rec.email,
      });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : t.error,
      });
    } finally {
      setBusyRecipientId(null);
    }
  };

  const handleTriggerCheck = async (force: boolean) => {
    setTriggering(true);
    setMessage(null);

    try {
      const data = await api.triggerAlertCheck(force);
      setMessage({
        type: 'success',
        text: `${data.message}`,
      });
      await loadAll();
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
  const activeRecipientsCount = recipients.filter((r) => r.isActive).length;

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight font-display flex items-center gap-2.5">
            <BellRing className="w-6 h-6 text-sky-600 shrink-0" />
            <span>{t.alertHistoryHeader}</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {t.alertSubtitle}
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => void loadAll()}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-600 text-xs sm:text-sm font-medium rounded-lg border border-slate-200/90 shadow-sm transition-all cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>{t.refresh}</span>
          </button>

          {canManageAlerts && !permissionDenied && (
            <button
              type="button"
              onClick={() => void handleTriggerCheck(true)}
              disabled={triggering || activeRecipientsCount === 0}
              title={
                activeRecipientsCount === 0
                  ? isEn
                    ? 'Add at least 1 active recipient email first'
                    : 'กรุณาเพิ่มอีเมลผู้รับที่เปิดใช้งานอย่างน้อย 1 รายชื่อก่อน'
                  : undefined
              }
              className="flex items-center gap-2 px-4 py-2 bg-[#0B192C] hover:bg-[#162D4C] text-white text-xs sm:text-sm font-semibold rounded-lg shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500">
              {isEn ? 'Active Recipients' : 'อีเมลผู้รับที่เปิดใช้งาน'}
            </div>
            <div className={`text-2xl font-bold font-mono tabular-nums mt-1 ${activeRecipientsCount > 0 ? 'text-sky-600' : 'text-amber-600'}`}>
              {activeRecipientsCount}
              <span className="text-xs font-normal text-slate-400 ml-1">/ {recipients.length}</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-200/70 text-sky-600 flex items-center justify-center shrink-0">
            <Mail className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500">
              {isEn ? 'Low-Stock Items Now' : 'สินค้าเข้าเกณฑ์สต็อกต่ำตอนนี้'}
            </div>
            <div className={`text-2xl font-bold font-mono tabular-nums mt-1 ${lowItems.length > 0 ? 'text-rose-600' : 'text-slate-900'}`}>
              {lowItems.length}
            </div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-200/70 text-rose-600 flex items-center justify-center shrink-0">
            <Package className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500">
              {t.alertStatusSent}
            </div>
            <div className="text-2xl font-bold text-emerald-600 font-mono tabular-nums mt-1">
              {sentCount}
              <span className="text-xs font-normal text-slate-400 ml-1">/ {totalAlerts}</span>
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

      {/* Settings & Recipients Control Panels */}
      {canManageAlerts && !permissionDenied && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Scheduler Settings */}
          <form
            onSubmit={handleSaveSettings}
            className="bg-white rounded-xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-5 space-y-4 flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Settings className="w-4 h-4 text-sky-600" />
                  <h2 className="text-sm font-bold text-slate-900">
                    {isEn ? 'Automated Alert Schedule' : 'ตั้งค่ารอบแจ้งเตือนอัตโนมัติ'}
                  </h2>
                </div>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                  {settings?.timezone || 'Asia/Bangkok'}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50/80 border border-slate-200/70">
                <div>
                  <div className="text-xs font-semibold text-slate-800">
                    {isEn ? 'Enable Automated Low-Stock Emails' : 'เปิดใช้งานการส่งอีเมลแจ้งเตือนอัตโนมัติ'}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {draftEnabled
                      ? isEn
                        ? 'System will automatically check and email active recipients.'
                        : 'ระบบจะตรวจสต็อกต่ำและส่งอีเมลให้ผู้รับที่เปิดใช้งานตามรอบที่ตั้งไว้'
                      : isEn
                        ? 'Currently paused. Enable to run on schedule.'
                        : 'ขณะนี้ปิดอยู่ (เปิดสวิตช์แล้วกดบันทึกเพื่อเริ่มทำงานตามรอบ)'}
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={draftEnabled}
                  onClick={() => setDraftEnabled((prev) => !prev)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                    draftEnabled ? 'bg-emerald-500' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                      draftEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="alert-interval-val" className="block text-xs font-semibold text-slate-700 mb-1">
                    {isEn ? 'Check Every' : 'ตรวจสอบทุกๆ'}
                  </label>
                  <input
                    id="alert-interval-val"
                    type="number"
                    min={1}
                    step={1}
                    value={draftIntervalValue}
                    onChange={(e) => setDraftIntervalValue(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200/90 rounded-xl text-sm font-mono font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                  />
                </div>
                <div>
                  <label htmlFor="alert-interval-unit" className="block text-xs font-semibold text-slate-700 mb-1">
                    {isEn ? 'Time Unit' : 'หน่วยเวลา'}
                  </label>
                  <select
                    id="alert-interval-unit"
                    value={draftIntervalUnit}
                    onChange={(e) => setDraftIntervalUnit(e.target.value as LowStockAlertIntervalUnit)}
                    className="w-full h-10 px-3 bg-white border border-slate-200/90 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                  >
                    <option value="minute">{isEn ? 'Minute(s)' : 'นาที'}</option>
                    <option value="hour">{isEn ? 'Hour(s)' : 'ชั่วโมง'}</option>
                    <option value="day">{isEn ? 'Day(s)' : 'วัน'}</option>
                  </select>
                </div>
              </div>

              {settings && (
                <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-500 pt-1">
                  <div>
                    <span className="font-semibold text-slate-600">{isEn ? 'Last Run:' : 'รันล่าสุด:'}</span>{' '}
                    <span className="font-mono">
                      {settings.lastRunAt ? new Date(settings.lastRunAt).toLocaleString(locale) : '-'}
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-600">{isEn ? 'Next Run:' : 'รอบถัดไป:'}</span>{' '}
                    <span className="font-mono">
                      {settings.nextRunAt ? new Date(settings.nextRunAt).toLocaleString(locale) : '-'}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                disabled={savingSettings}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold rounded-xl shadow-sm transition-colors disabled:opacity-50 cursor-pointer"
              >
                {savingSettings ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}
                <span>{isEn ? 'Save Settings' : 'บันทึกการตั้งค่า'}</span>
              </button>
            </div>
          </form>

          {/* Right: Recipients Manager */}
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-5 space-y-4 flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-sky-600" />
                <h2 className="text-sm font-bold text-slate-900">
                  {isEn ? 'Email Recipients' : 'รายชื่ออีเมลผู้รับแจ้งเตือน'}
                </h2>
              </div>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
                {activeRecipientsCount} {isEn ? 'active' : 'เปิดรับ'}
              </span>
            </div>

            <form onSubmit={handleAddRecipient} className="flex gap-2">
              <input
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder={isEn ? 'Enter staff email (e.g. store@company.com)' : 'กรอกอีเมลพนักงาน (เช่น store@company.com)'}
                className="flex-1 h-10 px-3.5 bg-white border border-slate-200/90 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
              />
              <button
                type="submit"
                disabled={addingRecipient || !newEmail.trim()}
                className="inline-flex items-center gap-1.5 px-3.5 h-10 bg-[#0B192C] hover:bg-[#162D4C] text-white text-xs font-semibold rounded-xl shadow-sm transition-colors disabled:opacity-50 whitespace-nowrap cursor-pointer"
              >
                {addingRecipient ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Plus className="w-4 h-4 text-sky-400" />
                )}
                <span>{isEn ? 'Add Email' : 'เพิ่มอีเมล'}</span>
              </button>
            </form>

            {activeRecipientsCount === 0 && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-800 text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  {isEn
                    ? 'No active recipient emails yet. Add at least one email to receive low-stock alerts.'
                    : 'ยังไม่มีอีเมลผู้รับที่เปิดใช้งาน กรุณาเพิ่มอีเมลอย่างน้อย 1 รายชื่อก่อนกดทดสอบส่งแจ้งเตือน'}
                </span>
              </div>
            )}

            <div className="flex-1 overflow-y-auto max-h-48 divide-y divide-slate-100 border border-slate-200/70 rounded-xl">
              {recipients.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-400">
                  {isEn ? 'No recipients configured' : 'ยังไม่มีรายชื่ออีเมลผู้รับ'}
                </div>
              ) : (
                recipients.map((rec) => (
                  <div key={rec.id} className="px-3.5 py-2.5 flex items-center justify-between gap-2 hover:bg-slate-50/70">
                    <div className="min-w-0 flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          rec.isActive ? 'bg-emerald-500' : 'bg-slate-300'
                        }`}
                      />
                      <span
                        className={`text-xs font-mono truncate ${
                          rec.isActive ? 'text-slate-800 font-medium' : 'text-slate-400 line-through'
                        }`}
                      >
                        {rec.email}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        disabled={busyRecipientId === rec.id}
                        onClick={() => void handleToggleRecipient(rec)}
                        className={`px-2 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer disabled:opacity-50 ${
                          rec.isActive
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                            : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                        }`}
                      >
                        {rec.isActive ? (isEn ? 'Active' : 'เปิดรับ') : isEn ? 'Paused' : 'ปิดไว้'}
                      </button>
                      <button
                        type="button"
                        disabled={busyRecipientId === rec.id}
                        onClick={() => void handleDeleteRecipient(rec)}
                        title={isEn ? 'Remove recipient' : 'ลบรายชื่อ'}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Low-Stock Items Preview */}
      {canManageAlerts && !permissionDenied && lowItems.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-500" />
              <h2 className="text-sm font-bold text-slate-900">
                {isEn
                  ? `Items Qualifying for Alert Right Now (${lowItems.length})`
                  : `รายการสินค้าที่เข้าเกณฑ์สต็อกต่ำในขณะนี้ (${lowItems.length} รายการ)`}
              </h2>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {lowItems.map((it) => (
              <div
                key={it.partId}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-rose-50/60 border border-rose-200/70 text-xs"
              >
                <span className="font-mono font-semibold text-slate-700">{it.stockCode}</span>
                <span className="text-slate-800 font-medium">{it.description}</span>
                <span className="font-mono text-[11px] font-bold text-rose-600 tabular-nums">
                  {Number(it.available)} / {Number(it.reorderPoint)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* History Table */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">
            {isEn ? 'Email Delivery History' : 'ประวัติการส่งอีเมลแจ้งเตือน'}
          </h2>
          <span className="text-xs text-slate-400 font-mono tabular-nums">{totalAlerts} {t.itemsUnit}</span>
        </div>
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
                      <div className="inline-flex flex-col items-center gap-1">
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
                        {item.lastError && (
                          <span className="text-[10px] text-rose-600 max-w-[200px] truncate" title={item.lastError}>
                            {item.lastError}
                          </span>
                        )}
                      </div>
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
