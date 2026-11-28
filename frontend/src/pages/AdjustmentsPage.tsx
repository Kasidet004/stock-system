import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../lib/api';
import type { StockAdjustmentDetail, StockAdjustmentListItem, Product, InventoryWarehouseItem } from '../types';
import {
  ClipboardList,
  PlusCircle,
  Search,
  CheckCircle2,
  AlertCircle,
  ShieldAlert,
  Clock,
  RefreshCw,
  Package,
  Building2,
  X,
  FileText,
  Eye,
  Plus,
  Trash2,
  Layers,
} from 'lucide-react';

interface DraftLineItem {
  tempId: string;
  itemId: string;
  warehouseId: string;
  quantityAfter: string;
}

function generateTempId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'draft_' + Math.random().toString(36).substring(2, 9) + '_' + Date.now();
}

const ADJUSTMENT_EXPIRY_MS = 24 * 60 * 60 * 1000;

function isDraftExpired(status: string, createdAt?: string): boolean {
  if (!createdAt || (status !== 'draft' && status !== 'pending')) return false;
  const createdMs = Date.parse(createdAt);
  return !Number.isNaN(createdMs) && Date.now() - createdMs > ADJUSTMENT_EXPIRY_MS;
}

export const AdjustmentsPage: React.FC = () => {
  const { isAdmin, hasPermission } = useAuth();
  const { t, locale } = useLanguage();

  // Adjustments List state
  const [adjustmentsList, setAdjustmentsList] = useState<StockAdjustmentListItem[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [filterSearch, setFilterSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // Selected adjustment detail state
  const [adjustment, setAdjustment] = useState<StockAdjustmentDetail | null>(null);
  const [loadingLookup, setLoadingLookup] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);

  // Create draft form state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [reason, setReason] = useState('');
  const [draftLines, setDraftLines] = useState<DraftLineItem[]>([]);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [createSuccess, setCreateSuccess] = useState<string | null>(null);

  // Dropdown data
  const [products, setProducts] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<InventoryWarehouseItem[]>([]);
  const [loadingDropdowns, setLoadingDropdowns] = useState(false);

  // Line update state
  const [editingLineId, setEditingLineId] = useState<string | null>(null);
  const [editQuantity, setEditQuantity] = useState('');
  const [updatingLine, setUpdatingLine] = useState(false);

  // Approval state
  const [approving, setApproving] = useState(false);
  const [approveMessage, setApproveMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadAdjustmentsList = useCallback(async () => {
    setLoadingList(true);
    try {
      const list = await api.listAdjustments();
      setAdjustmentsList(list);
    } catch (err) {
      console.error('Failed to load adjustments list', err);
    } finally {
      setLoadingList(false);
    }
  }, []);

  const filteredList = adjustmentsList.filter((item) => {
    const q = filterSearch.toLowerCase().trim();
    const matchesSearch =
      !q ||
      item.adjustmentNo.toLowerCase().includes(q) ||
      item.reason.toLowerCase().includes(q) ||
      (item.creatorName && item.creatorName.toLowerCase().includes(q));
    const matchesStatus = filterStatus === 'all' || item.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const renderStatusBadge = (status: string, size: 'sm' | 'md' = 'sm') => {
    const isSm = size === 'sm';
    const baseClass = isSm
      ? 'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap leading-none'
      : 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap';
    const iconClass = isSm ? 'w-3 h-3' : 'w-3.5 h-3.5';

    switch (status) {
      case 'approved':
        return (
          <span className={`${baseClass} bg-emerald-100 text-emerald-800 border border-emerald-200`}>
            <CheckCircle2 className={iconClass} />
            <span>{isSm ? t.statusApproved : t.adjStatusApprovedBadge}</span>
          </span>
        );
      case 'pending':
        return (
          <span className={`${baseClass} bg-sky-100 text-sky-800 border border-sky-200`}>
            <Clock className={iconClass} />
            <span>{t.statusPendingApproval}</span>
          </span>
        );
      case 'rejected':
        return (
          <span className={`${baseClass} bg-rose-100 text-rose-800 border border-rose-200`}>
            <X className={iconClass} />
            <span>{t.statusRejected}</span>
          </span>
        );
      case 'cancelled':
        return (
          <span className={`${baseClass} bg-slate-100 text-slate-800 border border-slate-200`}>
            <X className={iconClass} />
            <span>{t.statusCancelled}</span>
          </span>
        );
      case 'draft':
      default:
        return (
          <span className={`${baseClass} bg-amber-100 text-amber-800 border border-amber-200`}>
            <Clock className={iconClass} />
            <span>{isSm ? t.statusDraft : t.adjStatusDraftBadge}</span>
          </span>
        );
    }
  };

  useEffect(() => {
    loadAdjustmentsList();
  }, [loadAdjustmentsList]);

  const handleOpenCreateModal = async () => {
    setShowCreateModal(true);
    setCreateError(null);
    let currentProds = products;
    let currentWhs = warehouses;

    if (currentProds.length === 0 || currentWhs.length === 0) {
      setLoadingDropdowns(true);
      try {
        const [prodRes, metaRes] = await Promise.all([
          api.searchProducts({ limit: 100 }),
          api.getInventoryMeta(),
        ]);
        currentProds = prodRes.items;
        currentWhs = metaRes.warehouses;
        setProducts(currentProds);
        setWarehouses(currentWhs);
      } catch (err) {
        console.error('Failed to load dropdown data', err);
        setCreateError(t.adjErrLoadMeta);
      } finally {
        setLoadingDropdowns(false);
      }
    }

    setDraftLines([
      {
        tempId: generateTempId(),
        itemId: currentProds[0]?.id ?? '',
        warehouseId: currentWhs[0]?.id ?? '',
        quantityAfter: '',
      },
    ]);
  };

  const handleAddLine = () => {
    const defaultProduct = products.length > 0 ? products[0].id : '';
    const defaultWarehouse = warehouses.length > 0 ? warehouses[0].id : '';
    setDraftLines((prev) => [
      ...prev,
      {
        tempId: generateTempId(),
        itemId: defaultProduct,
        warehouseId: defaultWarehouse,
        quantityAfter: '',
      },
    ]);
  };

  const handleRemoveLine = (tempId: string) => {
    if (draftLines.length <= 1) return;
    setDraftLines((prev) => prev.filter((l) => l.tempId !== tempId));
  };

  const handleUpdateDraftLine = (
    tempId: string,
    field: 'itemId' | 'warehouseId' | 'quantityAfter',
    value: string,
  ) => {
    setDraftLines((prev) =>
      prev.map((l) => (l.tempId === tempId ? { ...l, [field]: value } : l)),
    );
  };

  const handleSelectAdjustment = async (id: string) => {
    setLoadingLookup(true);
    setLookupError(null);
    setApproveMessage(null);

    try {
      const detail = await api.getAdjustmentDetail(id);
      setAdjustment(detail);
    } catch (err) {
      setAdjustment(null);
      setLookupError(err instanceof Error ? err.message : t.adjErrNotFound);
    } finally {
      setLoadingLookup(false);
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const query = filterSearch.trim();
    if (!query) return;
    if (filteredList.length > 0) {
      handleSelectAdjustment(filteredList[0].id);
    } else {
      handleSelectAdjustment(query);
    }
  };

  const handleCreateDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);
    setCreateSuccess(null);

    if (!reason.trim()) {
      setCreateError(t.adjErrReasonRequired);
      return;
    }

    if (draftLines.length === 0) {
      setCreateError(t.adjErrLinesRequired);
      return;
    }

    const decimalRegex = /^(?:0|[1-9]\d{0,8})(?:\.\d{1,3})?$/;
    const targetSet = new Set<string>();

    for (let i = 0; i < draftLines.length; i++) {
      const line = draftLines[i];
      if (!line.itemId) {
        setCreateError(`${t.issueItemNo} ${i + 1}: ${t.adjErrSelectProduct}`);
        return;
      }
      if (!line.warehouseId) {
        setCreateError(`${t.issueItemNo} ${i + 1}: ${t.adjErrSelectWarehouse}`);
        return;
      }
      if (!line.quantityAfter || !decimalRegex.test(line.quantityAfter.trim())) {
        setCreateError(`${t.issueItemNo} ${i + 1}: ${t.adjErrInvalidQty}`);
        return;
      }

      const targetKey = `${line.itemId}:${line.warehouseId}`;
      if (targetSet.has(targetKey)) {
        const prod = products.find((p) => p.id === line.itemId);
        setCreateError(
          `${t.adjErrDuplicateLine} ("${prod?.partName || line.itemId}")`,
        );
        return;
      }
      targetSet.add(targetKey);
    }

    setCreating(true);
    try {
      const result = await api.createAdjustmentDraft(
        reason.trim(),
        draftLines.map((l) => ({
          itemId: l.itemId.trim(),
          warehouseId: l.warehouseId.trim(),
          quantityAfter: l.quantityAfter.trim(),
        })),
      );

      setCreateSuccess(`${t.adjCreateSuccessPrefix}: ${result.adjustmentNo} (${draftLines.length} ${t.itemsUnit})`);
      // Auto-load created draft
      const detail = await api.getAdjustmentDetail(result.id);
      setAdjustment(detail);

      // Reload list
      loadAdjustmentsList();

      // Reset form
      setReason('');
      setDraftLines([
        {
          tempId: generateTempId(),
          itemId: products[0]?.id ?? '',
          warehouseId: warehouses[0]?.id ?? '',
          quantityAfter: '',
        },
      ]);
      setShowCreateModal(false);
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : t.adjErrCreateFallback);
    } finally {
      setCreating(false);
    }
  };

  const handleUpdateLine = async (lineId: string) => {
    if (!adjustment || !editQuantity.trim()) return;
    setUpdatingLine(true);
    try {
      await api.updateAdjustmentLine(adjustment.id, lineId, editQuantity.trim());
      const updated = await api.getAdjustmentDetail(adjustment.id);
      setAdjustment(updated);
      setEditingLineId(null);
      loadAdjustmentsList();
    } catch (err) {
      alert(err instanceof Error ? err.message : t.adjErrUpdateQty);
    } finally {
      setUpdatingLine(false);
    }
  };

  const handleApprove = async () => {
    if (!adjustment) return;
    if (!window.confirm(`${t.adjConfirmApprove} (${adjustment.adjustmentNo})`)) {
      return;
    }

    setApproving(true);
    setApproveMessage(null);

    try {
      const success = await api.approveAdjustment(adjustment.id);
      if (success) {
        setApproveMessage({
          type: 'success',
          text: `${t.adjApproveSuccessPrefix} (${adjustment.adjustmentNo})`,
        });
        const updated = await api.getAdjustmentDetail(adjustment.id);
        setAdjustment(updated);
        loadAdjustmentsList();
      }
    } catch (err) {
      setApproveMessage({
        type: 'error',
        text: err instanceof Error ? err.message : t.adjErrApproveFallback,
      });
    } finally {
      setApproving(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-white border border-slate-200/90 text-sky-600 shadow-sm flex items-center justify-center shrink-0">
            <ClipboardList className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight font-display">
              {t.adjTitle}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              {t.adjSubtitle}
            </p>
          </div>
        </div>

        {hasPermission('inventory.create') && (
          <button
            onClick={handleOpenCreateModal}
            className="flex items-center gap-2 px-4 py-2 bg-[#0B192C] hover:bg-[#162D4C] text-white text-xs sm:text-sm font-semibold rounded-lg shadow-sm transition-all self-start sm:self-auto cursor-pointer"
          >
            <PlusCircle className="w-4 h-4 text-sky-400" />
            <span>{t.adjBtnCreate}</span>
          </button>
        )}
      </div>

      {createSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl flex items-center gap-3 text-sm animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>{createSuccess}</span>
        </div>
      )}

      {/* Adjustments History / Drafts Table Card */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-sky-600" />
            <h3 className="text-sm font-bold text-slate-900">
              {t.adjRecentTableTitle}
            </h3>
          </div>
          <button
            onClick={loadAdjustmentsList}
            disabled={loadingList}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-medium rounded-lg shadow-sm transition-all cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingList ? 'animate-spin' : ''}`} />
            <span>{t.refresh}</span>
          </button>
        </div>

        {/* Live Filter & Search Toolbar */}
        <div className="p-4 border-b border-slate-100 bg-white flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <form onSubmit={handleLookup} className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={filterSearch}
              onChange={(e) => setFilterSearch(e.target.value)}
              placeholder={t.adjSearchTablePlaceholder}
              className="w-full h-9 pl-9 pr-8 text-xs sm:text-sm bg-white border border-slate-200/90 hover:border-slate-300 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 font-mono transition-all"
            />
            {loadingLookup ? (
              <RefreshCw className="w-3.5 h-3.5 text-sky-600 absolute right-3 top-1/2 -translate-y-1/2 animate-spin pointer-events-none" />
            ) : filterSearch ? (
              <button
                type="button"
                onClick={() => setFilterSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                title={t.adjClearSearchTitle}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : null}
          </form>

          <div className="flex items-center gap-2">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="h-9 text-xs sm:text-sm bg-white border border-slate-200/90 hover:border-slate-300 rounded-lg px-3 text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 cursor-pointer transition-all"
            >
              <option value="all">{t.adjFilterStatusAll}</option>
              <option value="draft">{t.statusDraft}</option>
              <option value="pending">{t.statusPendingApproval}</option>
              <option value="approved">{t.statusApproved}</option>
              <option value="rejected">{t.statusRejected}</option>
              <option value="cancelled">{t.statusCancelled}</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50/90 border-b border-slate-200/80 text-xs uppercase font-semibold text-slate-500 tracking-wider">
              <tr>
                <th className="px-5 py-3.5 whitespace-nowrap min-w-[150px]">{t.adjTableDocNo}</th>
                <th className="px-5 py-3.5 min-w-[200px]">{t.adjTableReason}</th>
                <th className="px-5 py-3.5 whitespace-nowrap min-w-[130px]">{t.adjTableCreator}</th>
                <th className="px-5 py-3.5 whitespace-nowrap min-w-[130px]">{t.adjTableDate}</th>
                <th className="px-5 py-3.5 text-center whitespace-nowrap min-w-[130px]">{t.adjTableStatus}</th>
                <th className="px-5 py-3.5 text-center whitespace-nowrap min-w-[120px]">{t.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {loadingList && adjustmentsList.length === 0 ? (
                [0, 1, 2, 3, 4].map((row) => (
                  <tr key={row}>
                    <td className="px-5 py-4"><div className="h-4 w-28 skeleton" /></td>
                    <td className="px-5 py-4"><div className="h-4 w-48 skeleton" /></td>
                    <td className="px-5 py-4"><div className="h-4 w-24 skeleton" /></td>
                    <td className="px-5 py-4"><div className="h-4 w-28 skeleton" /></td>
                    <td className="px-5 py-4"><div className="h-5 w-20 mx-auto rounded-full skeleton" /></td>
                    <td className="px-5 py-4"><div className="h-7 w-24 mx-auto skeleton" /></td>
                  </tr>
                ))
              ) : filteredList.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-400">
                    {adjustmentsList.length === 0 ? t.adjNoData : t.adjNoMatchSearch}
                  </td>
                </tr>
              ) : (
                filteredList.map((item) => {
                  const isSelected = adjustment?.id === item.id;
                  return (
                    <tr
                      key={item.id}
                      className={`hover:bg-slate-50/80 transition-colors ${isSelected ? 'bg-sky-50/60 border-l-2 border-l-sky-600 font-medium' : ''
                        }`}
                    >
                      <td className="px-5 py-3.5 font-mono font-bold text-slate-800 whitespace-nowrap tabular-nums">
                        {item.adjustmentNo}
                      </td>
                      <td className="px-5 py-3.5 text-slate-700">
                        {item.reason}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600 whitespace-nowrap">
                        {item.creatorName || t.userDefaultRole}
                      </td>
                      <td className="px-5 py-3.5 text-slate-500 whitespace-nowrap font-mono tabular-nums">
                        {new Date(item.createdAt).toLocaleString(locale, {
                          dateStyle: 'short',
                          timeStyle: 'short',
                        })}
                      </td>
                      <td className="px-5 py-3.5 text-center whitespace-nowrap">
                        <div className="inline-flex items-center justify-center gap-1.5 flex-wrap">
                          {renderStatusBadge(item.status, 'sm')}
                          {isDraftExpired(item.status, item.createdAt) && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                              <AlertCircle className="w-3 h-3 text-rose-500" />
                              <span>{t.adjStatusExpired}</span>
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-center whitespace-nowrap">
                        <button
                          onClick={() => handleSelectAdjustment(item.id)}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors shadow-sm cursor-pointer ${isSelected
                              ? 'bg-[#0B192C] text-white'
                              : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200'
                            }`}
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>{(item.status === 'draft' || item.status === 'pending') ? t.adjBtnViewOrApprove : t.adjBtnViewDetail}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Lookup / Detail Error Alert */}
      {lookupError && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm rounded-xl flex items-center gap-2 animate-fadeIn">
          <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
          <span>{lookupError}</span>
        </div>
      )}

      {/* Adjustment Detail View */}
      {adjustment && (() => {
        const isSelectedExpired = isDraftExpired(
          adjustment.status,
          adjustment.createdAt ?? adjustmentsList.find((a) => a.id === adjustment.id)?.createdAt,
        );
        return (
        <div className="bg-white rounded-xl border border-slate-200/90 ring-1 ring-sky-500/10 shadow-md overflow-hidden animate-fadeIn">
          {/* Status banner */}
          <div className="p-6 bg-slate-50/70 border-b border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <span className="text-lg sm:text-xl font-bold font-mono text-slate-900 tabular-nums">
                  {adjustment.adjustmentNo}
                </span>
                {renderStatusBadge(adjustment.status, 'md')}
                {isSelectedExpired && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-200">
                    <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                    <span>{t.adjStatusExpired}</span>
                  </span>
                )}
              </div>
              <p className="text-sm text-slate-600 mt-2">
                <strong className="text-slate-700">{t.adjReasonHeader}</strong> {adjustment.reason}
              </p>
            </div>

            {/* Admin Approval action */}
            {(adjustment.status === 'draft' || adjustment.status === 'pending') && (
              <div>
                {isAdmin ? (
                  <button
                    onClick={handleApprove}
                    disabled={approving || isSelectedExpired}
                    title={isSelectedExpired ? t.adjExpiredNoticeTitle : undefined}
                    className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {approving ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4" />
                    )}
                    <span>{t.adjBtnAdminApprove}</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5 text-xs text-amber-700 bg-amber-50 px-3 py-2 rounded-xl border border-amber-200">
                    <ShieldAlert className="w-4 h-4" />
                    <span>{t.adjAdminOnlyApprove}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {isSelectedExpired && (
            <div className="p-4 bg-rose-50 border-b border-rose-200 flex items-start gap-2.5 text-rose-800">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm space-y-0.5">
                <div className="font-semibold">{t.adjExpiredNoticeTitle}</div>
                <div className="text-rose-700">{t.adjExpiredNoticeDesc}</div>
              </div>
            </div>
          )}

          {approveMessage && (
            <div
              className={`p-4 text-sm border-b ${approveMessage.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border-rose-200'
                }`}
            >
              {approveMessage.text}
            </div>
          )}

          {/* Lines Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50/90 border-b border-slate-200/80 text-xs uppercase font-semibold text-slate-500 tracking-wider">
                <tr>
                  <th className="px-6 py-3.5">{t.adjTablePartHeader}</th>
                  <th className="px-6 py-3.5">{t.adjTableWarehouseHeader}</th>
                  <th className="px-6 py-3.5 text-right">{t.adjTableColBefore}</th>
                  <th className="px-6 py-3.5 text-right">{t.adjTableColAfter}</th>
                  <th className="px-6 py-3.5 text-right">{t.adjTableColDiff}</th>
                  {(adjustment.status === 'draft' || adjustment.status === 'pending') && !isSelectedExpired && hasPermission('inventory.update') && (
                    <th className="px-6 py-3.5 text-center">{t.actions}</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {adjustment.lines.map((line) => {
                  const before = parseFloat(line.quantityBefore);
                  const after = parseFloat(line.quantityAfter);
                  const diffVal = after - before;
                  const isEditing = editingLineId === line.id;

                  return (
                    <tr key={line.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-semibold text-slate-800">{line.partName}</div>
                        <div className="text-xs font-mono text-slate-400 mt-0.5">{line.partNo}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-slate-700 font-medium">{line.warehouseName}</div>
                        <div className="text-xs text-slate-400 mt-0.5">{t.adjLocationPrefix} {line.locationName}</div>
                      </td>
                      <td className="px-6 py-4 text-right font-mono font-medium text-slate-600 tabular-nums">
                        {line.quantityBefore}
                      </td>
                      <td className="px-6 py-4 text-right tabular-nums">
                        {isEditing ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <input
                              type="text"
                              value={editQuantity}
                              onChange={(e) => setEditQuantity(e.target.value)}
                              className="w-24 px-2.5 py-1 text-right font-mono text-sm border border-sky-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                              placeholder="0.000"
                            />
                            <button
                              onClick={() => handleUpdateLine(line.id)}
                              disabled={updatingLine}
                              className="p-1.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors cursor-pointer"
                              title={t.save}
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setEditingLineId(null)}
                              className="p-1.5 bg-slate-200 text-slate-600 rounded-lg hover:bg-slate-300 transition-colors cursor-pointer"
                              title={t.cancel}
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <span className="font-mono font-bold text-slate-900">{line.quantityAfter}</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right font-mono font-bold tabular-nums">
                        <span className={diffVal > 0 ? 'text-emerald-600' : diffVal < 0 ? 'text-rose-600' : 'text-slate-400'}>
                          {diffVal > 0 ? `+${diffVal.toFixed(3)}` : diffVal.toFixed(3)}
                        </span>
                      </td>
                      {(adjustment.status === 'draft' || adjustment.status === 'pending') && !isSelectedExpired && hasPermission('inventory.update') && (
                        <td className="px-6 py-4 text-center">
                          {!isEditing && (
                            <button
                              onClick={() => {
                                setEditingLineId(line.id);
                                setEditQuantity(line.quantityAfter);
                              }}
                              className="text-xs text-sky-600 hover:text-sky-700 font-semibold hover:underline cursor-pointer"
                            >
                              {t.adjBtnEditQty}
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
        );
      })()}

      {/* Create Draft Modal */}
      {showCreateModal && typeof document !== 'undefined' && createPortal(
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowCreateModal(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px] animate-fadeIn"
        >
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200/90 ring-1 ring-slate-900/5 max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-scale-up">
            <div className="h-1 w-full bg-sky-600 shrink-0" />
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200/80 bg-white flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-sky-50 border border-sky-200/70 text-sky-700 rounded-xl flex items-center justify-center shrink-0">
                  <ClipboardList className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900">{t.adjModalTitle}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{t.adjModalSubtitle}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {loadingDropdowns ? (
              <div className="py-16 flex flex-col items-center justify-center text-slate-400 gap-2">
                <RefreshCw className="w-6 h-6 animate-spin text-sky-500" />
                <span className="text-xs">{t.loading}</span>
              </div>
            ) : (
              <form onSubmit={handleCreateDraft} className="flex-1 flex flex-col overflow-hidden">
                <div className="p-6 space-y-5 overflow-y-auto flex-1">
                  {createError && (
                    <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2 animate-shake">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      <span className="font-medium">{createError}</span>
                    </div>
                  )}

                  {/* เหตุผลการปรับสต็อก */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {t.adjReasonLabel}
                    </label>
                    <input
                      type="text"
                      required
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder={t.adjReasonPlaceholder}
                      className="w-full px-3.5 py-2 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 outline-none text-sm text-slate-800 transition-all"
                    />
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {[
                        t.adjQuickReasonMonthly,
                        t.adjQuickReasonDamage,
                        t.adjQuickReasonLost,
                        t.adjQuickReasonSurplus,
                      ].map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setReason(r)}
                          className="px-2.5 py-1 bg-slate-100 hover:bg-sky-50 hover:text-sky-700 text-slate-600 text-[11px] font-medium rounded-lg transition-colors border border-slate-200/80 cursor-pointer"
                        >
                          + {r}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* รายการสินค้าในใบปรับปรุง */}
                  <div className="space-y-3 pt-2">
                    <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
                      <div className="flex items-center gap-2">
                        <Layers className="w-4 h-4 text-sky-600" />
                        <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                          {t.adjDraftItemsCount} ({draftLines.length} {t.itemsUnit})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleAddLine}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-50 text-sky-700 hover:bg-sky-100 rounded-xl text-xs font-semibold transition-colors border border-sky-200/80 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{t.adjBtnAddLine}</span>
                      </button>
                    </div>

                    <div className="space-y-3">
                      {draftLines.map((line, idx) => {
                        const prod = products.find((p) => p.id === line.itemId);
                        const currentQty = prod ? Number(prod.quantityOnHand) : 0;
                        const newQty = line.quantityAfter !== '' && !isNaN(Number(line.quantityAfter)) ? Number(line.quantityAfter) : null;
                        const diff = newQty !== null ? newQty - currentQty : null;

                        return (
                          <div
                            key={line.tempId}
                            className="p-4 bg-slate-50/70 border border-slate-200/80 rounded-xl relative space-y-3 hover:border-slate-300 transition-colors"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-slate-700 flex items-center gap-2">
                                <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-[10px] font-mono tabular-nums">
                                  {idx + 1}
                                </span>
                                <span>{t.adjItemNumber} {idx + 1}</span>
                              </span>
                              {draftLines.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveLine(line.tempId)}
                                  className="text-slate-400 hover:text-rose-600 p-1 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                                  title={t.adjDeleteLine}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
                              {/* Product Select */}
                              <div className="md:col-span-5">
                                <label className="block text-[11px] font-semibold text-slate-600 mb-1 flex items-center gap-1">
                                  <Package className="w-3 h-3 text-sky-600" />
                                  <span>{t.adjSelectProduct}</span>
                                </label>
                                <select
                                  required
                                  value={line.itemId}
                                  onChange={(e) => handleUpdateDraftLine(line.tempId, 'itemId', e.target.value)}
                                  className="w-full px-2.5 py-2 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 outline-none text-xs text-slate-800 transition-all"
                                >
                                  {products.map((p) => (
                                    <option key={p.id} value={p.id}>
                                      [{p.partNo || 'NO-SKU'}] {p.partName}
                                    </option>
                                  ))}
                                </select>
                                {prod && (
                                  <div className="mt-1.5 text-[11px] text-slate-500 tabular-nums">
                                    {t.adjSystemStock} <span className="font-semibold text-slate-700 font-mono">{prod.quantityOnHand} {prod.unitAbbreviation || t.itemsUnit}</span>
                                  </div>
                                )}
                              </div>

                              {/* Warehouse Select */}
                              <div className="md:col-span-4">
                                <label className="block text-[11px] font-semibold text-slate-600 mb-1 flex items-center gap-1">
                                  <Building2 className="w-3 h-3 text-sky-600" />
                                  <span>{t.adjSelectWarehouse}</span>
                                </label>
                                <select
                                  required
                                  value={line.warehouseId}
                                  onChange={(e) => handleUpdateDraftLine(line.tempId, 'warehouseId', e.target.value)}
                                  className="w-full px-2.5 py-2 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 outline-none text-xs text-slate-800 transition-all"
                                >
                                  {warehouses.map((w) => (
                                    <option key={w.id} value={w.id}>
                                      {w.name} ({w.code})
                                    </option>
                                  ))}
                                </select>
                              </div>

                              {/* New Quantity */}
                              <div className="md:col-span-3">
                                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                                  {t.adjCountedQty}
                                </label>
                                <input
                                  type="text"
                                  required
                                  value={line.quantityAfter}
                                  onChange={(e) => handleUpdateDraftLine(line.tempId, 'quantityAfter', e.target.value)}
                                  placeholder={t.adjQtyPlaceholder}
                                  className="w-full px-2.5 py-2 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 outline-none font-mono text-xs text-slate-800 tabular-nums transition-all"
                                />
                                {diff !== null && (
                                  <div className="mt-1.5 text-[11px] tabular-nums">
                                    <span className={`font-mono font-bold px-1.5 py-0.5 rounded ${diff > 0 ? 'bg-emerald-50 text-emerald-700' : diff < 0 ? 'bg-rose-50 text-rose-700' : 'bg-slate-100 text-slate-500'}`}>
                                      {diff > 0 ? `+${diff.toFixed(3)}` : diff < 0 ? `${diff.toFixed(3)}` : '±0.000'}
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={handleAddLine}
                      className="w-full py-2.5 border-2 border-dashed border-slate-200 hover:border-sky-400 hover:bg-sky-50/40 text-slate-500 hover:text-sky-600 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{t.adjAddLineToDraft}</span>
                    </button>
                  </div>
                </div>

                {/* Footer */}
                <div className="px-6 py-3.5 bg-slate-50/80 border-t border-slate-200/80 flex items-center justify-between flex-shrink-0">
                  <div className="text-xs text-slate-500 tabular-nums">
                    {t.total} <span className="font-bold text-slate-800">{draftLines.length}</span> {t.itemsUnit}
                  </div>
                  <div className="flex gap-2.5">
                    <button
                      type="button"
                      onClick={() => setShowCreateModal(false)}
                      className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-xl text-sm font-medium transition-colors cursor-pointer"
                    >
                      {t.cancel}
                    </button>
                    <button
                      type="submit"
                      disabled={creating}
                      className="px-5 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-semibold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {creating && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                      <span>{creating ? t.adjSavingDraft : `${t.adjBtnSaveDraft} (${draftLines.length} ${t.itemsUnit})`}</span>
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
};
