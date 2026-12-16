import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../lib/api';
import type {
  StockAdjustmentDirection,
  StockAdjustmentDetail,
  StockAdjustmentListItem,
  AdjustmentLotOption,
} from '../types';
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
  X,
  FileText,
  Eye,
  Plus,
  Trash2,
  Layers,
  XCircle,
  ChevronDown,
  Check,
} from 'lucide-react';

interface DraftLineItem {
  tempId: string;
  lotLineKey: string; // `${lotId}:${partId}`
  itemId: string;
  lotId: string;
  quantityToRemove: string;
}

function generateTempId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'draft_' + Math.random().toString(36).substring(2, 9) + '_' + Date.now();
}

const ADJUSTMENT_EXPIRY_MS = 24 * 60 * 60 * 1000;

function isDraftExpired(status: string, createdAt?: string): boolean {
  if (status === 'expired') return true;
  if (!createdAt || (status !== 'draft' && status !== 'pending')) return false;
  const createdMs = Date.parse(createdAt);
  return !Number.isNaN(createdMs) && Date.now() - createdMs > ADJUSTMENT_EXPIRY_MS;
}

interface AdjustmentsPageProps {
  initialFilterStatus?: string;
  filterNonce?: number;
}

export const AdjustmentsPage: React.FC<AdjustmentsPageProps> = ({
  initialFilterStatus = 'all',
  filterNonce = 0,
}) => {
  const { user, isAdmin, hasPermission } = useAuth();
  const { t, language, locale } = useLanguage();
  const isEn = language === 'en';

  // Adjustments List state
  const [adjustmentsList, setAdjustmentsList] = useState<StockAdjustmentListItem[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [filterSearch, setFilterSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>(initialFilterStatus);

  useEffect(() => {
    setFilterStatus(initialFilterStatus);
  }, [initialFilterStatus, filterNonce]);

  // Selected adjustment detail state
  const [adjustment, setAdjustment] = useState<StockAdjustmentDetail | null>(null);
  const [loadingLookup, setLoadingLookup] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);

  // Create modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [direction, setDirection] = useState<StockAdjustmentDirection>('decrease');
  const [reason, setReason] = useState('');
  const [draftLines, setDraftLines] = useState<DraftLineItem[]>([]);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [createSuccess, setCreateSuccess] = useState<string | null>(null);

  // Available stocked lot lines from GET /inventory/stock-adjustments/lot-lines-search
  const [lotOptions, setLotOptions] = useState<AdjustmentLotOption[]>([]);
  const [loadingDropdowns, setLoadingDropdowns] = useState(false);
  const [openLotDropdownId, setOpenLotDropdownId] = useState<string | null>(null);
  const [lotDropdownRect, setLotDropdownRect] = useState<{
    top: number;
    bottom: number;
    left: number;
    width: number;
  } | null>(null);
  const [lotSearchQuery, setLotSearchQuery] = useState('');

  const closeLotDropdown = useCallback(() => {
    setOpenLotDropdownId(null);
    setLotDropdownRect(null);
    setLotSearchQuery('');
  }, []);

  // Close searchable lot dropdown when clicking outside or resizing window
  useEffect(() => {
    if (!openLotDropdownId) return;
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && !target.closest('[data-adj-lot-combobox]')) {
        closeLotDropdown();
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLotDropdown();
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', closeLotDropdown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', closeLotDropdown);
    };
  }, [openLotDropdownId, closeLotDropdown]);

  const sanitizeDecimalInput = (raw: string): string => {
    const cleaned = raw.replace(/[^0-9.]/g, '');
    const parts = cleaned.split('.');
    if (parts.length <= 1) return parts[0];
    return `${parts[0]}.${parts.slice(1).join('').slice(0, 3)}`;
  };

  // Approval / Rejection state
  const [approving, setApproving] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [confirmAction, setConfirmAction] = useState<'approve' | 'reject' | null>(null);
  const [approveMessage, setApproveMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (!confirmAction) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !approving && !rejecting) {
        setConfirmAction(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmAction, approving, rejecting]);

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
      (item.adjustmentNo || '').toLowerCase().includes(q) ||
      (item.reason || '').toLowerCase().includes(q) ||
      (item.creatorName && item.creatorName.toLowerCase().includes(q));
    const matchesStatus =
      filterStatus === 'all' ||
      (filterStatus === 'expired'
        ? item.status === 'expired' || isDraftExpired(item.status, item.createdAt)
        : item.status === filterStatus);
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
      case 'expired':
      case 'cancelled':
        return (
          <span className={`${baseClass} bg-slate-100 text-slate-800 border border-slate-200`}>
            <X className={iconClass} />
            <span>{status === 'expired' ? t.adjStatusExpired : t.statusCancelled}</span>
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

  const visibleLotOptions =
    direction === 'decrease'
      ? lotOptions.filter((o) => Number(o.remainingQuantity) > 0)
      : lotOptions;

  const handleOpenCreateModal = async () => {
    setShowCreateModal(true);
    setDirection('decrease');
    setCreateError(null);
    setLoadingDropdowns(true);

    try {
      const lots = await api.searchAdjustmentLots(undefined, { includeEmpty: true });
      setLotOptions(lots);

      const first = lots.find((o) => Number(o.remainingQuantity) > 0) || lots[0];
      setDraftLines([
        {
          tempId: generateTempId(),
          lotLineKey: first ? `${first.lotId}:${first.partId}` : '',
          itemId: first?.partId ?? '',
          lotId: first?.lotId ?? '',
          quantityToRemove: '1',
        },
      ]);
    } catch (err) {
      console.error('Failed to load stocked lots for adjustment', err);
      setCreateError(t.adjErrLoadMeta);
    } finally {
      setLoadingDropdowns(false);
    }
  };

  const handleDirectionChange = (nextDir: StockAdjustmentDirection) => {
    if (nextDir === direction) return;
    setDirection(nextDir);
    setCreateError(null);
    closeLotDropdown();
    if (nextDir === 'decrease') {
      // Clear any line whose selected lot has 0 remaining stock when switching to decrease
      const stocked = lotOptions.filter((o) => Number(o.remainingQuantity) > 0);
      setDraftLines((prev) =>
        prev.map((l) => {
          const opt = lotOptions.find((o) => `${o.lotId}:${o.partId}` === l.lotLineKey);
          if (opt && Number(opt.remainingQuantity) <= 0) {
            const fallback = stocked[0];
            return {
              ...l,
              lotLineKey: fallback ? `${fallback.lotId}:${fallback.partId}` : '',
              itemId: fallback?.partId ?? '',
              lotId: fallback?.lotId ?? '',
            };
          }
          return l;
        }),
      );
    }
  };

  const handleAddLine = () => {
    const usedKeys = new Set(draftLines.map((d) => d.lotLineKey).filter(Boolean));
    const nextOption = visibleLotOptions.find((o) => !usedKeys.has(`${o.lotId}:${o.partId}`));
    if (!nextOption) return;

    setDraftLines((prev) => [
      ...prev,
      {
        tempId: generateTempId(),
        lotLineKey: `${nextOption.lotId}:${nextOption.partId}`,
        itemId: nextOption.partId,
        lotId: nextOption.lotId,
        quantityToRemove: '1',
      },
    ]);
  };

  const handleRemoveLine = (tempId: string) => {
    if (draftLines.length <= 1) return;
    setDraftLines((prev) => prev.filter((l) => l.tempId !== tempId));
  };

  const handleSelectLotOption = (tempId: string, compositeKey: string) => {
    const isDuplicate = draftLines.some(
      (l) => l.tempId !== tempId && l.lotLineKey === compositeKey,
    );
    if (isDuplicate) return;

    const found = lotOptions.find((o) => `${o.lotId}:${o.partId}` === compositeKey);
    setDraftLines((prev) =>
      prev.map((l) =>
        l.tempId === tempId
          ? {
              ...l,
              lotLineKey: compositeKey,
              itemId: found?.partId ?? '',
              lotId: found?.lotId ?? '',
            }
          : l,
      ),
    );
  };

  const handleQuantityChange = (tempId: string, value: string) => {
    setDraftLines((prev) =>
      prev.map((l) => (l.tempId === tempId ? { ...l, quantityToRemove: value } : l)),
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
      if (!line.itemId || !line.lotId) {
        setCreateError(
          isEn
            ? `Line ${i + 1}: Please select an item and lot.`
            : `${t.issueItemNo} ${i + 1}: กรุณาเลือกสินค้าและล็อตที่ต้องการปรับลด`,
        );
        return;
      }

      const qtyTrimmed = line.quantityToRemove.trim();
      const qtyNum = Number(qtyTrimmed);
      if (!qtyTrimmed || !decimalRegex.test(qtyTrimmed) || qtyNum <= 0) {
        setCreateError(
          isEn
            ? `Line ${i + 1}: Adjustment quantity must be greater than 0.`
            : `${t.issueItemNo} ${i + 1}: กรุณาระบุจำนวนที่ต้องการปรับยอดมากกว่า 0`,
        );
        return;
      }

      const opt = lotOptions.find((o) => o.lotId === line.lotId && o.partId === line.itemId);
      if (direction === 'decrease' && opt && qtyNum > Number(opt.remainingQuantity)) {
        setCreateError(
          isEn
            ? `Line ${i + 1}: Exceeds available lot quantity (${qtyNum} > ${opt.remainingQuantity}).`
            : `${t.issueItemNo} ${i + 1}: จำนวนที่ตัดออกเกินยอดพร้อมใช้ในล็อต (${qtyNum} > ${opt.remainingQuantity})`,
        );
        return;
      }

      const targetKey = `${line.lotId}:${line.itemId}`;
      if (targetSet.has(targetKey)) {
        setCreateError(
          `${t.adjErrDuplicateLine} ("${opt?.description || line.itemId} - ${opt?.lotNo || line.lotId}")`,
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
          itemId: l.itemId,
          lotId: l.lotId,
          quantityToRemove: l.quantityToRemove.trim(),
        })),
        direction,
      );

      setCreateSuccess(`${t.adjCreateSuccessPrefix}: ${result.adjustmentNo} (${draftLines.length} ${t.itemsUnit})`);
      const detail = await api.getAdjustmentDetail(result.id);
      setAdjustment(detail);
      loadAdjustmentsList();

      setReason('');
      setShowCreateModal(false);
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : t.adjErrCreateFallback);
    } finally {
      setCreating(false);
    }
  };

  const handleApprove = () => {
    if (!adjustment || approving || rejecting) return;
    setConfirmAction('approve');
  };

  const executeApprove = async () => {
    if (!adjustment || approving || rejecting) return;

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
      setConfirmAction(null);
    } catch (err) {
      setApproveMessage({
        type: 'error',
        text: err instanceof Error ? err.message : t.adjErrApproveFallback,
      });
      setConfirmAction(null);
    } finally {
      setApproving(false);
    }
  };

  const handleReject = () => {
    if (!adjustment || approving || rejecting) return;
    setConfirmAction('reject');
  };

  const executeReject = async () => {
    if (!adjustment || approving || rejecting) return;

    setRejecting(true);
    setApproveMessage(null);

    try {
      await api.rejectAdjustment(adjustment.id);
      setApproveMessage({
        type: 'success',
        text: isEn
          ? `Adjustment ${adjustment.adjustmentNo} has been rejected.`
          : `ปฏิเสธใบปรับยอด ${adjustment.adjustmentNo} และคืนยอดจองเรียบร้อยแล้ว`,
      });
      const updated = await api.getAdjustmentDetail(adjustment.id);
      setAdjustment(updated);
      loadAdjustmentsList();
      setConfirmAction(null);
    } catch (err) {
      setApproveMessage({
        type: 'error',
        text: err instanceof Error ? err.message : t.error,
      });
      setConfirmAction(null);
    } finally {
      setRejecting(false);
    }
  };

  const canCreate = hasPermission('stock_adjustments.create') || isAdmin;
  const canApprove = hasPermission('stock_adjustments.approve') || isAdmin;
  const isSelfCreated = Boolean(
    adjustment?.createdBy && user?.userId && adjustment.createdBy === user.userId,
  );

  const usedLotKeys = new Set(draftLines.map((d) => d.lotLineKey).filter(Boolean));
  const hasUnusedLotOption = visibleLotOptions.some(
    (o) => !usedLotKeys.has(`${o.lotId}:${o.partId}`),
  );
  const requestedByLotKey = draftLines.reduce<Record<string, number>>((acc, d) => {
    if (!d.lotLineKey) return acc;
    const q = Number(d.quantityToRemove);
    if (!isNaN(q) && q > 0) {
      acc[d.lotLineKey] = (acc[d.lotLineKey] || 0) + q;
    }
    return acc;
  }, {});
  const lotKeyCounts = draftLines.reduce<Record<string, number>>((acc, d) => {
    if (!d.lotLineKey) return acc;
    acc[d.lotLineKey] = (acc[d.lotLineKey] || 0) + 1;
    return acc;
  }, {});
  const hasInvalidDraftLine = draftLines.some((d) => {
    if (!d.lotLineKey) return true;
    if ((lotKeyCounts[d.lotLineKey] || 0) > 1) return true;
    const opt = lotOptions.find((o) => `${o.lotId}:${o.partId}` === d.lotLineKey);
    const avail = opt ? Number(opt.remainingQuantity) : 0;
    const qty = Number(d.quantityToRemove);
    if (isNaN(qty) || qty <= 0) return true;
    if (direction === 'decrease') {
      const totalReq = requestedByLotKey[d.lotLineKey] ?? qty;
      return avail <= 0 || qty > avail || totalReq > avail;
    }
    return false;
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight font-display flex items-center gap-2.5">
            <ClipboardList className="w-6 h-6 text-sky-600 shrink-0" />
            <span>{t.adjTitle}</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {t.adjSubtitle}
          </p>
        </div>

        {canCreate && (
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

      {/* Adjustments History Table Card */}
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
              <option value="pending">{t.statusPendingApproval}</option>
              <option value="approved">{t.statusApproved}</option>
              <option value="rejected">{t.statusRejected}</option>
              <option value="expired">{t.adjStatusExpired}</option>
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
                  <td colSpan={6} className="px-5 py-12 text-center text-slate-400">
                    <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
                      <ClipboardList className="w-6 h-6" />
                    </div>
                    <p className="font-semibold text-sm text-slate-600">
                      {adjustmentsList.length === 0 ? t.adjNoData : t.adjNoMatchSearch}
                    </p>
                    {(filterSearch || filterStatus !== 'all') && (
                      <button
                        type="button"
                        onClick={() => {
                          setFilterSearch('');
                          setFilterStatus('all');
                        }}
                        className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>{t.prodClearFilters}</span>
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                filteredList.map((item) => {
                  const isSelected = adjustment?.id === item.id;
                  return (
                    <tr
                      key={item.id}
                      className={`hover:bg-slate-50/80 transition-colors ${
                        isSelected ? 'bg-sky-50/60 border-l-2 border-l-sky-600 font-medium' : ''
                      }`}
                    >
                      <td className="px-5 py-3.5 font-mono font-bold text-slate-800 whitespace-nowrap tabular-nums">
                        <div className="flex items-center gap-2">
                          <span>{item.adjustmentNo}</span>
                          <span
                            className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-sans font-bold border ${
                              item.direction === 'increase'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-rose-50 text-rose-700 border-rose-200'
                            }`}
                          >
                            {item.direction === 'increase'
                              ? isEn ? '+ Inc' : '+ เพิ่ม'
                              : isEn ? '− Dec' : '− ลด'}
                          </span>
                        </div>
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
                          {item.status !== 'expired' && isDraftExpired(item.status, item.createdAt) && (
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
                          className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors shadow-sm cursor-pointer ${
                            isSelected
                              ? 'bg-[#0B192C] text-white'
                              : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200'
                          }`}
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>
                            {item.status === 'draft' || item.status === 'pending'
                              ? t.adjBtnViewOrApprove
                              : t.adjBtnViewDetail}
                          </span>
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
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                      adjustment.direction === 'increase'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}
                  >
                    {adjustment.direction === 'increase'
                      ? isEn ? '+ Stock Increase' : '+ ปรับเพิ่มสต็อก'
                      : isEn ? '− Stock Decrease' : '− ปรับลดสต็อก'}
                  </span>
                  {renderStatusBadge(adjustment.status, 'md')}
                  {adjustment.status !== 'expired' && isSelectedExpired && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-200">
                      <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                      <span>{t.adjStatusExpired}</span>
                    </span>
                  )}
                </div>
                <p className="text-sm text-slate-600 mt-2">
                  <strong className="text-slate-700">{t.adjReasonHeader}</strong> {adjustment.reason}
                </p>
                {adjustment.approvedBy && (
                  <p className="text-xs text-slate-500 mt-1">
                    {isEn ? 'Reviewed by:' : 'ผู้พิจารณา:'} <span className="font-semibold text-slate-700">{adjustment.approvedBy}</span>
                  </p>
                )}
              </div>

              {/* Approval / Rejection actions (v229: requires stock_adjustments.approve + no self-approval) */}
              {(adjustment.status === 'draft' || adjustment.status === 'pending') && (
                <div className="flex flex-wrap items-center gap-2.5">
                  {canApprove ? (
                    <>
                      <button
                        type="button"
                        onClick={handleReject}
                        disabled={approving || rejecting || isSelectedExpired}
                        className="flex items-center gap-1.5 px-4 py-2.5 bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 text-sm font-semibold rounded-xl shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                      >
                        {rejecting ? (
                          <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                          <XCircle className="w-4 h-4" />
                        )}
                        <span>{isEn ? 'Reject' : 'ปฏิเสธคำขอ'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleApprove}
                        disabled={approving || rejecting || isSelectedExpired || isSelfCreated}
                        title={
                          isSelectedExpired
                            ? t.adjExpiredNoticeTitle
                            : isSelfCreated
                            ? isEn
                              ? 'You cannot approve a stock adjustment you created yourself'
                              : 'ไม่สามารถอนุมัติใบปรับยอดที่ตนเองสร้างได้ (ต้องให้ผู้มีสิทธิ์ท่านอื่นอนุมัติ)'
                            : undefined
                        }
                        className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                      >
                        {approving ? (
                          <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4" />
                        )}
                        <span>{t.adjBtnAdminApprove}</span>
                      </button>
                    </>
                  ) : (
                    <div className="flex items-center gap-1.5 text-xs text-amber-700 bg-amber-50 px-3 py-2 rounded-xl border border-amber-200">
                      <ShieldAlert className="w-4 h-4" />
                      <span>{t.adjAdminOnlyApprove}</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {canApprove && isSelfCreated && !isSelectedExpired && (adjustment.status === 'draft' || adjustment.status === 'pending') && (
              <div className="p-3.5 bg-amber-50 border-b border-amber-200 flex items-start gap-2.5 text-amber-800">
                <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm">
                  {isEn
                    ? 'Separation of duties: You created this stock adjustment, so another authorized reviewer must approve it. You can still reject/withdraw it yourself.'
                    : 'นโยบายแยกหน้าที่: คุณเป็นผู้สร้างใบปรับยอดนี้ จึงไม่สามารถกดอนุมัติเองได้ (ต้องให้ผู้มีสิทธิ์ท่านอื่นอนุมัติ) แต่คุณยังสามารถกดปฏิเสธ/ยกเลิกคำขอนี้เองได้'}
                </div>
              </div>
            )}

            {isSelectedExpired && (adjustment.status === 'draft' || adjustment.status === 'pending' || adjustment.status === 'expired') && (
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
                className={`p-4 text-sm border-b ${
                  approveMessage.type === 'success'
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
                    <th className="px-6 py-3.5">{isEn ? 'Lot / Warehouse' : 'ล็อตสินค้า / คลัง'}</th>
                    <th className="px-6 py-3.5 text-right">
                      {adjustment.direction === 'increase'
                        ? isEn ? 'Increased Qty' : 'จำนวนที่ปรับเพิ่ม'
                        : isEn ? 'Deducted Qty' : 'จำนวนที่ปรับลด'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {adjustment.lines.map((line) => {
                    const parsedRemoved = parseFloat(line.quantityRemoved || line.quantityAfter || '0');
                    const removedNum = Number.isFinite(parsedRemoved) ? Math.abs(parsedRemoved) : 0;
                    const isIncrease = adjustment.direction === 'increase';
                    return (
                      <tr key={line.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-semibold text-slate-800">{line.partName}</div>
                          <div className="text-xs font-mono text-slate-400 mt-0.5">{line.partNo}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-slate-800 font-mono font-semibold">{line.lotNo || line.locationName}</div>
                          <div className="text-xs text-slate-400 mt-0.5">{line.warehouseName}</div>
                        </td>
                        <td className="px-6 py-4 text-right font-mono font-bold tabular-nums">
                          <span
                            className={`px-2.5 py-1 rounded-lg border ${
                              isIncrease
                                ? 'text-emerald-700 bg-emerald-50 border-emerald-200/70'
                                : 'text-rose-600 bg-rose-50 border-rose-200/70'
                            }`}
                          >
                            {isIncrease ? '+' : '-'}{removedNum.toFixed(3)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        );
      })()}

      {/* Create Adjustment Modal (Lot-based Stock Deduction) */}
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
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isEn
                      ? 'Choose Stock Increase (+) or Decrease (−), select a Lot, and enter the adjustment quantity.'
                      : 'เลือกประเภทการปรับยอด (ปรับเพิ่มหรือปรับลด), เลือกสินค้า/Lot และระบุจำนวนที่ต้องการปรับปรุง'}
                  </p>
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

                  {/* Direction Selector: Increase (+) vs Decrease (−) */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {isEn ? 'Adjustment Type *' : 'ประเภทการปรับยอด *'}
                    </label>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleDirectionChange('decrease')}
                        className={`px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                          direction === 'decrease'
                            ? 'bg-rose-50 border-rose-400 text-rose-800 ring-2 ring-rose-500/15 shadow-sm'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <span className="w-5 h-5 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center font-mono font-bold text-xs">
                          −
                        </span>
                        <span>{isEn ? 'Decrease Stock (−)' : 'ปรับลดสต็อก (−)'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDirectionChange('increase')}
                        className={`px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                          direction === 'increase'
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-800 ring-2 ring-emerald-500/15 shadow-sm'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-mono font-bold text-xs">
                          +
                        </span>
                        <span>{isEn ? 'Increase Stock (+)' : 'ปรับเพิ่มสต็อก (+)'}</span>
                      </button>
                    </div>
                  </div>

                  {visibleLotOptions.length === 0 && (
                    <div className="p-4 bg-amber-50 border border-amber-200 text-amber-900 text-xs rounded-xl flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold">
                          {isEn ? 'No lots available' : 'ยังไม่มี Lot สินค้าที่พร้อมใช้งาน'}
                        </div>
                        <div className="text-amber-800 mt-0.5">
                          {isEn
                            ? 'Please receive stock into a Lot first (Receive Stock) before creating a stock adjustment.'
                            : 'กรุณารับสินค้าเข้าคลัง (Receive Stock) เพื่อให้มี Lot ในระบบก่อนสร้างใบปรับยอดสต็อก'}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Adjustment Reason */}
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

                  {/* Line Items */}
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
                        disabled={lotOptions.length === 0 || !hasUnusedLotOption}
                        title={
                          !hasUnusedLotOption && lotOptions.length > 0
                            ? (isEn ? 'All available lots have been added' : 'เลือกครบทุก Lot ที่มีสต็อกแล้ว')
                            : undefined
                        }
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-50 text-sky-700 hover:bg-sky-100 rounded-xl text-xs font-semibold transition-colors border border-sky-200/80 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>
                          {!hasUnusedLotOption && lotOptions.length > 0
                            ? (isEn ? 'All lots added' : 'เลือกครบทุก Lot แล้ว')
                            : t.adjBtnAddLine}
                        </span>
                      </button>
                    </div>

                    <div className="space-y-3">
                      {draftLines.map((line, idx) => {
                        const selectedOpt = lotOptions.find(
                          (o) => `${o.lotId}:${o.partId}` === line.lotLineKey,
                        );
                        const availQty = selectedOpt ? Number(selectedOpt.remainingQuantity) : 0;
                        const removeQty =
                          line.quantityToRemove !== '' && !isNaN(Number(line.quantityToRemove))
                            ? Number(line.quantityToRemove)
                            : null;
                        const totalReqForLot = line.lotLineKey
                          ? (requestedByLotKey[line.lotLineKey] ?? (removeQty ?? 0))
                          : (removeQty ?? 0);
                        const isDuplicateLot = Boolean(line.lotLineKey) && (lotKeyCounts[line.lotLineKey] || 0) > 1;
                        const isOverLot =
                          direction === 'decrease' &&
                          removeQty !== null &&
                          (removeQty > availQty || totalReqForLot > availQty);
                        const isInvalidQty = removeQty === null || removeQty <= 0;
                        const hasLineErr = isDuplicateLot || isOverLot || isInvalidQty;
                        const afterQty =
                          removeQty !== null
                            ? direction === 'increase'
                              ? availQty + removeQty
                              : availQty - removeQty
                            : null;
                        const usedByOtherRows = new Set(
                          draftLines
                            .filter((d) => d.tempId !== line.tempId && d.lotLineKey)
                            .map((d) => d.lotLineKey),
                        );

                        return (
                          <div
                            key={line.tempId}
                            className={`p-4 border rounded-xl relative space-y-3 transition-colors ${
                              hasLineErr
                                ? 'bg-rose-50/40 border-rose-300'
                                : 'bg-slate-50/70 border-slate-200/80 hover:border-slate-300'
                            }`}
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
                              {/* Searchable Stocked Lot + Item Combobox */}
                              <div className="md:col-span-8" data-adj-lot-combobox>
                                <label className="block text-[11px] font-semibold text-slate-600 mb-1 flex items-center gap-1">
                                  <Package className="w-3 h-3 text-sky-600" />
                                  <span>
                                    {direction === 'increase'
                                      ? isEn ? 'Item & Lot to Increase' : 'เลือกสินค้าและ Lot ที่ต้องการปรับเพิ่ม'
                                      : isEn ? 'Item & Lot to Deduct' : 'เลือกสินค้าและ Lot ที่ต้องการปรับลด'}{' '}
                                    *
                                  </span>
                                </label>
                                {(() => {
                                  const isDropdownOpen = openLotDropdownId === line.tempId;
                                  const q = isDropdownOpen ? lotSearchQuery.trim().toLowerCase() : '';
                                  const filteredLotOptions = q
                                    ? visibleLotOptions.filter(
                                        (o) =>
                                          o.description.toLowerCase().includes(q) ||
                                          o.stockCode.toLowerCase().includes(q) ||
                                          o.lotNo.toLowerCase().includes(q),
                                      )
                                    : visibleLotOptions;

                                  return (
                                    <div className="relative">
                                      <button
                                        type="button"
                                        disabled={lotOptions.length === 0}
                                        onClick={(e) => {
                                          if (isDropdownOpen) {
                                            closeLotDropdown();
                                          } else {
                                            const rect = e.currentTarget.getBoundingClientRect();
                                            setLotDropdownRect({
                                              top: rect.top,
                                              bottom: rect.bottom,
                                              left: rect.left,
                                              width: rect.width,
                                            });
                                            setOpenLotDropdownId(line.tempId);
                                            setLotSearchQuery('');
                                          }
                                        }}
                                        className={`w-full px-3 py-2 bg-white border rounded-xl text-left text-xs transition-all flex items-center justify-between gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                                          isDuplicateLot
                                            ? 'border-rose-400 ring-2 ring-rose-500/15'
                                            : isDropdownOpen
                                              ? 'border-sky-500 ring-2 ring-sky-500/20'
                                              : 'border-slate-200/90 hover:border-slate-300'
                                        }`}
                                      >
                                        <span className="truncate text-slate-800">
                                          {selectedOpt ? (
                                            <>
                                              <span className="font-mono font-semibold text-sky-700 mr-1.5">
                                                [{selectedOpt.stockCode}]
                                              </span>
                                              <span className="font-medium">{selectedOpt.description}</span>
                                              <span className="text-slate-400 mx-1.5">—</span>
                                              <span className="font-mono text-slate-600">{selectedOpt.lotNo}</span>
                                            </>
                                          ) : (
                                            <span className="text-slate-400">
                                              {lotOptions.length === 0
                                                ? isEn
                                                  ? 'No stocked lots'
                                                  : 'ไม่มี Lot คงเหลือ'
                                                : isEn
                                                  ? 'Search & select item / lot...'
                                                  : 'ค้นหาและเลือกสินค้า / Lot...'}
                                            </span>
                                          )}
                                        </span>
                                        <ChevronDown
                                          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                                            isDropdownOpen ? 'rotate-180 text-sky-600' : ''
                                          }`}
                                        />
                                      </button>

                                      {isDropdownOpen &&
                                        lotDropdownRect &&
                                        createPortal(
                                          (() => {
                                            const spaceBelow = window.innerHeight - lotDropdownRect.bottom;
                                            const openUpward = spaceBelow < 280 && lotDropdownRect.top > 280;
                                            const panelStyle: React.CSSProperties = openUpward
                                              ? {
                                                  position: 'fixed',
                                                  left: lotDropdownRect.left,
                                                  width: lotDropdownRect.width,
                                                  bottom: window.innerHeight - lotDropdownRect.top + 6,
                                                }
                                              : {
                                                  position: 'fixed',
                                                  left: lotDropdownRect.left,
                                                  width: lotDropdownRect.width,
                                                  top: lotDropdownRect.bottom + 6,
                                                };
                                            const listMaxH = Math.max(
                                              140,
                                              Math.min(
                                                240,
                                                (openUpward ? lotDropdownRect.top : spaceBelow) - 70,
                                              ),
                                            );
                                            return (
                                              <div
                                                data-adj-lot-combobox
                                                style={panelStyle}
                                                className="z-[80] bg-white border border-slate-200 rounded-xl shadow-2xl ring-1 ring-slate-900/5 overflow-hidden"
                                              >
                                                <div className="p-2 border-b border-slate-100 bg-slate-50/80">
                                                  <div className="relative">
                                                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                                    <input
                                                      type="text"
                                                      autoFocus
                                                      value={lotSearchQuery}
                                                      onChange={(e) => setLotSearchQuery(e.target.value)}
                                                      placeholder={
                                                        isEn
                                                          ? 'Search by product name, stock code, or lot no...'
                                                          : 'พิมพ์ค้นหาชื่อสินค้า, รหัสสต็อก หรือเลข Lot...'
                                                      }
                                                      className="w-full h-8 pl-8 pr-7 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                                                    />
                                                    {lotSearchQuery && (
                                                      <button
                                                        type="button"
                                                        onClick={() => setLotSearchQuery('')}
                                                        className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                                                      >
                                                        <X className="w-3.5 h-3.5" />
                                                      </button>
                                                    )}
                                                  </div>
                                                </div>

                                                <div
                                                  style={{ maxHeight: listMaxH }}
                                                  className="overflow-y-auto divide-y divide-slate-100"
                                                >
                                                  {filteredLotOptions.length === 0 ? (
                                                    <div className="px-3 py-5 text-center text-xs text-slate-400">
                                                      {isEn ? 'No matching items or lots' : 'ไม่พบสินค้าหรือ Lot ที่ค้นหา'}
                                                    </div>
                                                  ) : (
                                                    filteredLotOptions.map((o) => {
                                                      const compositeKey = `${o.lotId}:${o.partId}`;
                                                      const isUsedElsewhere = usedByOtherRows.has(compositeKey);
                                                      const isCurrent = compositeKey === line.lotLineKey;
                                                      return (
                                                        <button
                                                          key={o.lotLineId || compositeKey}
                                                          type="button"
                                                          disabled={isUsedElsewhere}
                                                          onClick={() => {
                                                            handleSelectLotOption(line.tempId, compositeKey);
                                                            closeLotDropdown();
                                                          }}
                                                          className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between gap-2 transition-colors ${
                                                            isCurrent
                                                              ? 'bg-sky-50 text-sky-900'
                                                              : isUsedElsewhere
                                                                ? 'bg-slate-50 text-slate-400 cursor-not-allowed'
                                                                : 'hover:bg-slate-50 text-slate-700 cursor-pointer'
                                                          }`}
                                                        >
                                                          <div className="min-w-0 flex-1">
                                                            <div className="flex items-center gap-1.5">
                                                              <span className="font-mono text-[11px] font-semibold text-sky-700 shrink-0">
                                                                {o.stockCode}
                                                              </span>
                                                              <span className="font-medium truncate">{o.description}</span>
                                                            </div>
                                                            <div className="text-[11px] text-slate-500 font-mono mt-0.5 flex items-center gap-2">
                                                              <span>Lot: {o.lotNo}</span>
                                                              <span className="text-emerald-700 font-semibold">
                                                                {isEn ? 'Avail:' : 'พร้อมตัด:'} {o.remainingQuantity}
                                                              </span>
                                                              {isUsedElsewhere && (
                                                                <span className="text-amber-600 font-sans">
                                                                  ({isEn ? 'Selected' : 'เลือกแล้ว'})
                                                                </span>
                                                              )}
                                                            </div>
                                                          </div>
                                                          {isCurrent && (
                                                            <Check className="w-4 h-4 text-sky-600 shrink-0" />
                                                          )}
                                                        </button>
                                                      );
                                                    })
                                                  )}
                                                </div>
                                              </div>
                                            );
                                          })(),
                                          document.body,
                                        )}
                                    </div>
                                  );
                                })()}
                                {selectedOpt && (
                                  <div className="mt-1.5 text-[11px] text-slate-500 tabular-nums flex items-center gap-3 flex-wrap">
                                    <span>
                                      Lot: <strong className="font-mono text-slate-700">{selectedOpt.lotNo}</strong>
                                    </span>
                                    <span>
                                      {isEn ? 'Available in Lot:' : 'ยอดพร้อมตัดในล็อต:'}{' '}
                                      <strong className="font-mono text-emerald-700">{selectedOpt.remainingQuantity}</strong>
                                    </span>
                                    {isDuplicateLot && (
                                      <span className="text-rose-600 font-semibold">
                                        {isEn ? 'Duplicate lot selected' : 'ไม่สามารถเลือก Lot ซ้ำได้'}
                                      </span>
                                    )}
                                  </div>
                                )}
                              </div>

                              {/* Quantity to Adjust */}
                              <div className="md:col-span-4">
                                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                                  {direction === 'increase'
                                    ? isEn ? 'Qty to Increase' : 'จำนวนที่ต้องการปรับเพิ่ม'
                                    : isEn ? 'Qty to Deduct' : 'จำนวนที่ต้องการตัดออก'}{' '}
                                  *
                                </label>
                                <input
                                  type="text"
                                  inputMode="decimal"
                                  autoComplete="off"
                                  required
                                  disabled={visibleLotOptions.length === 0}
                                  value={line.quantityToRemove}
                                  onChange={(e) =>
                                    handleQuantityChange(line.tempId, sanitizeDecimalInput(e.target.value))
                                  }
                                  placeholder="1 / 0.5"
                                  className={`w-full px-2.5 py-2 border rounded-xl focus:ring-2 outline-none font-mono text-xs tabular-nums transition-all ${
                                    isOverLot || isInvalidQty
                                      ? 'border-rose-400 bg-rose-50/40 text-rose-800 focus:ring-rose-500/20 focus:border-rose-500'
                                      : 'bg-white border-slate-200/90 hover:border-slate-300 focus:ring-sky-500/20 focus:border-sky-500 text-slate-800'
                                  }`}
                                />
                                {afterQty !== null && selectedOpt && (
                                  <div className="mt-1.5 text-[11px] tabular-nums">
                                    <span
                                      className={`font-mono font-bold px-1.5 py-0.5 rounded ${
                                        afterQty < 0 || isOverLot
                                          ? 'bg-rose-100 text-rose-700'
                                          : direction === 'increase'
                                            ? 'bg-emerald-50 text-emerald-700'
                                            : 'bg-slate-100 text-slate-700'
                                      }`}
                                    >
                                      {isOverLot
                                        ? (isEn
                                            ? `Exceeds lot stock (${totalReqForLot} / ${availQty})`
                                            : `เกินยอดพร้อมตัด (${totalReqForLot} / ${availQty})`)
                                        : direction === 'increase'
                                          ? `${isEn ? 'After increase:' : 'คงเหลือหลังเพิ่ม:'} ${afterQty.toFixed(3)}`
                                          : `${isEn ? 'Remaining after:' : 'คงเหลือหลังตัด:'} ${afterQty.toFixed(3)}`}
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {lotOptions.length > 0 && hasUnusedLotOption && (
                      <button
                        type="button"
                        onClick={handleAddLine}
                        className="w-full py-2.5 border-2 border-dashed border-slate-200 hover:border-sky-400 hover:bg-sky-50/40 text-slate-500 hover:text-sky-600 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>{t.adjAddLineToDraft}</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Footer */}
                <div className="px-6 py-3.5 bg-slate-50/80 border-t border-slate-200/80 flex items-center justify-between flex-shrink-0">
                  <div className="text-xs text-slate-500 tabular-nums flex items-center gap-2">
                    <span>
                      {t.total} <span className="font-bold text-slate-800">{draftLines.length}</span> {t.itemsUnit}
                    </span>
                    {hasInvalidDraftLine && (
                      <span className="text-rose-600 font-semibold text-[11px]">
                        • {isEn ? 'Please fix invalid/over-stock lines' : 'กรุณาแก้ไขรายการที่ซ้ำหรือเกินสต็อก'}
                      </span>
                    )}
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
                      disabled={creating || lotOptions.length === 0 || hasInvalidDraftLine}
                      className="px-5 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-semibold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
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

      {/* Approve / Reject Confirm Modal */}
      {confirmAction && adjustment && createPortal(
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn"
          onClick={() => {
            if (!approving && !rejecting) setConfirmAction(null);
          }}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    confirmAction === 'approve'
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-rose-100 text-rose-700'
                  }`}
                >
                  {confirmAction === 'approve' ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    <XCircle className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {confirmAction === 'approve'
                      ? (isEn ? 'Approve Stock Adjustment' : 'ยืนยันการอนุมัติใบปรับยอดสต็อก')
                      : (isEn ? 'Reject Stock Adjustment' : 'ยืนยันการปฏิเสธใบปรับยอดสต็อก')}
                  </h3>
                  <p className="text-xs text-slate-500 font-mono">{adjustment.adjustmentNo}</p>
                </div>
              </div>
              <button
                type="button"
                disabled={approving || rejecting}
                onClick={() => setConfirmAction(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-200/70 rounded-lg transition-colors cursor-pointer disabled:opacity-40"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-3">
              <p className="text-sm text-slate-700 leading-relaxed">
                {confirmAction === 'approve'
                  ? `${t.adjConfirmApprove} (${adjustment.adjustmentNo})`
                  : isEn
                    ? `Reject this stock adjustment request (${adjustment.adjustmentNo}) and release reserved stock?`
                    : `ยืนยันการปฏิเสธใบปรับยอดสต็อก (${adjustment.adjustmentNo}) และคืนยอดที่จองไว้หรือไม่?`}
              </p>
              {adjustment.reason && (
                <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl text-xs text-slate-600">
                  <span className="font-semibold text-slate-700">{t.adjReasonHeader}</span>{' '}
                  {adjustment.reason}
                </div>
              )}
            </div>

            <div className="px-6 py-3.5 bg-slate-50/80 border-t border-slate-100 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={approving || rejecting}
                onClick={() => setConfirmAction(null)}
                className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-xl text-sm font-medium transition-colors cursor-pointer disabled:opacity-50"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                disabled={approving || rejecting}
                onClick={confirmAction === 'approve' ? executeApprove : executeReject}
                className={`px-5 py-2 text-white rounded-xl text-sm font-semibold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                  confirmAction === 'approve'
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                {(approving || rejecting) && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                <span>
                  {confirmAction === 'approve'
                    ? (approving ? (isEn ? 'Approving...' : 'กำลังอนุมัติ...') : (isEn ? 'Confirm Approve' : 'ยืนยันอนุมัติ'))
                    : (rejecting ? (isEn ? 'Rejecting...' : 'กำลังปฏิเสธ...') : (isEn ? 'Confirm Reject' : 'ยืนยันปฏิเสธ'))}
                </span>
              </button>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
};
