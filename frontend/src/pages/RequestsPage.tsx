import React, { useState, useEffect, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import type {
  InventoryRequestKind,
  InventoryRequestRecord,
  InventoryRequestDetail,
  StockReservationRecord,
  InventoryCompanyItem,
  Product,
  SalePaymentRecord,
  SalePaymentSummary,
  RecordSalePaymentPayload,
} from '../types';
import { AuthImage } from '../components/ImageUploadField';
import { SaleStockModal } from '../components/SaleStockModal';
import { RecordPaymentModal } from '../components/RecordPaymentModal';
import {
  openSaleInvoicePdfPreview,
  openDepositReceiptPdfPreview,
} from '../lib/invoicePdf';
import FilterToolbar, {
  type FilterChip,
} from '@/components/ui/filter-toolbar';
import {
  FileCheck2,
  PackageMinus,
  RotateCcw,
  ShoppingBag,
  Lock,
  RefreshCw,
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  AlertCircle,
  X,
  Plus,
  Pencil,
  Truck,
  Printer,
  Coins,
} from 'lucide-react';

interface RequestsPageProps {
  initialStatus?: string;
  filterNonce?: number;
  onStatusChanged?: () => void;
}

type PageTab = InventoryRequestKind | 'reservations';

export const RequestsPage: React.FC<RequestsPageProps> = ({
  initialStatus = 'all',
  filterNonce = 0,
  onStatusChanged,
}) => {
  const { hasPermission, isAdmin } = useAuth();
  const { language, locale } = useLanguage();
  const { showToast } = useToast();
  const isEn = language === 'en';
  const canApproveRequests =
    hasPermission('requisitions.approve') || hasPermission('inventory.approve') || isAdmin;
  const canCreateSale = hasPermission('requisitions.create') || isAdmin;
  const canDeliverSale = hasPermission('requisitions.approve') || isAdmin;

  const [activeTab, setActiveTab] = useState<PageTab>('requisition');
  const [statusFilter, setStatusFilter] = useState<string>(initialStatus);
  const [reservationStatusFilter, setReservationStatusFilter] = useState<string>('active');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const [requests, setRequests] = useState<InventoryRequestRecord[]>([]);
  const [pendingCounts, setPendingCounts] = useState<Record<InventoryRequestKind, number>>({
    requisition: 0,
    return: 0,
    sale: 0,
  });
  const [reservations, setReservations] = useState<StockReservationRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedDetail, setSelectedDetail] = useState<InventoryRequestDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState<boolean>(false);
  const [actionLoading, setActionLoading] = useState<'approve' | 'reject' | 'deliver' | 'pdf' | 'edit' | null>(null);

  // Reject Remark dialog (for sales)
  const [rejectSaleTarget, setRejectSaleTarget] = useState<InventoryRequestRecord | null>(null);
  const [rejectRemark, setRejectRemark] = useState<string>('');

  // Create / Edit & Resubmit Sale modal
  const [saleModalOpen, setSaleModalOpen] = useState<boolean>(false);
  const [editingSale, setEditingSale] = useState<InventoryRequestDetail | null>(null);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [companiesCache, setCompaniesCache] = useState<InventoryCompanyItem[]>([]);
 
  // Deposit / Installment payment modal state (live /inventory/sales/:id/payments API)
  const [paymentTarget, setPaymentTarget] = useState<InventoryRequestRecord | null>(null);
  const [paymentSummary, setPaymentSummary] = useState<SalePaymentSummary | null>(null);
  const [loadingPayments, setLoadingPayments] = useState<boolean>(false);

  const loadReqIdRef = useRef(0);
  const detailReqIdRef = useRef(0);
  const selectedDetailIdRef = useRef<string | null>(null);

  useEffect(() => {
    selectedDetailIdRef.current = selectedDetail?.id ?? null;
  }, [selectedDetail]);

  useEffect(() => {
    setStatusFilter(initialStatus);
    if (initialStatus === 'pending') {
      setActiveTab('requisition');
    }
  }, [initialStatus, filterNonce]);

  const loadPendingCounts = useCallback(
    async (prefetched?: { kind: InventoryRequestKind; list: InventoryRequestRecord[] }) => {
      const [reqs, rets, sales] = await Promise.allSettled([
        prefetched?.kind === 'requisition'
          ? Promise.resolve(prefetched.list)
          : api.listInventoryRequests('requisition'),
        prefetched?.kind === 'return'
          ? Promise.resolve(prefetched.list)
          : api.listInventoryRequests('return'),
        prefetched?.kind === 'sale'
          ? Promise.resolve(prefetched.list)
          : api.listInventoryRequests('sale'),
      ]);
      setPendingCounts({
        requisition:
          reqs.status === 'fulfilled'
            ? reqs.value.filter((r) => r.status === 'pending').length
            : 0,
        return:
          rets.status === 'fulfilled'
            ? rets.value.filter((r) => r.status === 'pending').length
            : 0,
        sale:
          sales.status === 'fulfilled'
            ? sales.value.filter((r) => r.status === 'pending').length
            : 0,
      });
    },
    [],
  );

  const loadData = useCallback(async () => {
    const reqId = ++loadReqIdRef.current;
    setLoading(true);
    setError(null);
    if (activeTab === 'reservations') {
      setReservations([]);
    } else {
      setRequests([]);
    }
    try {
      if (activeTab === 'reservations') {
        const list = await api.listStockReservations(reservationStatusFilter);
        if (loadReqIdRef.current !== reqId) return;
        setReservations(list);
        void loadPendingCounts();
      } else {
        const list = await api.listInventoryRequests(activeTab);
        if (loadReqIdRef.current !== reqId) return;
        setRequests(list);
        void loadPendingCounts({ kind: activeTab, list });
      }
    } catch (err) {
      if (loadReqIdRef.current !== reqId) return;
      setError(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Failed to load requests'
            : 'โหลดรายการคำขอไม่สำเร็จ',
      );
    } finally {
      if (loadReqIdRef.current === reqId) {
        setLoading(false);
      }
    }
  }, [activeTab, reservationStatusFilter, isEn, loadPendingCounts]);

  useEffect(() => {
    detailReqIdRef.current += 1;
    setSelectedDetail(null);
    setLoadingDetail(false);
    void loadData();
  }, [loadData]);

  const ensureProductsLoaded = useCallback(async () => {
    if (allProducts.length > 0) return;
    try {
      const res = await api.searchProducts({ status: 'active', limit: 500 });
      setAllProducts(res.items || []);
    } catch (err) {
      console.error('Failed to load products for sale modal', err);
    }
  }, [allProducts.length]);

  const ensureCompaniesLoaded = useCallback(async (): Promise<InventoryCompanyItem[]> => {
    if (companiesCache.length > 0) return companiesCache;
    try {
      const meta = await api.getInventoryMeta();
      setCompaniesCache(meta.companies || []);
      return meta.companies || [];
    } catch {
      return [];
    }
  }, [companiesCache]);

  const closeDetailModal = useCallback(() => {
    if (actionLoading !== null) return;
    detailReqIdRef.current += 1;
    setSelectedDetail(null);
    setLoadingDetail(false);
    setError(null);
  }, [actionLoading]);

  useEffect(() => {
    if (!loadingDetail && !selectedDetail) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !rejectSaleTarget) {
        closeDetailModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [loadingDetail, selectedDetail, rejectSaleTarget, closeDetailModal]);

  const handleViewDetail = async (rec: InventoryRequestRecord) => {
    const reqId = ++detailReqIdRef.current;
    setLoadingDetail(true);
    setError(null);
    try {
      const detail = await api.getInventoryRequestDetail(rec.kind, rec.id);
      if (detailReqIdRef.current !== reqId) return;
      setSelectedDetail(detail);
    } catch (err) {
      if (detailReqIdRef.current !== reqId) return;
      setError(err instanceof Error ? err.message : isEn ? 'Failed to load detail' : 'โหลดรายละเอียดไม่สำเร็จ');
    } finally {
      if (detailReqIdRef.current === reqId) {
        setLoadingDetail(false);
      }
    }
  };

  const handleAction = async (
    kind: InventoryRequestKind,
    id: string,
    action: 'approve' | 'reject',
    remark?: string,
  ) => {
    if (actionLoading) return;
    setActionLoading(action);
    setError(null);
    try {
      if (action === 'approve') {
        await api.approveInventoryRequest(kind, id);
      } else {
        await api.rejectInventoryRequest(kind, id, remark);
      }
      showToast({
        type: action === 'approve' ? 'success' : 'info',
        title:
          action === 'approve'
            ? isEn ? 'Request Approved' : 'อนุมัติคำขอเรียบร้อยแล้ว'
            : isEn ? 'Request Rejected' : 'ปฏิเสธคำขอเรียบร้อยแล้ว',
      });
      await loadData();
      if (selectedDetailIdRef.current === id) {
        const refreshed = await api.getInventoryRequestDetail(kind, id);
        if (selectedDetailIdRef.current === id) {
          setSelectedDetail(refreshed);
        }
      }
      onStatusChanged?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : isEn ? 'Action failed' : 'ดำเนินการไม่สำเร็จ');
    } finally {
      setActionLoading(null);
    }
  };

  const handleConfirmRejectSale = async () => {
    if (!rejectSaleTarget || !rejectRemark.trim() || actionLoading) return;
    const target = rejectSaleTarget;
    const reason = rejectRemark.trim();
    setRejectSaleTarget(null);
    setRejectRemark('');
    await handleAction('sale', target.id, 'reject', reason);
  };

  const handleDeliverSale = async (id: string) => {
    if (actionLoading) return;
    setActionLoading('deliver');
    setError(null);
    try {
      await api.deliverSale(id);
      showToast({
        type: 'success',
        title: isEn ? 'Sale marked as delivered' : 'ยืนยันนำส่งสินค้าเรียบร้อยแล้ว',
      });
      await loadData();
      if (selectedDetailIdRef.current === id) {
        const refreshed = await api.getInventoryRequestDetail('sale', id);
        if (selectedDetailIdRef.current === id) {
          setSelectedDetail(refreshed);
        }
      }
      onStatusChanged?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : isEn ? 'Delivery update failed' : 'บันทึกนำส่งไม่สำเร็จ');
    } finally {
      setActionLoading(null);
    }
  };

  const handleOpenCreateSale = async () => {
    await ensureProductsLoaded();
    setEditingSale(null);
    setSaleModalOpen(true);
  };

  const handleOpenEditResubmitSale = async (rec: InventoryRequestRecord | InventoryRequestDetail) => {
    if (actionLoading) return;
    setActionLoading('edit');
    setError(null);
    try {
      const [detail] = await Promise.all([
        'lines' in rec && Array.isArray(rec.lines)
          ? Promise.resolve(rec)
          : api.getInventoryRequestDetail('sale', rec.id),
        ensureProductsLoaded(),
      ]);
      setSelectedDetail(null);
      setEditingSale(detail);
      setSaleModalOpen(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isEn ? 'Failed to load sale for editing' : 'โหลดข้อมูลใบขายเพื่อแก้ไขไม่สำเร็จ',
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handlePrintSalePdf = async (rec: InventoryRequestRecord | InventoryRequestDetail) => {
    if (actionLoading) return;
    setActionLoading('pdf');
    setError(null);
    try {
      const [detail, companies] = await Promise.all([
        'lines' in rec && Array.isArray(rec.lines)
          ? Promise.resolve(rec)
          : api.getInventoryRequestDetail('sale', rec.id),
        ensureCompaniesLoaded(),
      ]);
      const matchedComp = detail.companyId
        ? companies.find((c) => c.id === detail.companyId) || null
        : null;
      const paidAmt = Number(detail.paidTotal ?? 0);
      openSaleInvoicePdfPreview(detail, matchedComp, paidAmt > 0 ? { depositPaid: paidAmt } : undefined);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isEn ? 'Failed to open invoice PDF preview' : 'เปิดตัวอย่าง PDF ไม่สำเร็จ',
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleOpenPaymentModal = async (rec: InventoryRequestRecord) => {
    setPaymentTarget(rec);
    setPaymentSummary(null);
    setLoadingPayments(true);
    setError(null);
    try {
      const summary = await api.listSalePayments(rec.id);
      setPaymentSummary(summary);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isEn ? 'Failed to load payment history' : 'โหลดประวัติการรับชำระไม่สำเร็จ',
      );
      setPaymentTarget(null);
    } finally {
      setLoadingPayments(false);
    }
  };

  const renderStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
      case 'consumed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3" />
            <span>
              {status === 'consumed'
                ? isEn ? 'Consumed' : 'ตัดสต็อกแล้ว'
                : isEn ? 'Approved' : 'อนุมัติแล้ว'}
            </span>
          </span>
        );
      case 'pending':
      case 'active':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="w-3 h-3" />
            <span>
              {status === 'active'
                ? isEn ? 'Reserved (Active)' : 'กำลังจองสต็อก'
                : isEn ? 'Pending Approval' : 'รออนุมัติ'}
            </span>
          </span>
        );
      case 'rejected':
      case 'released':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
            <XCircle className="w-3 h-3" />
            <span>
              {status === 'released'
                ? isEn ? 'Released' : 'คืนยอดจองแล้ว'
                : isEn ? 'Rejected' : 'ปฏิเสธ'}
            </span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
            <Clock className="w-3 h-3" />
            <span>{status === 'expired' ? (isEn ? 'Expired' : 'หมดอายุ') : status}</span>
          </span>
        );
    }
  };

  const REQUEST_EXPIRY_MS = 24 * 60 * 60 * 1000;
  const isRequestExpired = (rec: { status: string; expiresAt?: string | null; createdAt?: string }): boolean => {
    if (rec.status === 'expired') return true;
    if (rec.status !== 'pending') return false;
    if (rec.expiresAt) {
      const expMs = Date.parse(rec.expiresAt);
      if (!Number.isNaN(expMs)) return Date.now() >= expMs;
    }
    if (rec.createdAt) {
      const createdMs = Date.parse(rec.createdAt);
      if (!Number.isNaN(createdMs)) return Date.now() - createdMs >= REQUEST_EXPIRY_MS;
    }
    return false;
  };

  const qLower = searchTerm.trim().toLowerCase();
  const filteredRequests = requests.filter((r) => {
    const effectiveStatus = isRequestExpired(r) ? 'expired' : r.status;
    if (statusFilter !== 'all' && effectiveStatus !== statusFilter) return false;
    if (!qLower) return true;
    return (
      r.docNo.toLowerCase().includes(qLower) ||
      (r.invoiceNo && r.invoiceNo.toLowerCase().includes(qLower)) ||
      r.actorName.toLowerCase().includes(qLower) ||
      (r.customerName && r.customerName.toLowerCase().includes(qLower)) ||
      (r.vesselName && r.vesselName.toLowerCase().includes(qLower)) ||
      (r.companyName && r.companyName.toLowerCase().includes(qLower))
    );
  });

  const filteredReservations = reservations.filter((r) => {
    if (!qLower) return true;
    return (
      r.partName.toLowerCase().includes(qLower) ||
      r.partNo.toLowerCase().includes(qLower) ||
      r.lotNo.toLowerCase().includes(qLower)
    );
  });

  const tabs: Array<{ id: PageTab; label: string; icon: React.ReactNode; badge?: number }> = [
    {
      id: 'requisition',
      label: isEn ? 'Requisitions (Issue)' : 'คำขอเบิกอะไหล่',
      icon: <PackageMinus className="w-4 h-4 text-rose-600" />,
      badge: pendingCounts.requisition,
    },
    {
      id: 'return',
      label: isEn ? 'Returns' : 'คำขอคืนพัสดุ',
      icon: <RotateCcw className="w-4 h-4 text-violet-600" />,
      badge: pendingCounts.return,
    },
    {
      id: 'sale',
      label: isEn ? 'Sales / Invoices' : 'คำขอขาย / ใบแจ้งหนี้',
      icon: <ShoppingBag className="w-4 h-4 text-sky-600" />,
      badge: pendingCounts.sale,
    },
    {
      id: 'reservations',
      label: isEn ? 'Stock Reservations' : 'รายการจองสต็อก',
      icon: <Lock className="w-4 h-4 text-amber-600" />,
    },
  ];

  const formatDateDisplay = (raw?: string | null): string => {
    if (!raw) return '-';
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw.trim());
    if (m) return `${m[3]}/${m[2]}/${m[1]}`;
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return raw;
    return d.toLocaleDateString(locale);
  };

  return (
    <div className="space-y-6 pb-8 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight font-display flex items-center gap-2.5">
            <FileCheck2 className="w-6 h-6 text-sky-600 shrink-0" />
            <span>{isEn ? 'Stock Requests & Reservations' : 'ศูนย์อนุมัติคำขอเบิก–คืน–ขาย & รายการจองสต็อก'}</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {isEn
              ? 'Review, approve, or reject stock requests (including requests from Ship Repair dispatch) and monitor active reservations'
              : 'ตรวจสอบ อนุมัติ หรือปฏิเสธคำขอเบิกอะไหล่ (รวมคำขอจากระบบซ่อมเรือ) พร้อมติดตามรายการจองสต็อกแบบเรียลไทม์'}
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          {activeTab === 'sale' && canCreateSale && (
            <button
              type="button"
              onClick={() => void handleOpenCreateSale()}
              className="px-3.5 py-2 rounded-lg bg-[#0B192C] hover:bg-[#162D4C] text-white text-xs sm:text-sm font-semibold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{isEn ? 'New Sale / Invoice' : 'สร้างใบขาย / ใบแจ้งหนี้'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => void loadData()}
            disabled={loading}
            className="px-3.5 py-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-200/90 text-slate-600 text-xs sm:text-sm font-medium shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>{isEn ? 'Refresh' : 'รีเฟรช'}</span>
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs sm:text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
          <span className="flex-1">{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="text-rose-400 hover:text-rose-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Card */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        {/* Tabs */}
        <div className="px-4 pt-3 bg-slate-50/80 border-b border-slate-200/80 rounded-t-xl flex flex-wrap items-center gap-1.5">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2.5 text-xs font-semibold rounded-t-xl border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
                  active
                    ? 'border-sky-600 text-slate-900 bg-white'
                    : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100/60'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {typeof tab.badge === 'number' && tab.badge > 0 && (
                  <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-amber-100 text-amber-800 border border-amber-200 font-mono">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Filter Bar */}
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row gap-2.5 sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={
                activeTab === 'reservations'
                  ? isEn ? 'Search part name, code, or lot...' : 'ค้นหาชื่อสินค้า, รหัส, หรือเลข Lot...'
                  : activeTab === 'sale'
                    ? isEn ? 'Search invoice no (IJ...), customer, vessel...' : 'ค้นหาเลขใบแจ้งหนี้ (IJ...), ลูกค้า, ชื่อเรือ...'
                    : isEn ? 'Search doc no, requester, customer...' : 'ค้นหาเลขเอกสาร, ผู้ขอเบิก, ลูกค้า...'
              }
              className="w-full h-9 pl-9 pr-8 text-xs sm:text-sm bg-white border border-slate-200/90 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex-1 min-w-[220px]">
            <FilterToolbar
              filters={
                activeTab === 'reservations'
                  ? reservationStatusFilter !== 'all'
                    ? [
                        {
                          id: 'status',
                          label: isEn ? 'Status' : 'สถานะ',
                          value:
                            reservationStatusFilter === 'active'
                              ? isEn ? 'Active' : 'กำลังจองสต็อก'
                              : reservationStatusFilter === 'consumed'
                                ? isEn ? 'Consumed' : 'ตัดสต็อกแล้ว'
                                : isEn ? 'Released' : 'คืนยอดจองแล้ว',
                          optionValue: reservationStatusFilter,
                        },
                      ]
                    : []
                  : statusFilter !== 'all'
                    ? [
                        {
                          id: 'status',
                          label: isEn ? 'Status' : 'สถานะ',
                          value:
                            statusFilter === 'pending'
                              ? isEn ? 'Pending' : 'รออนุมัติ'
                              : statusFilter === 'approved'
                                ? isEn ? 'Approved' : 'อนุมัติแล้ว'
                                : statusFilter === 'rejected'
                                  ? isEn ? 'Rejected' : 'ปฏิเสธ'
                                  : isEn ? 'Expired' : 'หมดอายุ',
                          optionValue: statusFilter,
                        },
                      ]
                    : []
              }
              onRemove={() => {
                if (activeTab === 'reservations') setReservationStatusFilter('all');
                else setStatusFilter('all');
              }}
              onClearAll={() => {
                if (activeTab === 'reservations') setReservationStatusFilter('all');
                else setStatusFilter('all');
              }}
              label={isEn ? 'Status filter' : 'ตัวกรองสถานะ'}
              emptyLabel={isEn ? 'All statuses' : 'แสดงทุกสถานะ'}
              clearLabel={isEn ? 'Clear' : 'ล้าง'}
              addFilter={{
                fields:
                  activeTab === 'reservations'
                    ? [
                        {
                          id: 'status',
                          label: isEn ? 'Reservation Status' : 'สถานะการจอง',
                          icon: <Lock size={14} />,
                          options: [
                            {
                              value: 'active',
                              label: isEn ? 'Active' : 'กำลังจองสต็อก',
                              icon: <span className="w-2 h-2 rounded-full bg-amber-500" />,
                            },
                            {
                              value: 'consumed',
                              label: isEn ? 'Consumed' : 'ตัดสต็อกแล้ว',
                              icon: <span className="w-2 h-2 rounded-full bg-emerald-500" />,
                            },
                            {
                              value: 'released',
                              label: isEn ? 'Released' : 'คืนยอดจองแล้ว',
                              icon: <span className="w-2 h-2 rounded-full bg-slate-400" />,
                            },
                          ],
                        },
                      ]
                    : [
                        {
                          id: 'status',
                          label: isEn ? 'Approval Status' : 'สถานะคำขอ',
                          icon: <Clock size={14} />,
                          options: [
                            {
                              value: 'pending',
                              label: isEn ? 'Pending' : 'รออนุมัติ',
                              icon: <span className="w-2 h-2 rounded-full bg-amber-500" />,
                            },
                            {
                              value: 'approved',
                              label: isEn ? 'Approved' : 'อนุมัติแล้ว',
                              icon: <span className="w-2 h-2 rounded-full bg-emerald-500" />,
                            },
                            {
                              value: 'rejected',
                              label: isEn ? 'Rejected' : 'ปฏิเสธ',
                              icon: <span className="w-2 h-2 rounded-full bg-rose-500" />,
                            },
                            {
                              value: 'expired',
                              label: isEn ? 'Expired' : 'หมดอายุ',
                              icon: <span className="w-2 h-2 rounded-full bg-slate-400" />,
                            },
                          ],
                        },
                      ],
                onAdd: (chip: FilterChip) => {
                  const nextVal = chip.optionValue ?? 'all';
                  if (activeTab === 'reservations') setReservationStatusFilter(nextVal);
                  else setStatusFilter(nextVal);
                },
                label: isEn ? 'Filter status' : 'กรองสถานะ',
                backLabel: isEn ? 'Back' : 'ย้อนกลับ',
                align: 'end',
              }}
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          {activeTab === 'reservations' ? (
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50/90 border-b border-slate-200/80 uppercase font-semibold text-slate-500">
                <tr>
                  <th className="px-5 py-3">{isEn ? 'Item' : 'รายการสินค้า'}</th>
                  <th className="px-4 py-3">{isEn ? 'Lot' : 'เลข Lot'}</th>
                  <th className="px-4 py-3 text-center">{isEn ? 'Source' : 'แหล่งที่มา'}</th>
                  <th className="px-4 py-3 text-right">{isEn ? 'Reserved Qty' : 'จำนวนที่จอง'}</th>
                  <th className="px-4 py-3 text-center">{isEn ? 'Status' : 'สถานะ'}</th>
                  <th className="px-4 py-3">{isEn ? 'Created At' : 'วันที่จอง'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-slate-400">
                      <RefreshCw className="w-4 h-4 animate-spin inline mr-2" />
                      {isEn ? 'Loading reservations...' : 'กำลังโหลดรายการจอง...'}
                    </td>
                  </tr>
                ) : filteredReservations.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-12 text-center text-slate-400">
                      {isEn ? 'No stock reservations found' : 'ไม่พบรายการจองสต็อก'}
                    </td>
                  </tr>
                ) : (
                  filteredReservations.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3">
                        <div className="font-semibold text-slate-800">{r.partName}</div>
                        <div className="text-[11px] font-mono text-slate-400">{r.partNo}</div>
                      </td>
                      <td className="px-4 py-3 font-mono font-semibold text-slate-700">{r.lotNo}</td>
                      <td className="px-4 py-3 text-center">
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold text-[11px]">
                          {r.sourceType === 'sale'
                            ? isEn ? 'Sale' : 'ใบขาย'
                            : r.sourceType === 'adjustment'
                              ? isEn ? 'Adjustment' : 'ปรับยอดสต็อก'
                              : isEn ? 'Requisition' : 'ใบขอเบิก'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-bold text-amber-700 tabular-nums">
                        {r.quantity}
                      </td>
                      <td className="px-4 py-3 text-center">{renderStatusBadge(r.status)}</td>
                      <td className="px-4 py-3 font-mono text-slate-500 tabular-nums whitespace-nowrap">
                        {new Date(r.createdAt).toLocaleString(locale, { dateStyle: 'short', timeStyle: 'short' })}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50/90 border-b border-slate-200/80 uppercase font-semibold text-slate-500">
                <tr>
                  <th className="px-5 py-3">
                    {activeTab === 'sale'
                      ? isEn ? 'Invoice / Doc No.' : 'เลขใบแจ้งหนี้ / เอกสาร'
                      : isEn ? 'Doc No.' : 'เลขเอกสาร'}
                  </th>
                  <th className="px-4 py-3">
                    {activeTab === 'sale'
                      ? isEn ? 'Customer / Vessel' : 'ลูกค้า / ชื่อเรือ'
                      : isEn ? 'Requester' : 'ผู้ทำรายการ'}
                  </th>
                  {activeTab === 'sale' && (
                    <th className="px-4 py-3 text-right">{isEn ? 'Grand Total' : 'ยอดสุทธิ'}</th>
                  )}
                  <th className="px-4 py-3">{isEn ? 'Created At' : 'วันที่สร้าง'}</th>
                  <th className="px-4 py-3 text-center">{isEn ? 'Status' : 'สถานะ'}</th>
                  <th className="px-4 py-3">{isEn ? 'Reviewed By' : 'ผู้อนุมัติ / ตรวจสอบ'}</th>
                  <th className="px-5 py-3 text-right">{isEn ? 'Actions' : 'จัดการ'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={activeTab === 'sale' ? 7 : 6} className="px-5 py-10 text-center text-slate-400">
                      <RefreshCw className="w-4 h-4 animate-spin inline mr-2" />
                      {isEn ? 'Loading requests...' : 'กำลังโหลดรายการคำขอ...'}
                    </td>
                  </tr>
                ) : filteredRequests.length === 0 ? (
                  <tr>
                    <td colSpan={activeTab === 'sale' ? 7 : 6} className="px-5 py-12 text-center text-slate-400">
                      {isEn ? 'No requests found' : 'ไม่พบรายการคำขอในสถานะนี้'}
                    </td>
                  </tr>
                ) : (
                  filteredRequests.map((rec) => {
                    const isSelected = selectedDetail?.id === rec.id;
                    const expired = isRequestExpired(rec);
                    return (
                      <tr
                        key={rec.id}
                        className={`hover:bg-slate-50/80 transition-colors ${
                          isSelected ? 'bg-sky-50/60 border-l-2 border-l-sky-600' : ''
                        }`}
                      >
                        <td className="px-5 py-3 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            {rec.kind === 'sale' && rec.companyCode && (
                              <span className="px-1.5 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-200/80 font-mono font-bold text-[10px]">
                                {rec.companyCode}
                              </span>
                            )}
                            <span className="font-mono font-bold text-slate-800">{rec.docNo}</span>
                          </div>
                          {rec.kind === 'sale' && rec.companyName && (
                            <div className="text-[11px] text-slate-400 truncate max-w-[200px]">
                              {rec.companyName}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-slate-800">
                            {activeTab === 'sale' && rec.customerName ? rec.customerName : rec.actorName}
                          </div>
                          {rec.vesselName && (
                            <div className="text-[11px] text-slate-400">{rec.vesselName}</div>
                          )}
                        </td>
                        {activeTab === 'sale' && (
                          <td className="px-4 py-3 text-right font-mono font-bold text-slate-900 tabular-nums whitespace-nowrap">
                            {rec.totals
                              ? `฿${Number(rec.totals.grandTotal).toLocaleString('en-US', { minimumFractionDigits: 2 })}`
                              : '-'}
                          </td>
                        )}
                        <td className="px-4 py-3 font-mono text-slate-500 tabular-nums whitespace-nowrap">
                          <div>
                            {new Date(rec.createdAt).toLocaleString(locale, { dateStyle: 'short', timeStyle: 'short' })}
                          </div>
                          {activeTab === 'requisition' && rec.expectedReturnDate && (
                            <div className="text-[11px] text-sky-600 font-sans mt-0.5">
                              {isEn ? 'Due:' : 'กำหนดคืน:'}{' '}
                              <span className="font-mono">{formatDateDisplay(rec.expectedReturnDate)}</span>
                            </div>
                          )}
                          {activeTab === 'sale' && rec.creditDays && rec.creditDays > 0 ? (
                            <div className="text-[11px] text-sky-600 font-sans mt-0.5">
                              {isEn ? `Credit ${rec.creditDays}d` : `เครดิต ${rec.creditDays} วัน`}
                            </div>
                          ) : null}
                        </td>
                        <td className="px-4 py-3 text-center whitespace-nowrap">
                          <div className="inline-flex flex-col items-center gap-1">
                            {renderStatusBadge(expired ? 'expired' : rec.status)}
                            {rec.kind === 'sale' && rec.deliveredAt && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-sky-50 text-sky-700 border border-sky-200">
                                <Truck className="w-2.5 h-2.5" />
                                <span>{isEn ? 'Delivered' : 'นำส่งแล้ว'}</span>
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                          {rec.reviewedByName || '-'}
                        </td>
                        <td className="px-5 py-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => void handleViewDetail(rec)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold text-[11px] cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>{isEn ? 'View' : 'ดูรายการ'}</span>
                            </button>

                            {rec.kind === 'sale' && (
                              <button
                                type="button"
                                disabled={actionLoading !== null}
                                onClick={() => void handlePrintSalePdf(rec)}
                                title={isEn ? 'Preview / Print PDF' : 'ดูตัวอย่าง / พิมพ์ PDF'}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-sky-50 border border-slate-200 hover:border-sky-200 text-slate-700 hover:text-sky-700 font-semibold text-[11px] cursor-pointer disabled:opacity-50"
                              >
                                <Printer className="w-3.5 h-3.5" />
                                <span>PDF</span>
                              </button>
                            )}

                            {canApproveRequests && rec.status === 'pending' && !expired && (
                              <>
                                <button
                                  type="button"
                                  disabled={actionLoading !== null}
                                  onClick={() => void handleAction(rec.kind, rec.id, 'approve')}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-[11px] cursor-pointer disabled:opacity-50"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>{isEn ? 'Approve' : 'อนุมัติ'}</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={actionLoading !== null}
                                  onClick={() => {
                                    if (rec.kind === 'sale') {
                                      setRejectSaleTarget(rec);
                                      setRejectRemark('');
                                    } else {
                                      void handleAction(rec.kind, rec.id, 'reject');
                                    }
                                  }}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-semibold text-[11px] cursor-pointer disabled:opacity-50"
                                >
                                  <XCircle className="w-3.5 h-3.5" />
                                  <span>{isEn ? 'Reject' : 'ปฏิเสธ'}</span>
                                </button>
                              </>
                            )}

                            {rec.kind === 'sale' && rec.status === 'rejected' && canCreateSale && (
                              <button
                                type="button"
                                disabled={actionLoading !== null}
                                onClick={() => void handleOpenEditResubmitSale(rec)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 font-semibold text-[11px] cursor-pointer disabled:opacity-50"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                <span>{isEn ? 'Edit & Resubmit' : 'แก้ไขส่งใหม่'}</span>
                              </button>
                            )}

                            {rec.kind === 'sale' && rec.status === 'approved' && (() => {
                              const payCount = Number(rec.paymentCount ?? 0);
                              const isPaidFull =
                                rec.paymentStatus === 'paid' ||
                                (rec.balanceDue !== undefined &&
                                  rec.balanceDue !== null &&
                                  Number(rec.balanceDue) <= 0.005 &&
                                  Number(rec.totals?.netTotal ?? rec.totals?.grandTotal ?? 0) > 0);
                              return (
                                <button
                                  type="button"
                                  disabled={actionLoading !== null}
                                  onClick={() => void handleOpenPaymentModal(rec)}
                                  title={
                                    isPaidFull
                                      ? isEn ? 'Paid in full — click to view receipts' : 'ชำระครบแล้ว — คลิกเพื่อดูประวัติและพิมพ์ใบเสร็จมัดจำ'
                                      : isEn ? 'Record / View Deposit Payments' : 'บันทึกรับชำระเงิน / มัดจำ (Deposit)'
                                  }
                                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border font-semibold text-[11px] cursor-pointer disabled:opacity-50 ${
                                    isPaidFull
                                      ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200'
                                      : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200'
                                  }`}
                                >
                                  {isPaidFull ? (
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                  ) : (
                                    <Coins className="w-3.5 h-3.5" />
                                  )}
                                  <span>
                                    {isPaidFull
                                      ? isEn
                                        ? `Paid${payCount > 0 ? ` (${payCount})` : ''}`
                                        : `ชำระครบแล้ว${payCount > 0 ? ` (${payCount} รอบ)` : ''}`
                                      : `${isEn ? 'Deposit' : 'รับชำระ'}${payCount > 0 ? ` (${payCount}/5)` : ''}`}
                                  </span>
                                </button>
                              );
                            })()}

                            {rec.kind === 'sale' && rec.status === 'approved' && !rec.deliveredAt && canDeliverSale && (
                              <button
                                type="button"
                                disabled={actionLoading !== null}
                                onClick={() => void handleDeliverSale(rec.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-semibold text-[11px] cursor-pointer disabled:opacity-50"
                              >
                                <Truck className="w-3.5 h-3.5" />
                                <span>{isEn ? 'Mark Delivered' : 'ยืนยันนำส่ง'}</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Selected Request Detail Modal */}
      {(loadingDetail || selectedDetail) &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            onClick={(e) => {
              if (e.target === e.currentTarget) closeDetailModal();
            }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px] animate-fadeIn"
          >
            <div className="bg-white rounded-2xl shadow-2xl border border-slate-200/90 ring-1 ring-slate-900/5 w-full max-w-3xl overflow-hidden flex flex-col max-h-[88vh] animate-scale-up">
              <div className="h-0.5 w-full bg-[#0B192C] shrink-0" />

              {/* Modal Header */}
              <div className="px-5 py-4 bg-slate-50/90 border-b border-slate-200/80 flex items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2.5 min-w-0 flex-wrap">
                  <span className="font-mono font-bold text-sm sm:text-base text-slate-900 truncate">
                    {selectedDetail?.docNo || (isEn ? 'Loading...' : 'กำลังโหลด...')}
                  </span>
                  {selectedDetail &&
                    renderStatusBadge(isRequestExpired(selectedDetail) ? 'expired' : selectedDetail.status)}
                  {selectedDetail?.kind === 'sale' && selectedDetail.deliveredAt && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-sky-50 text-sky-700 border border-sky-200">
                      <Truck className="w-3 h-3" />
                      <span>
                        {isEn ? 'Delivered' : 'นำส่งแล้ว'}{' '}
                        {new Date(selectedDetail.deliveredAt).toLocaleString(locale, {
                          dateStyle: 'short',
                          timeStyle: 'short',
                        })}
                      </span>
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={closeDetailModal}
                  disabled={actionLoading !== null}
                  aria-label="Close detail"
                  className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Modal Body */}
              {loadingDetail ? (
                <div className="p-12 text-center text-xs text-slate-400">
                  <RefreshCw className="w-5 h-5 animate-spin inline mr-2 text-sky-600" />
                  {isEn ? 'Loading document details...' : 'กำลังโหลดรายละเอียดเอกสาร...'}
                </div>
              ) : selectedDetail ? (
                <>
                  <div className="p-5 space-y-4 overflow-y-auto flex-1">
                    {error && (
                      <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-start gap-2 animate-fadeIn">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                        <span className="flex-1">{error}</span>
                        <button
                          type="button"
                          onClick={() => setError(null)}
                          className="text-rose-400 hover:text-rose-700 cursor-pointer"
                          aria-label="Dismiss error"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    {/* Rejection History Banner (Sales) */}
                    {selectedDetail.kind === 'sale' &&
                      selectedDetail.rejections &&
                      selectedDetail.rejections.length > 0 && (
                        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-1.5">
                          <div className="font-bold flex items-center justify-between gap-2">
                            <span>
                              {isEn ? 'Rejection Reason / History:' : 'เหตุผลที่ถูกปฏิเสธ / ประวัติการส่งกลับ:'}
                            </span>
                            <span className="text-[10px] font-mono text-amber-700 bg-amber-100/80 px-2 py-0.5 rounded-full">
                              {selectedDetail.rejections.length} {isEn ? 'round(s)' : 'ครั้ง'}
                            </span>
                          </div>
                          <ul className="space-y-1">
                            {selectedDetail.rejections.map((rj, idx) => (
                              <li key={rj.id || idx} className="flex items-start justify-between gap-2 text-amber-800">
                                <span>• {rj.remark}</span>
                                {rj.rejectedAt && (
                                  <span className="font-mono text-[10px] text-amber-700/80 whitespace-nowrap">
                                    {new Date(rj.rejectedAt).toLocaleString(locale, {
                                      dateStyle: 'short',
                                      timeStyle: 'short',
                                    })}
                                  </span>
                                )}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                    <div
                      className={`grid grid-cols-1 ${
                        selectedDetail.kind === 'requisition' ? 'sm:grid-cols-2 md:grid-cols-4' : 'sm:grid-cols-3'
                      } gap-3 text-xs bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/70`}
                    >
                      {selectedDetail.kind === 'sale' && selectedDetail.companyName && (
                        <div className="sm:col-span-2">
                          <span className="text-slate-500">{isEn ? 'Issuing Company:' : 'บริษัทผู้ออกใบแจ้งหนี้:'}</span>
                          <div className="font-semibold text-slate-800 mt-0.5">{selectedDetail.companyName}</div>
                        </div>
                      )}
                      <div>
                        <span className="text-slate-500">{isEn ? 'Requester / Issuer:' : 'ผู้ทำรายการ / ผู้ออกใบ:'}</span>
                        <div className="font-semibold text-slate-800 mt-0.5">{selectedDetail.actorName}</div>
                      </div>
                      <div>
                        <span className="text-slate-500">{isEn ? 'Created At:' : 'วันที่สร้าง:'}</span>
                        <div className="font-mono font-semibold text-slate-800 mt-0.5">
                          {new Date(selectedDetail.createdAt).toLocaleString(locale)}
                        </div>
                      </div>
                      <div>
                        <span className="text-slate-500">{isEn ? 'Expires At:' : 'หมดอายุคำขอ:'}</span>
                        <div className="font-mono font-semibold text-slate-800 mt-0.5">
                          {selectedDetail.expiresAt ? new Date(selectedDetail.expiresAt).toLocaleString(locale) : '-'}
                        </div>
                      </div>

                      {selectedDetail.kind === 'requisition' && (
                        <div>
                          <span className="text-slate-500">{isEn ? 'Expected Return:' : 'กำหนดคืน:'}</span>
                          <div className="font-mono font-semibold text-slate-800 mt-0.5">
                            {formatDateDisplay(selectedDetail.expectedReturnDate)}
                          </div>
                        </div>
                      )}
                      {selectedDetail.kind === 'requisition' && selectedDetail.borrowerName && (
                        <div>
                          <span className="text-slate-500">{isEn ? 'Borrower:' : 'ผู้ขอเบิก / ช่าง:'}</span>
                          <div className="font-semibold text-slate-800 mt-0.5">{selectedDetail.borrowerName}</div>
                        </div>
                      )}
                      {selectedDetail.kind === 'return' && selectedDetail.returnerName && (
                        <div>
                          <span className="text-slate-500">{isEn ? 'Returner:' : 'ผู้ส่งคืน:'}</span>
                          <div className="font-semibold text-slate-800 mt-0.5">{selectedDetail.returnerName}</div>
                        </div>
                      )}
                      {selectedDetail.kind === 'return' && selectedDetail.actualReturnDate && (
                        <div>
                          <span className="text-slate-500">{isEn ? 'Actual Return:' : 'วันที่คืนจริง:'}</span>
                          <div className="font-mono font-semibold text-slate-800 mt-0.5">
                            {formatDateDisplay(selectedDetail.actualReturnDate)}
                          </div>
                        </div>
                      )}

                      {selectedDetail.kind === 'sale' && selectedDetail.customerName && (
                        <div>
                          <span className="text-slate-500">{isEn ? 'Customer:' : 'ลูกค้า:'}</span>
                          <div className="font-semibold text-slate-800 mt-0.5">{selectedDetail.customerName}</div>
                        </div>
                      )}
                      {selectedDetail.kind === 'sale' && selectedDetail.vesselName && (
                        <div>
                          <span className="text-slate-500">{isEn ? 'Vessel:' : 'ชื่อเรือ:'}</span>
                          <div className="font-semibold text-slate-800 mt-0.5">{selectedDetail.vesselName}</div>
                        </div>
                      )}
                      {selectedDetail.kind === 'sale' && selectedDetail.customerPhone && (
                        <div>
                          <span className="text-slate-500">{isEn ? 'Phone:' : 'เบอร์โทร:'}</span>
                          <div className="font-mono font-semibold text-slate-800 mt-0.5">{selectedDetail.customerPhone}</div>
                        </div>
                      )}
                      {selectedDetail.kind === 'sale' && selectedDetail.paymentMethod && (
                        <div>
                          <span className="text-slate-500">{isEn ? 'Payment Method:' : 'วิธีชำระเงิน:'}</span>
                          <div className="font-semibold text-slate-800 mt-0.5">
                            {selectedDetail.paymentMethod === 'cash'
                              ? isEn ? 'Cash' : 'เงินสด'
                              : selectedDetail.paymentMethod === 'transfer'
                                ? isEn ? 'Bank Transfer' : 'โอนเงิน'
                                : isEn ? 'Credit Card (+3%)' : 'บัตรเครดิต (+3%)'}
                          </div>
                        </div>
                      )}
                      {selectedDetail.kind === 'sale' && (
                        <div>
                          <span className="text-slate-500">{isEn ? 'Payment Term:' : 'เงื่อนไขชำระ:'}</span>
                          <div className="font-semibold text-slate-800 mt-0.5">
                            {selectedDetail.creditDays && selectedDetail.creditDays > 0
                              ? `${isEn ? 'Credit' : 'เครดิต'} ${selectedDetail.creditDays} ${isEn ? 'days' : 'วัน'} (${formatDateDisplay(selectedDetail.dueDate || selectedDetail.dueAt)})`
                              : isEn ? 'Immediate Payment' : 'ชำระทันที'}
                          </div>
                        </div>
                      )}
                      {selectedDetail.kind === 'sale' && selectedDetail.customerTaxId && (
                        <div>
                          <span className="text-slate-500">{isEn ? 'Tax ID:' : 'เลขผู้เสียภาษี:'}</span>
                          <div className="font-mono font-semibold text-slate-800 mt-0.5">{selectedDetail.customerTaxId}</div>
                        </div>
                      )}
                      {selectedDetail.kind === 'sale' && selectedDetail.customerAddress && (
                        <div className="sm:col-span-2">
                          <span className="text-slate-500">{isEn ? 'Address:' : 'ที่อยู่:'}</span>
                          <div className="font-semibold text-slate-800 mt-0.5">{selectedDetail.customerAddress}</div>
                        </div>
                      )}
                      {selectedDetail.note && (
                        <div className="sm:col-span-full pt-2 border-t border-slate-200/70">
                          <span className="text-slate-500">{isEn ? 'Note / Reason:' : 'หมายเหตุ / เหตุผล:'}</span>
                          <div className="font-medium text-slate-800 mt-0.5 whitespace-pre-line">{selectedDetail.note}</div>
                        </div>
                      )}
                    </div>

                    {selectedDetail.evidenceImagePath && (
                      <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                        <AuthImage
                          storageKey={selectedDetail.evidenceImagePath}
                          alt={isEn ? 'Evidence Image' : 'รูปหลักฐานที่แนบมา'}
                          className="w-16 h-16 rounded-lg object-cover border border-slate-200 shrink-0"
                          previewable
                        />
                        <div className="text-xs text-slate-600 min-w-0">
                          <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                            <span>{isEn ? 'Attached Evidence Image' : 'รูปหลักฐานที่แนบมา'}</span>
                            <span className="text-[10px] font-medium text-sky-600 bg-sky-50 border border-sky-200/80 px-1.5 py-0.5 rounded-md">
                              {isEn ? 'Click image to zoom' : 'คลิกที่รูปเพื่อขยาย'}
                            </span>
                          </div>
                          <div className="font-mono text-[11px] text-slate-400 truncate mt-0.5">
                            {selectedDetail.evidenceImagePath}
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="border border-slate-200/80 rounded-xl overflow-hidden">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-500 font-semibold">
                          <tr>
                            <th className="px-4 py-2.5">#</th>
                            <th className="px-4 py-2.5">{isEn ? 'Item' : 'รายการสินค้า'}</th>
                            <th className="px-4 py-2.5 text-right">{isEn ? 'Quantity' : 'จำนวน'}</th>
                            <th className="px-4 py-2.5 text-right">{isEn ? 'Unit Price' : 'ราคา/หน่วย'}</th>
                            {selectedDetail.kind === 'sale' && (
                              <>
                                <th className="px-4 py-2.5 text-right">{isEn ? 'Disc %' : 'ส่วนลด'}</th>
                                <th className="px-4 py-2.5 text-right">{isEn ? 'Net' : 'รวมสุทธิ'}</th>
                              </>
                            )}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {selectedDetail.lines.map((line, i) => {
                            const unitP = Number(line.soldPrice ?? line.unitPriceSnapshot ?? 0);
                            const discP = Number(line.discountPercent ?? 0);
                            const netP =
                              line.lineNet !== undefined && line.lineNet !== null
                                ? Number(line.lineNet)
                                : Number(line.quantity) * unitP * (1 - discP / 100);
                            return (
                              <tr key={line.id}>
                                <td className="px-4 py-2.5 font-mono text-slate-400">{i + 1}</td>
                                <td className="px-4 py-2.5">
                                  <div className="font-semibold text-slate-800 flex items-center gap-1.5 flex-wrap">
                                    <span>{line.partName}</span>
                                    {selectedDetail.kind === 'return' && line.condition && (
                                      <span
                                        className={`px-1.5 py-0.5 rounded text-[10px] font-semibold border ${
                                          line.condition === 'good'
                                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                            : line.condition === 'damaged'
                                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                                              : 'bg-rose-50 text-rose-700 border-rose-200'
                                        }`}
                                      >
                                        {line.condition === 'good'
                                          ? isEn ? 'Good' : 'สภาพดี'
                                          : line.condition === 'damaged'
                                            ? isEn ? 'Damaged' : 'ชำรุด'
                                            : isEn ? 'Lost' : 'สูญหาย'}
                                      </span>
                                    )}
                                  </div>
                                  <div className="font-mono text-[11px] text-slate-400">{line.partNo}</div>
                                  {line.remark && (
                                    line.remark.includes('[AUTO-WITHHELD]') ? (
                                      <div className="mt-1.5 p-2 rounded-lg bg-amber-50 border border-amber-200/90 text-[11px] text-amber-900 leading-snug">
                                        <span className="inline-block font-bold text-amber-800 mr-1">
                                          {isEn ? '⚠ Stock Credit Withheld:' : '⚠ งดคืนยอดเข้าสต็อกอัตโนมัติ:'}
                                        </span>
                                        <span className="break-words">{line.remark}</span>
                                      </div>
                                    ) : (
                                      <div className="mt-1 text-[11px] text-slate-600 bg-slate-50 border border-slate-200/70 rounded-md px-2 py-1">
                                        <span className="font-semibold text-slate-500 mr-1">
                                          {isEn ? 'Remark:' : 'หมายเหตุ:'}
                                        </span>
                                        <span>{line.remark}</span>
                                      </div>
                                    )
                                  )}
                                </td>
                                <td className="px-4 py-2.5 text-right font-mono font-bold text-slate-900 tabular-nums">
                                  {line.quantity}
                                </td>
                                <td className="px-4 py-2.5 text-right font-mono text-slate-600 tabular-nums">
                                  {line.soldPrice || line.unitPriceSnapshot
                                    ? `฿${unitP.toLocaleString('en-US', { minimumFractionDigits: 2 })}`
                                    : '-'}
                                </td>
                                {selectedDetail.kind === 'sale' && (
                                  <>
                                    <td className="px-4 py-2.5 text-right font-mono text-slate-500 tabular-nums">
                                      {discP > 0 ? `${discP}%` : '-'}
                                    </td>
                                    <td className="px-4 py-2.5 text-right font-mono font-bold text-slate-900 tabular-nums">
                                      ฿{netP.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                    </td>
                                  </>
                                )}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    {/* Sale Totals Breakdown */}
                    {selectedDetail.kind === 'sale' && selectedDetail.totals && (
                      <div className="p-3.5 rounded-xl bg-sky-50/70 border border-sky-200/80 space-y-1.5">
                        <div className="flex items-center justify-between text-xs text-slate-600">
                          <span>{isEn ? 'Subtotal' : 'ยอดรวมสินค้า'}</span>
                          <span className="font-mono tabular-nums">
                            ฿{Number(selectedDetail.totals.linesSubtotal).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                          </span>
                        </div>
                        {Number(selectedDetail.totals.discountAmount) > 0 && (
                          <div className="flex items-center justify-between text-xs text-emerald-700">
                            <span>
                              {selectedDetail.discountPercent && Number(selectedDetail.discountPercent) > 0
                                ? isEn
                                  ? `Discount (${Number(selectedDetail.discountPercent)}%)`
                                  : `หักส่วนลด (${Number(selectedDetail.discountPercent)}%)`
                                : isEn
                                  ? 'Discount'
                                  : 'หักส่วนลด'}
                            </span>
                            <span className="font-mono font-semibold tabular-nums">
                              -฿{Number(selectedDetail.totals.discountAmount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                            </span>
                          </div>
                        )}
                        {Number(selectedDetail.totals.cardFeeAmount) > 0 && (
                          <div className="flex items-center justify-between text-xs text-sky-800">
                            <span>{isEn ? 'Credit Card Fee (+3%)' : 'ค่าธรรมเนียมบัตรเครดิต (+3%)'}</span>
                            <span className="font-mono font-semibold tabular-nums">
                              +฿{Number(selectedDetail.totals.cardFeeAmount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                            </span>
                          </div>
                        )}
                        <div className="pt-1.5 border-t border-sky-200/70 flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-800">
                            {isEn ? 'Grand Total' : 'ยอดรวมสุทธิทั้งสิ้น'}
                          </span>
                          <span className="text-lg font-bold font-mono text-[#0B192C] tabular-nums">
                            ฿{Number(selectedDetail.totals.grandTotal).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                          </span>
                        </div>
                        {selectedDetail.status === 'approved' &&
                          selectedDetail.paidTotal !== undefined &&
                          selectedDetail.paidTotal !== null && (
                            <div className="pt-1.5 border-t border-sky-200/70 space-y-1 text-xs">
                              <div className="flex items-center justify-between text-emerald-700">
                                <span>
                                  {isEn
                                    ? `Paid / Deposit (${selectedDetail.paymentCount ?? 0} round(s))`
                                    : `รับชำระ / มัดจำแล้ว (${selectedDetail.paymentCount ?? 0} รอบ)`}
                                </span>
                                <span className="font-mono font-semibold tabular-nums">
                                  ฿{Number(selectedDetail.paidTotal).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                </span>
                              </div>
                              <div className="flex items-center justify-between text-slate-700 font-semibold">
                                <span>{isEn ? 'Balance Due' : 'ยอดคงเหลือค้างชำระ'}</span>
                                <span className="font-mono tabular-nums">
                                  ฿{Number(selectedDetail.balanceDue ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                </span>
                              </div>
                            </div>
                          )}
                      </div>
                    )}

                    {selectedDetail.status === 'pending' && isRequestExpired(selectedDetail) && (
                      <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-rose-800 text-xs">
                        <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                        <div>
                          <div className="font-semibold">
                            {isEn ? 'This request has expired (over 24 hours)' : 'คำขอนี้หมดอายุแล้ว (เกิน 24 ชั่วโมง)'}
                          </div>
                          <div className="text-rose-700 mt-0.5">
                            {isEn
                              ? 'Expired requests can no longer be approved. Please create a new request if still needed.'
                              : 'ไม่สามารถกดอนุมัติคำขอที่หมดอายุได้ กรุณาสร้างคำขอใหม่หากยังต้องการทำรายการ'}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Modal Footer */}
                  <div className="px-5 py-3.5 bg-slate-50/80 border-t border-slate-200/80 flex flex-wrap items-center justify-end gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={closeDetailModal}
                      disabled={actionLoading !== null}
                      className="px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-50"
                    >
                      {isEn ? 'Close' : 'ปิดหน้าต่าง'}
                    </button>

                    {selectedDetail.kind === 'sale' && (
                      <button
                        type="button"
                        disabled={actionLoading !== null}
                        onClick={() => void handlePrintSalePdf(selectedDetail)}
                        className="px-4 py-2 rounded-xl bg-white hover:bg-sky-50 text-sky-700 border border-sky-200 text-xs sm:text-sm font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <Printer className="w-4 h-4" />
                        <span>{isEn ? 'Print / PDF' : 'พิมพ์ / PDF'}</span>
                      </button>
                    )}

                    {selectedDetail.kind === 'sale' && selectedDetail.status === 'approved' && (
                      <button
                        type="button"
                        disabled={actionLoading !== null}
                        onClick={() => void handleOpenPaymentModal(selectedDetail)}
                        className={`px-4 py-2 rounded-xl border text-xs sm:text-sm font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 ${
                          selectedDetail.paymentStatus === 'paid'
                            ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200'
                        }`}
                      >
                        {selectedDetail.paymentStatus === 'paid' ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : (
                          <Coins className="w-4 h-4" />
                        )}
                        <span>
                          {selectedDetail.paymentStatus === 'paid'
                            ? isEn ? 'Payment History' : 'ประวัติรับชำระ'
                            : isEn ? 'Deposit / Payment' : 'รับชำระ / มัดจำ'}
                        </span>
                      </button>
                    )}

                    {selectedDetail.kind === 'sale' &&
                      selectedDetail.status === 'rejected' &&
                      canCreateSale && (
                        <button
                          type="button"
                          disabled={actionLoading !== null}
                          onClick={() => void handleOpenEditResubmitSale(selectedDetail)}
                          className="px-5 py-2 rounded-xl bg-[#0B192C] hover:bg-[#162D4C] text-white text-xs sm:text-sm font-semibold shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                          <Pencil className="w-4 h-4" />
                          <span>{isEn ? 'Edit & Resubmit' : 'แก้ไขและส่งใหม่'}</span>
                        </button>
                      )}

                    {selectedDetail.kind === 'sale' &&
                      selectedDetail.status === 'approved' &&
                      !selectedDetail.deliveredAt &&
                      canDeliverSale && (
                        <button
                          type="button"
                          disabled={actionLoading !== null}
                          onClick={() => void handleDeliverSale(selectedDetail.id)}
                          className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-semibold shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                          <Truck className="w-4 h-4" />
                          <span>{isEn ? 'Confirm Delivery' : 'ยืนยันนำส่งสินค้า'}</span>
                        </button>
                      )}

                    {canApproveRequests &&
                      selectedDetail.status === 'pending' &&
                      !isRequestExpired(selectedDetail) && (
                        <>
                          <button
                            type="button"
                            disabled={actionLoading !== null}
                            onClick={() => {
                              if (selectedDetail.kind === 'sale') {
                                setRejectSaleTarget(selectedDetail);
                                setRejectRemark('');
                              } else {
                                void handleAction(selectedDetail.kind, selectedDetail.id, 'reject');
                              }
                            }}
                            className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs sm:text-sm font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                          >
                            {actionLoading === 'reject' ? (
                              <RefreshCw className="w-4 h-4 animate-spin" />
                            ) : (
                              <XCircle className="w-4 h-4" />
                            )}
                            <span>{isEn ? 'Reject Request' : 'ปฏิเสธคำขอ'}</span>
                          </button>
                          <button
                            type="button"
                            disabled={actionLoading !== null}
                            onClick={() => void handleAction(selectedDetail.kind, selectedDetail.id, 'approve')}
                            className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                          >
                            {actionLoading === 'approve' ? (
                              <RefreshCw className="w-4 h-4 animate-spin" />
                            ) : (
                              <CheckCircle2 className="w-4 h-4" />
                            )}
                            <span>{isEn ? 'Approve & Update Stock' : 'อนุมัติและอัปเดตสต็อกทันที'}</span>
                          </button>
                        </>
                      )}
                  </div>
                </>
              ) : null}
            </div>
          </div>,
          document.body,
        )}

      {/* Reject Sale Remark Dialog */}
      {rejectSaleTarget &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            onClick={(e) => {
              if (e.target === e.currentTarget && !actionLoading) {
                setRejectSaleTarget(null);
              }
            }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px] animate-fadeIn"
          >
            <div className="bg-white rounded-2xl shadow-2xl border border-slate-200/90 w-full max-w-md overflow-hidden animate-scale-up">
              <div className="h-0.5 w-full bg-rose-600" />
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">
                  {isEn
                    ? `Reject Sale ${rejectSaleTarget.docNo}`
                    : `ปฏิเสธคำขอขาย ${rejectSaleTarget.docNo}`}
                </h3>
                <button
                  type="button"
                  onClick={() => setRejectSaleTarget(null)}
                  disabled={actionLoading !== null}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-5 space-y-3">
                <p className="text-xs text-slate-600">
                  {isEn
                    ? 'Stock reservations will be released and staff can edit and resubmit this sale with your feedback.'
                    : 'ระบบจะคืนยอดจองสต็อก และพนักงานสามารถกดแก้ไขแล้วส่งคำขอขายใหม่พร้อมดูเหตุผลนี้ได้'}
                </p>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 block">
                    {isEn ? 'Reason for rejection' : 'เหตุผลในการปฏิเสธ / สิ่งที่ต้องแก้ไข'}{' '}
                    <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={3}
                    value={rejectRemark}
                    onChange={(e) => setRejectRemark(e.target.value)}
                    placeholder={
                      isEn
                        ? 'e.g. Incorrect unit price or customer tax ID...'
                        : 'เช่น ราคาขายไม่ถูกต้อง หรือเลขผู้เสียภาษีลูกค้าผิด...'
                    }
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200/90 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 text-slate-800"
                  />
                </div>
              </div>
              <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRejectSaleTarget(null)}
                  disabled={actionLoading !== null}
                  className="px-4 py-2 text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  {isEn ? 'Cancel' : 'ยกเลิก'}
                </button>
                <button
                  type="button"
                  disabled={!rejectRemark.trim() || actionLoading !== null}
                  onClick={() => void handleConfirmRejectSale()}
                  className="px-4 py-2 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  {isEn ? 'Confirm Reject' : 'ยืนยันปฏิเสธ'}
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}

      {/* Create / Edit & Resubmit Sale Modal */}
      <SaleStockModal
        isOpen={saleModalOpen}
        onClose={() => {
          setSaleModalOpen(false);
          setEditingSale(null);
        }}
        onSuccess={() => {
          void loadData();
          onStatusChanged?.();
        }}
        products={allProducts}
        editingSale={editingSale}
      />

      {/* Live Deposit / Installment Payment Modal */}
      {paymentTarget && (
        <RecordPaymentModal
          isOpen={Boolean(paymentTarget)}
          onClose={() => {
            setPaymentTarget(null);
            setPaymentSummary(null);
          }}
          invoiceNo={paymentTarget.docNo}
          customerName={paymentTarget.customerName || paymentTarget.actorName}
          invoiceTotal={Number(
            paymentSummary?.invoiceTotal ??
              paymentTarget.totals?.netTotal ??
              paymentTarget.totals?.grandTotal ??
              0,
          )}
          payments={paymentSummary?.payments ?? []}
          loading={loadingPayments}
          canRecordPayment={canDeliverSale}
          onPrintPaymentPdf={(payment) => {
            void (async () => {
              try {
                const [detail, companies] = await Promise.all([
                  api.getInventoryRequestDetail('sale', paymentTarget.id),
                  ensureCompaniesLoaded(),
                ]);
                const matchedComp = detail.companyId
                  ? companies.find((c) => c.id === detail.companyId) || null
                  : null;
                openDepositReceiptPdfPreview(
                  detail,
                  payment,
                  paymentSummary?.payments ?? [],
                  matchedComp,
                );
              } catch (err) {
                setError(
                  err instanceof Error
                    ? err.message
                    : isEn ? 'Failed to open deposit receipt PDF' : 'เปิดตัวอย่าง PDF ใบรับเงินมัดจำไม่สำเร็จ',
                );
              }
            })();
          }}
          onSubmitPayment={async (payload: RecordSalePaymentPayload) => {
            const saved = await api.recordSalePayment(paymentTarget.id, payload);
            const [refreshedSummary] = await Promise.all([
              api.listSalePayments(paymentTarget.id),
              loadData(),
            ]);
            setPaymentSummary(refreshedSummary);
            if (selectedDetailIdRef.current === paymentTarget.id) {
              const refreshedDetail = await api.getInventoryRequestDetail('sale', paymentTarget.id);
              if (selectedDetailIdRef.current === paymentTarget.id) {
                setSelectedDetail(refreshedDetail);
              }
            }
            onStatusChanged?.();
            showToast({
              type: 'success',
              title: isEn
                ? `Payment #${saved.roundNo} recorded${saved.receiptNo ? ` (${saved.receiptNo})` : ''}`
                : `บันทึกรับชำระรอบที่ ${saved.roundNo} เรียบร้อยแล้ว${saved.receiptNo ? ` (${saved.receiptNo})` : ''}`,
            });
          }}
          onReversePayment={async (payment: SalePaymentRecord, remark?: string) => {
            await api.reverseSalePayment(paymentTarget.id, payment.id, remark);
            const [refreshedSummary] = await Promise.all([
              api.listSalePayments(paymentTarget.id),
              loadData(),
            ]);
            setPaymentSummary(refreshedSummary);
            if (selectedDetailIdRef.current === paymentTarget.id) {
              const refreshedDetail = await api.getInventoryRequestDetail('sale', paymentTarget.id);
              if (selectedDetailIdRef.current === paymentTarget.id) {
                setSelectedDetail(refreshedDetail);
              }
            }
            onStatusChanged?.();
            showToast({
              type: 'info',
              title: isEn
                ? `Payment #${payment.roundNo} reversed`
                : `กลับรายการรับชำระรอบที่ ${payment.roundNo} เรียบร้อยแล้ว`,
            });
          }}
        />
      )}
    </div>
  );
};
