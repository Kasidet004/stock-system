import type {
  UserPrincipal,
  Product,
  ProductStockDetail,
  AdjustmentLotOption,
  StockAdjustmentDirection,
  StockAdjustmentDetail,
  StockAdjustmentListItem,
  AlertHistoryItem,
  DashboardStats,
  StockMovementItem,
  InventoryMetadata,
  CreateProductPayload,
  CreateProductResponse,
  UpdateProductPayload,
  UpdateProductResponse,
  InventoryBrandItem,
  InventoryCategoryItem,
  InventoryUnitItem,
  StockIssuePayload,
  StockIssueResponse,
  StockIssueBatchPayload,
  StockIssueBatchResponse,
  StockReceiptPayload,
  StockReceiptResponse,
  StockReceiptBatchPayload,
  StockReceiptBatchResponse,
  AppNotification,
  CreateRequisitionPayload,
  CreateRequisitionResponse,
  PendingRequisitionSummary,
  RecordReturnPayload,
  RecordReturnResponse,
  RecordSalePayload,
  RecordSaleResponse,
  InventoryRequestKind,
  InventoryRequestRecord,
  InventoryRequestDetail,
  StockReservationRecord,
  DamagedItemRecord,
  DamagedItemDetail,
  LowStockAlertIntervalUnit,
  LowStockAlertSettings,
  LowStockAlertRecipient,
  LowStockAlertItem,
  SupplierBankAccount,
  SupplierRecord,
  CreateSupplierPayload,
  UpdateSupplierPayload,
  SaleTotals,
  SaleRejectionRecord,
  CrmClientLookupItem,
  VesselLookupItem,
  SalePaymentStatus,
  SalePaymentRecord,
  RecordSalePaymentPayload,
  SalePaymentSummary,
} from '../types';
import { exportProductsToXlsx } from './xlsxExport';

const API_BASE = '/api/v1/ems';

const TOKEN_KEY = 'cirrus_access_token';
const READ_NOTIFS_KEY = 'cirrus_read_notifications';
export const AUTH_EXPIRED_EVENT = 'cirrus:auth-expired';
let cachedCurrentUser: UserPrincipal | null = null;
let lastFetchedNotificationIds: string[] = [];
const imageObjectUrlCache = new Map<string, string>();
const requisitionLineCache = new Map<string, { partId: string; unitPriceSnapshot: string | number | null }>();
const requisitionExpectedReturnCache = new Map<string, string | null>();
const approvedRequisitionDetailCache = new Map<string, any>();
const approvedReturnDetailCache = new Map<string, any>();
const PENDING_REQS_CACHE_TTL_MS = 45_000;
let pendingRequisitionsCache: { data: PendingRequisitionSummary[]; expiresAt: number } | null = null;
let pendingRequisitionsInFlight: Promise<PendingRequisitionSummary[]> | null = null;

function invalidatePendingRequisitionsCache() {
  pendingRequisitionsCache = null;
}

/** Serialize supplier bank accounts cleanly for NestJS DTO (forbidNonWhitelisted). */
function serializeSupplierBankAccounts(
  accounts: SupplierBankAccount[],
): Array<{ bankName?: string; bankAccountName: string; bankAccountNumber: string }> {
  return accounts
    .map((acc) => {
      const bankName = acc.bankName?.trim() || '';
      const bankAccountName = acc.bankAccountName.trim();
      const bankAccountNumber = acc.bankAccountNumber.trim();
      if (!bankAccountName && !bankAccountNumber) return null;
      return {
        ...(bankName ? { bankName } : {}),
        bankAccountName,
        bankAccountNumber,
      };
    })
    .filter((item): item is { bankName?: string; bankAccountName: string; bankAccountNumber: string } => item !== null);
}

/** Map raw API supplier response to SupplierRecord including bankAccounts and brandIds. */
function mapSupplierRecord(
  s: any,
  fallbackName = '',
  fallbackId = '',
  fallbackStatus = 'active',
): SupplierRecord {
  const bankAccounts: SupplierBankAccount[] = Array.isArray(s?.bankAccounts)
    ? s.bankAccounts.map((b: any) => ({
        id: b.id ? String(b.id) : undefined,
        bankName: b.bankName ?? null,
        bankAccountName: String(b.bankAccountName || ''),
        bankAccountNumber: String(b.bankAccountNumber || ''),
      }))
    : [];

  const brandIds: string[] = Array.isArray(s?.brandIds)
    ? s.brandIds.map((id: unknown) => String(id))
    : Array.isArray(s?.brands)
    ? s.brands.map((b: any) => String(b.id))
    : [];

  return {
    id: String(s?.id || fallbackId),
    name: String(s?.name || fallbackName),
    abbreviation: s?.abbreviation ?? null,
    contactName: s?.contactName ?? null,
    email: s?.email ?? null,
    phone: s?.phone ?? null,
    website: s?.website ?? null,
    address: s?.address ?? null,
    city: s?.city ?? null,
    country: s?.country ?? null,
    category: s?.category ?? null,
    status: String(s?.status || fallbackStatus || 'active').toLowerCase(),
    taxId: s?.taxId ?? null,
    paymentTerms: s?.paymentTerms ?? null,
    rating: s?.rating !== undefined && s?.rating !== null ? Number(s.rating) : null,
    notes: s?.notes ?? null,
    bankAccounts,
    brandIds,
    brands: Array.isArray(s?.brands) ? s.brands : undefined,
    createdAt: s?.createdAt ?? null,
    updatedAt: s?.updatedAt ?? null,
  };
}

/** Normalize company code to its single-letter barcode abbreviation (A / M / S). */
function toCompanyShortCode(code?: string | null, barcodeLetter?: string | null): string {
  const letter = barcodeLetter?.trim().toUpperCase();
  if (letter) return letter;
  const raw = (code || '').trim().toUpperCase();
  if (raw === 'CA') return 'A';
  if (raw === 'CM') return 'M';
  if (raw === 'CS') return 'S';
  return raw;
}

/** Format user full name + nickname cleanly without duplicating identical values. */
function formatUserDisplayName(
  name?: string | null,
  nickname?: string | null,
): string | null {
  const n = name?.trim() || '';
  const nick = nickname?.trim() || '';
  if (n && nick) {
    return n.toLowerCase() === nick.toLowerCase() ? n : `${n} (${nick})`;
  }
  return n || nick || null;
}

function parseCalendarDate(raw: string): Date {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw.trim());
  if (m) {
    return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  }
  return new Date(raw);
}

function computeReturnDateStatus(
  expectedReturnDate: string | null | undefined,
  refDate: Date = new Date(),
): { isOverdue: boolean; daysDiff: number } {
  if (!expectedReturnDate) return { isOverdue: false, daysDiff: 0 };
  const exp = parseCalendarDate(expectedReturnDate);
  if (Number.isNaN(exp.getTime())) return { isOverdue: false, daysDiff: 0 };
  const expStart = new Date(exp.getFullYear(), exp.getMonth(), exp.getDate()).getTime();
  const refStart = new Date(refDate.getFullYear(), refDate.getMonth(), refDate.getDate()).getTime();
  const diffDays = Math.round((refStart - expStart) / (1000 * 60 * 60 * 24));
  return {
    isOverdue: diffDays > 0,
    daysDiff: diffDays,
  };
}

function getReadNotifsStorageKey(): string {
  const uid = cachedCurrentUser?.userId;
  return uid ? `${READ_NOTIFS_KEY}_${uid}` : READ_NOTIFS_KEY;
}

function getLocalReadNotificationIds(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = localStorage.getItem(getReadNotifsStorageKey());
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.filter((x) => typeof x === 'string')) : new Set();
  } catch {
    return new Set();
  }
}

function saveLocalReadNotificationIds(ids: Set<string>) {
  if (typeof window === 'undefined') return;
  try {
    const arr = Array.from(ids).slice(-200);
    localStorage.setItem(getReadNotifsStorageKey(), JSON.stringify(arr));
  } catch {
    // Ignore storage quota errors
  }
}

function clearSessionCaches() {
  lastFetchedNotificationIds = [];
  if (typeof window !== 'undefined' && window.URL?.revokeObjectURL) {
    for (const url of imageObjectUrlCache.values()) {
      try {
        window.URL.revokeObjectURL(url);
      } catch {
        // Ignore revoke errors
      }
    }
  }
  imageObjectUrlCache.clear();
  requisitionLineCache.clear();
  requisitionExpectedReturnCache.clear();
  approvedRequisitionDetailCache.clear();
  approvedReturnDetailCache.clear();
  pendingRequisitionsCache = null;
  pendingRequisitionsInFlight = null;
}

function normalizeNotificationType(raw: unknown): AppNotification['type'] {
  const s = String(raw || '').toLowerCase();
  if (s === 'warning' || s === 'error' || s === 'success' || s === 'reminder' || s === 'update') {
    return s;
  }
  return 'info';
}

function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

function setAuthToken(token: string | null) {
  if (typeof window === 'undefined') return;
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
    cachedCurrentUser = null;
    clearSessionCaches();
  }
}

export type ApiErrorCode = 'NETWORK_ERROR' | 'SERVER_UNAVAILABLE' | 'SERVER_ERROR';

function translateBackendError(raw: string, isEn: boolean): string {
  if (isEn) return raw;
  if (raw.includes('already been settled by a prior approved return')) {
    return 'ใบเบิกสินค้าประเภทคืนเฉพาะภาชนะนี้ถูกปิดภาระการคืนไปแล้วจากการรับคืนรอบก่อนหน้า';
  }
  if (raw.includes('cannot be approved by the same user')) {
    return 'ไม่สามารถอนุมัติเอกสารที่สร้างโดยบัญชีของตนเองได้ กรุณาให้ผู้ดูแลท่านอื่นอนุมัติ';
  }
  if (raw.includes('container return obligation must be discharged in full')) {
    return 'สินค้าประเภทคืนเฉพาะภาชนะต้องยืนยันคืนเต็มจำนวนที่เบิกในครั้งเดียว และไม่สามารถคืนซ้ำได้';
  }
  if (raw.includes('This part must be returned in full, in one request')) {
    return 'สินค้าประเภทนี้ต้องนำส่งคืนเต็มจำนวนที่เบิกในครั้งเดียว ห้ามคืนบางส่วน';
  }
  if (raw.includes('Returned quantity would exceed the quantity originally issued')) {
    return 'จำนวนที่คืนรวมเกินกว่าจำนวนที่เบิกออกไปเดิม';
  }
  if (raw.includes("This part's return policy does not allow returns")) {
    return 'สินค้าประเภทของสิ้นเปลืองไม่อนุญาตให้ทำรายการรับคืน';
  }
  if (raw.includes("only include lines from the returner's own requisitions")) {
    return 'สามารถทำรายการคืนได้เฉพาะใบเบิกที่ตนเองเป็นผู้ขอเบิกเท่านั้น';
  }
  if (raw.includes('Cannot approve a return after its 24-hour expiry')) {
    return 'ไม่สามารถอนุมัติใบคืนที่หมดอายุเกิน 24 ชั่วโมงได้';
  }
  if (raw.includes('Cannot approve a requisition after its 24-hour expiry')) {
    return 'ไม่สามารถอนุมัติใบเบิกที่หมดอายุเกิน 24 ชั่วโมงได้';
  }
  return raw;
}

export class ApiError extends Error {
  code?: ApiErrorCode;
  status?: number;
  constructor(message: string, opts?: { code?: ApiErrorCode; status?: number }) {
    super(message);
    this.name = 'ApiError';
    this.code = opts?.code;
    this.status = opts?.status;
  }
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const token = getAuthToken();
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const isEn = typeof window !== 'undefined' && localStorage.getItem('cirrus_app_lang') === 'en';

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiError(
      isEn
        ? 'Unable to connect to the server. Please check your connection and try again.'
        : 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาตรวจสอบการเชื่อมต่อแล้วลองใหม่อีกครั้ง',
      { code: 'NETWORK_ERROR' },
    );
  }

  if (response.status === 401 && endpoint !== '/auth/login') {
    const isSameToken = Boolean(token) && token === getAuthToken();
    if (isSameToken) {
      setAuthToken(null);
      if (endpoint !== '/auth/me' && typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(AUTH_EXPIRED_EVENT));
      }
    }
  }

  if (!response.ok) {
    if (response.status === 502 || response.status === 503 || response.status === 504) {
      throw new ApiError(
        isEn
          ? `Unable to connect to the server right now (HTTP ${response.status}). Please try again shortly.`
          : 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ในขณะนี้ กรุณาลองใหม่อีกครั้งในอีกสักครู่',
        { code: 'SERVER_UNAVAILABLE', status: response.status },
      );
    }

    let errorMessage =
      response.status >= 500
        ? isEn
          ? `Temporary server error (HTTP ${response.status}). Please try again shortly.`
          : `เซิร์ฟเวอร์เกิดข้อผิดพลาดชั่วคราว (รหัส ${response.status}) กรุณาลองใหม่อีกครั้ง`
        : `HTTP Error ${response.status}`;
    try {
      const errorData = await response.json();
      if (errorData && typeof errorData.message === 'string') {
        errorMessage = translateBackendError(errorData.message, isEn);
      } else if (errorData && Array.isArray(errorData.message)) {
        errorMessage = errorData.message.map((m: unknown) => translateBackendError(String(m), isEn)).join(', ');
      }
    } catch {
      // Keep friendly default error
    }
    throw new ApiError(errorMessage, {
      code: response.status >= 500 ? 'SERVER_ERROR' : undefined,
      status: response.status,
    });
  }

  if (response.status === 204) {
    return {} as T;
  }

  return response.json();
}

function mapUserResponse(data: {
  user: {
    id: string;
    username: string;
    name?: string | null;
    email?: string | null;
    departmentId?: string | null;
  };
  roles?: string[];
  permissions?: string[];
}): UserPrincipal {
  const user = data.user;
  return {
    userId: user.id,
    name: user.name || user.username,
    email: user.email || `${user.username}@cirrus.local`,
    departmentId: user.departmentId ?? null,
    roles: data.roles || [],
    permissions: data.permissions || [],
  };
}

function toLocalDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function toLocalMonthKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

/**
 * Fetch stock-ledger rows across pages (API max limit is 100 per page).
 * Caps at 5 pages (500 rows) to stay responsive on large ledgers.
 */
async function fetchAllLedgerEntries(partId?: string): Promise<any[]> {
  const buildQuery = (page: number) => {
    const q = new URLSearchParams();
    q.set('page', String(page));
    q.set('limit', '100');
    if (partId) q.set('partId', partId);
    return `/inventory/stock-ledger?${q.toString()}`;
  };

  const first = await request<any>(buildQuery(1));
  const rows: any[] = Array.isArray(first?.data) ? [...first.data] : [];
  const totalPages = Math.min(Number(first?.pagination?.totalPages ?? 1), 5);

  if (totalPages > 1) {
    const pagePromises: Promise<any>[] = [];
    for (let p = 2; p <= totalPages; p++) {
      pagePromises.push(request<any>(buildQuery(p)).catch(() => ({ data: [] })));
    }
    const rest = await Promise.all(pagePromises);
    for (const r of rest) {
      if (Array.isArray(r?.data)) {
        rows.push(...r.data);
      }
    }
  }

  return rows;
}

/**
 * Enrich raw EMS stock_ledger rows with master item metadata, real lot numbers (from /inventory/item-lots),
 * and per-item running balance.
 */
function enrichLedgerEntries(rawLedger: any[], rawItems: any[], rawLots: any[] = []): StockMovementItem[] {
  const itemMap = new Map<string, any>();
  for (const item of rawItems) {
    if (item && item.id) {
      itemMap.set(item.id, item);
    }
  }

  const lotMap = new Map<string, any>();
  for (const lot of rawLots) {
    if (lot && lot.id) {
      lotMap.set(lot.id, lot);
    }
  }

  // Sort oldest-first to compute accurate running balance per part
  const chronological = [...rawLedger].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );

  const runningByPart = new Map<string, number>();
  const runningBalanceByEntryId = new Map<string, string>();

  for (const row of chronological) {
    const partId = String(row.partId || '');
    const qty = Number(row.quantity || 0);
    const next = (runningByPart.get(partId) ?? 0) + qty;
    runningByPart.set(partId, next);
    runningBalanceByEntryId.set(String(row.id), next.toFixed(3));
  }

  // Return newest-first for UI display
  const newestFirst = [...rawLedger].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  return newestFirst.map((d: any) => {
    const item = itemMap.get(d.partId);
    const lot = lotMap.get(d.lotId) || lotMap.get(d.sourceDocumentId);
    const refType = String(d.sourceDocumentType || d.referenceType || '');
    const refId = d.sourceDocumentId || d.referenceId || null;

    const noteParts: string[] = [];
    if (lot?.lotNo) {
      noteParts.push(String(lot.lotNo));
    }
    if (refType === 'lot' && lot?.poNumber) {
      noteParts.push(`PO: ${lot.poNumber}`);
    }
    if (d.reason) {
      noteParts.push(String(d.reason));
    } else if (refType === 'lot' && lot?.note) {
      noteParts.push(String(lot.note));
    }

    const shortRef = refType && refId ? `${refType.toUpperCase()} #${String(refId).slice(0, 8)}` : null;
    const displayNote = noteParts.length > 0 ? noteParts.join(' • ') : shortRef;

    return {
      id: String(d.id),
      itemId: String(d.partId || ''),
      partName: item?.description || d.partName || d.description || 'Unknown Item',
      partNo: item?.partCode || item?.stockCode || d.partCode || d.stockCode || null,
      categoryName: item?.categoryName || null,
      unitAbbreviation: item?.unitAbbreviation || item?.unit || null,
      warehouseId: 'default',
      warehouseName: 'Main Warehouse',
      movementType: String(d.movementType || ''),
      quantity: String(d.quantity ?? '0'),
      runningBalance: runningBalanceByEntryId.get(String(d.id)) ?? null,
      referenceType: refType,
      referenceId: refId ? String(refId) : null,
      performedBy: d.actor || null,
      performerName:
        formatUserDisplayName(d.actorName, d.actorNickname) ||
        (refType === 'lot'
          ? formatUserDisplayName(lot?.receiverName, lot?.receiverNickname)
          : null) ||
        (d.actor && cachedCurrentUser?.userId === String(d.actor)
          ? cachedCurrentUser.name || cachedCurrentUser.email
          : null),
      notes: displayNote,
      createdAt: String(d.createdAt || ''),
    };
  });
}

export const api = {
  // Auth
  async getCurrentUser(): Promise<UserPrincipal | null> {
    const token = getAuthToken();
    if (!token) return null;

    try {
      const data = await request<{
        user: {
          id: string;
          username: string;
          name?: string | null;
          email?: string | null;
          departmentId?: string | null;
        };
        roles: string[];
        permissions: string[];
      }>('/auth/me');
      cachedCurrentUser = mapUserResponse(data);
      return cachedCurrentUser;
    } catch {
      // request() already clears token & cachedCurrentUser on real 401; preserve session on transient 502/network errors
      return cachedCurrentUser;
    }
  },

  async login(usernameOrEmail: string, password: string): Promise<UserPrincipal> {
    const data = await request<{
      accessToken: string;
      user: {
        id: string;
        username: string;
        name?: string | null;
        email?: string | null;
        departmentId?: string | null;
      };
      roles: string[];
      permissions: string[];
    }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username: usernameOrEmail, password }),
    });

    setAuthToken(data.accessToken);
    cachedCurrentUser = mapUserResponse(data);
    return cachedCurrentUser;
  },

  async logout(): Promise<void> {
    try {
      await request<void>('/auth/logout', { method: 'POST', body: '{}' });
    } catch {
      // Ignore logout failure
    } finally {
      setAuthToken(null);
    }
  },

  // Products & Stock
  async searchProducts(params?: {
    q?: string;
    companyId?: string;
    categoryId?: string;
    brandId?: string;
    returnPolicy?: string;
    stockStatus?: string;
    status?: 'all' | 'active' | 'inactive';
    limit?: number;
    offset?: number;
  }): Promise<{ items: Product[]; limit: number; offset: number }> {
    const [itemsRes, balancesRes] = await Promise.all([
      request<any>('/inventory/items'),
      request<any>('/inventory/stock-balances'),
    ]);

    const balanceMap = new Map<string, { balance: string; reserved: string; available: string }>();
    const balancesList: any[] = Array.isArray(balancesRes) ? balancesRes : (balancesRes?.value || []);
    for (const b of balancesList) {
      if (b && b.partId) {
        balanceMap.set(b.partId, b);
      }
    }

    let rawItems: any[] = Array.isArray(itemsRes) ? itemsRes : (itemsRes?.value || itemsRes?.data || []);

    // Filter in-memory if needed
    if (params?.q) {
      const qLower = params.q.toLowerCase();
      rawItems = rawItems.filter((i: any) =>
        (i.description && String(i.description).toLowerCase().includes(qLower)) ||
        (i.partCode && String(i.partCode).toLowerCase().includes(qLower)) ||
        (i.stockCode && String(i.stockCode).toLowerCase().includes(qLower))
      );
    }
    if (params?.companyId) {
      rawItems = rawItems.filter((i: any) => i.companyId === params.companyId);
    }
    if (params?.categoryId) {
      rawItems = rawItems.filter((i: any) => i.categoryId === params.categoryId);
    }
    if (params?.brandId) {
      rawItems = rawItems.filter((i: any) => i.brandId === params.brandId);
    }
    if (params?.returnPolicy && params.returnPolicy !== 'all') {
      rawItems = rawItems.filter((i: any) => (i.returnPolicy || 'none') === params.returnPolicy);
    }

    const mapped: Product[] = rawItems.map((item: any) => {
      const bal = balanceMap.get(item.id);
      const onHand = bal?.balance ?? '0';
      const reserved = bal?.reserved ?? '0';
      const available = bal?.available ?? '0';

      return {
        id: item.id,
        partName: item.description || '',
        partNo: item.partCode || item.stockCode || '',
        barcode: item.stockCode || null,
        itemType: 'part',
        returnPolicy: item.returnPolicy ?? 'none',
        companyId: item.companyId ?? null,
        companyName: item.companyName ?? null,
        categoryId: item.categoryId ?? null,
        categoryName: item.categoryName ?? null,
        brandId: item.brandId ?? null,
        brandName: item.brandName ?? null,
        equivalentGroupId: null,
        unitId: item.unitId ?? null,
        unitName: item.unitName || item.unit || null,
        unitAbbreviation: item.unitAbbreviation || item.unit || null,
        trackingType: 'none',
        reorderPoint: item.reorderPoint !== undefined && item.reorderPoint !== null ? String(item.reorderPoint) : null,
        isActive: item.isActive !== false,
        unitCost: null,
        unitSellPrice: item.unitPrice ?? null,
        imagePath: item.imagePath ?? null,
        quantityOnHand: onHand,
        quantityReserved: reserved,
        quantityAvailable: available,
      };
    });

    let filtered = mapped;
    if (params?.stockStatus && params.stockStatus !== 'all') {
      if (params.stockStatus === 'out_of_stock' || params.stockStatus === 'out') {
        filtered = filtered.filter((p) => Number(p.quantityAvailable ?? p.quantityOnHand) <= 0);
      } else if (params.stockStatus === 'low_stock' || params.stockStatus === 'low') {
        filtered = filtered.filter((p) => {
          const qty = Number(p.quantityAvailable ?? p.quantityOnHand);
          const rp = p.reorderPoint !== null && p.reorderPoint !== undefined ? Number(p.reorderPoint) : 5;
          return qty > 0 && rp > 0 && qty <= rp;
        });
      } else if (params.stockStatus === 'normal' || params.stockStatus === 'in_stock') {
        filtered = filtered.filter((p) => {
          const qty = Number(p.quantityAvailable ?? p.quantityOnHand);
          const rp = p.reorderPoint !== null && p.reorderPoint !== undefined ? Number(p.reorderPoint) : 5;
          return qty > rp;
        });
      }
    }

    if (params?.status === 'inactive') {
      filtered = filtered.filter((p) => p.isActive === false);
    } else if (params?.status === 'active') {
      filtered = filtered.filter((p) => p.isActive !== false);
    }

    const limit = params?.limit ?? 50;
    const offset = params?.offset ?? 0;
    const paginated = filtered.slice(offset, offset + limit);

    return {
      items: paginated,
      limit,
      offset,
    };
  },

  async updateProductStatus(id: string, isActive: boolean): Promise<{ success: boolean; message: string; product: Product }> {
    await this.updateProduct(id, { isActive });
    const refreshed = await this.getProductById(id);
    return {
      success: true,
      message: isActive ? 'เปิดใช้งานสินค้าเรียบร้อยแล้ว' : 'ปิดใช้งานสินค้าเรียบร้อยแล้ว',
      product: refreshed.product,
    };
  },

  async deactivateProduct(id: string): Promise<{ success: boolean; message: string; product: Product }> {
    return this.updateProductStatus(id, false);
  },

  async reactivateProduct(id: string): Promise<{ success: boolean; message: string; product: Product }> {
    return this.updateProductStatus(id, true);
  },

  async getProductStock(itemId: string): Promise<ProductStockDetail> {
    const data = await request<{
      partId: string;
      description: string;
      stockCode: string;
      balance: string;
      reserved: string;
      available: string;
      lots?: Array<{
        lotId: string;
        lotNo?: string;
        lotNumber?: string;
        balance?: string;
        quantityRemaining?: string;
        receivedAt?: string | null;
      }>;
    }>(`/inventory/stock-balances/${itemId}`);

    const lots = (data.lots || []).map((l) => ({
      lotId: l.lotId,
      lotNumber: l.lotNo ?? l.lotNumber ?? null,
      quantityOnHand: l.balance ?? l.quantityRemaining ?? '0',
    }));

    return {
      itemId: data.partId,
      quantityOnHand: data.balance || '0',
      quantityReserved: data.reserved || '0',
      quantityAvailable: data.available || '0',
      warehouses: [
        {
          warehouseId: 'default',
          warehouseCode: 'MAIN',
          warehouseName: 'Main Warehouse',
          quantityOnHand: data.balance || '0',
          quantityReserved: data.reserved || '0',
          quantityAvailable: data.available || '0',
          lots,
        },
      ],
    };
  },

  async getInventoryMeta(): Promise<InventoryMetadata> {
    const [companiesRes, catsRes, unitsRes, brandsRes, suppliersRes] = await Promise.all([
      request<any>('/companies?activeOnly=true'),
      request<any>('/inventory/item-categories'),
      request<any>('/inventory/units'),
      request<any>('/inventory/brands'),
      request<any>('/inventory/supplier-lookup?page=1&limit=100').catch(() => ({ data: [] })),
    ]);

    const companiesList: any[] = Array.isArray(companiesRes) ? companiesRes : (companiesRes?.value || []);
    const catsList: any[] = Array.isArray(catsRes) ? catsRes : (catsRes?.value || []);
    const unitsList: any[] = Array.isArray(unitsRes) ? unitsRes : (unitsRes?.value || []);
    const brandsList: any[] = Array.isArray(brandsRes) ? brandsRes : (brandsRes?.value || []);
    const suppliersList: any[] = Array.isArray(suppliersRes)
      ? suppliersRes
      : (suppliersRes?.data || suppliersRes?.value || []);

    return {
      companies: companiesList.map((c) => ({
        id: c.id,
        code: toCompanyShortCode(c.code, c.barcodeLetter),
        barcodeLetter: c.barcodeLetter ?? null,
        name: c.name,
        taxId: c.taxId ?? null,
        address: c.address ?? null,
        tel: c.tel ?? null,
        email: c.email ?? null,
        logoUrl: c.logoUrl ?? null,
      })),
      categories: catsList.map((c) => ({
        id: c.id,
        name: c.name,
        code: c.code || '',
        abbreviation: c.abbreviation || '',
      })),
      brands: brandsList.map((b) => ({
        id: b.id,
        name: b.name,
        abbreviation: b.abbreviation || '',
      })),
      units: unitsList.map((u) => ({
        id: u.id,
        name: u.name,
        abbreviation: u.abbreviation || u.name,
      })),
      warehouses: [
        {
          id: 'default',
          code: 'MAIN',
          name: 'Main Warehouse',
        },
      ],
      suppliers: suppliersList.map((s) => ({
        id: s.id,
        name: s.name,
        contactName: s.abbreviation || null,
      })),
    };
  },

  async createProduct(payload: CreateProductPayload): Promise<CreateProductResponse> {
    if (!cachedCurrentUser) {
      await this.getCurrentUser();
    }
    const createdBy = cachedCurrentUser?.userId;
    if (!createdBy) {
      throw new Error('กรุณาเข้าสู่ระบบใหม่อีกครั้งก่อนเพิ่มสินค้า');
    }

    const cleanPartCode = (payload.partNo || '').replace(/[^A-Za-z0-9]/g, '').toUpperCase();

    const body = {
      description: payload.partName,
      partCode: cleanPartCode || `ITEM${Date.now()}`,
      brandId: payload.brandId,
      categoryId: payload.categoryId,
      unitId: payload.unitId,
      companyId: payload.companyId,
      unitPrice: Number(payload.unitSellPrice || 0),
      returnPolicy: payload.returnPolicy || 'none',
      ...(payload.imagePath ? { imagePath: payload.imagePath } : {}),
      ...(payload.reorderPoint !== undefined && payload.reorderPoint !== null && !Number.isNaN(Number(payload.reorderPoint))
        ? { reorderPoint: Number(payload.reorderPoint) }
        : {}),
      createdBy,
    };

    const res = await request<Record<string, unknown>>('/inventory/items', {
      method: 'POST',
      body: JSON.stringify(body),
    });

    return {
      product: {
        id: String(res.id || ''),
        partName: String(res.description || payload.partName),
        partNo: String(res.partCode || cleanPartCode),
      },
    };
  },

  async getProductById(id: string): Promise<{ product: Product }> {
    const [item, balance] = await Promise.all([
      request<any>(`/inventory/items/${id}`),
      request<any>(`/inventory/stock-balances/${id}`).catch(() => null),
    ]);

    return {
      product: {
        id: item.id,
        partName: item.description,
        partNo: item.partCode || item.stockCode || '',
        barcode: item.stockCode || null,
        itemType: 'part',
        returnPolicy: item.returnPolicy ?? 'none',
        companyId: item.companyId ?? null,
        companyName: item.companyName ?? null,
        categoryId: item.categoryId ?? null,
        categoryName: item.categoryName ?? null,
        brandId: item.brandId ?? null,
        brandName: item.brandName ?? null,
        equivalentGroupId: null,
        unitId: item.unitId ?? null,
        unitName: item.unitName || item.unit || null,
        unitAbbreviation: item.unitAbbreviation || item.unit || null,
        trackingType: 'none',
        reorderPoint: item.reorderPoint !== undefined && item.reorderPoint !== null ? String(item.reorderPoint) : null,
        isActive: item.isActive !== false,
        unitCost: null,
        unitSellPrice: item.unitPrice ?? null,
        imagePath: item.imagePath ?? null,
        quantityOnHand: balance?.balance ?? '0',
        quantityReserved: balance?.reserved ?? '0',
        quantityAvailable: balance?.available ?? '0',
      },
    };
  },

  async updateProduct(id: string, payload: UpdateProductPayload): Promise<UpdateProductResponse> {
    if (!cachedCurrentUser) {
      await this.getCurrentUser();
    }
    const updatedBy = cachedCurrentUser?.userId;

    const body: Record<string, unknown> = {
      ...(updatedBy ? { updatedBy } : {}),
    };
    if (payload.partName !== undefined) body.description = payload.partName;
    if (payload.partNo !== undefined) body.partCode = payload.partNo.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
    if (payload.companyId) body.companyId = payload.companyId;
    if (payload.categoryId) body.categoryId = payload.categoryId;
    if (payload.unitId) body.unitId = payload.unitId;
    if (payload.brandId) body.brandId = payload.brandId;
    if (payload.imagePath !== undefined && payload.imagePath !== null) body.imagePath = payload.imagePath;
    if (payload.unitSellPrice !== undefined) body.unitPrice = Number(payload.unitSellPrice);
    if (payload.returnPolicy !== undefined) body.returnPolicy = payload.returnPolicy;
    if (payload.isActive !== undefined) body.isActive = payload.isActive;
    if (payload.reorderPoint !== undefined && payload.reorderPoint !== null && !Number.isNaN(Number(payload.reorderPoint))) {
      body.reorderPoint = Number(payload.reorderPoint);
    }

    const res = await request<any>(`/inventory/items/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });

    return {
      product: {
        id: res.id,
        partName: res.description || '',
        partNo: res.partCode || '',
        itemType: 'part',
        returnPolicy: res.returnPolicy || 'none',
        categoryId: res.categoryId || '',
        unitId: res.unitId || '',
        unitName: res.unitName || 'EA',
        unitAbbreviation: res.unitAbbreviation || 'EA',
        brandId: res.brandId || null,
        unitCost: 0,
        unitSellPrice: Number(res.unitPrice || 0),
        reorderPoint: res.reorderPoint !== undefined && res.reorderPoint !== null ? Number(res.reorderPoint) : null,
        isActive: res.isActive !== false,
        updatedAt: res.updatedAt || new Date().toISOString(),
      },
    };
  },

  async createUnit(payload: { name: string; abbreviation: string }): Promise<{ unit: InventoryUnitItem }> {
    const res = await request<any>('/inventory/units', {
      method: 'POST',
      body: JSON.stringify({
        name: payload.name.trim(),
        abbreviation: payload.abbreviation.trim().toUpperCase(),
      }),
    });
    return {
      unit: {
        id: res.id,
        name: res.name,
        abbreviation: res.abbreviation,
      },
    };
  },

  async issueStock(payload: StockIssuePayload): Promise<StockIssueResponse> {
    const req = await request<any>('/inventory/requisitions', {
      method: 'POST',
      body: JSON.stringify({
        lines: [
          {
            partId: payload.itemId,
            quantity: Number(payload.quantity),
          },
        ],
      }),
    });

    const reqId = req?.requisition?.id || req?.id;
    if (!reqId) {
      throw new Error('ไม่สามารถอ่านรหัสใบเบิกจากเซิร์ฟเวอร์ได้');
    }

    // All requisitions remain pending until approved by Stock/Store staff in the Approval Center
    invalidatePendingRequisitionsCache();

    const bal = await request<any>(`/inventory/stock-balances/${payload.itemId}`).catch(() => null);

    return {
      result: {
        movementId: reqId,
        itemId: payload.itemId,
        partName: bal?.description || '',
        warehouseId: payload.warehouseId || 'default',
        issuedQuantity: String(payload.quantity),
        remainingStock: String(bal?.available ?? bal?.balance ?? '0'),
      },
    };
  },

  async issueStockBatch(payload: StockIssueBatchPayload): Promise<StockIssueBatchResponse> {
    const req = await request<any>('/inventory/requisitions', {
      method: 'POST',
      body: JSON.stringify({
        lines: payload.items.map((i) => ({
          partId: i.itemId,
          quantity: Number(i.quantity),
        })),
      }),
    });

    const reqId = req?.requisition?.id || req?.id;
    if (!reqId) {
      throw new Error('ไม่สามารถอ่านรหัสใบเบิกจากเซิร์ฟเวอร์ได้');
    }

    // All requisitions remain pending until approved by Stock/Store staff in the Approval Center
    invalidatePendingRequisitionsCache();

    const balancesRes = await request<any>('/inventory/stock-balances').catch(() => []);
    const balancesList: any[] = Array.isArray(balancesRes) ? balancesRes : (balancesRes?.value || []);
    const balMap = new Map<string, any>();
    for (const b of balancesList) {
      if (b?.partId) balMap.set(b.partId, b);
    }

    return {
      result: {
        batchId: reqId,
        recipientName: payload.recipientName,
        reason: payload.reason,
        totalItems: payload.items.length,
        items: payload.items.map((i) => {
          const b = balMap.get(i.itemId);
          return {
            movementId: reqId,
            itemId: i.itemId,
            partName: b?.description || '',
            partNo: b?.stockCode || null,
            warehouseId: i.warehouseId || 'default',
            issuedQuantity: String(i.quantity),
            remainingStock: String(b?.available ?? b?.balance ?? '0'),
          };
        }),
      },
    };
  },

  async receiveStock(payload: StockReceiptPayload): Promise<StockReceiptResponse> {
    const noteParts: string[] = [];
    if (!payload.supplierId && payload.supplierName) {
      noteParts.push(`Supplier: ${payload.supplierName}`);
    }
    if (payload.notes) {
      noteParts.push(payload.notes);
    }

    const lotRes = await request<any>('/inventory/item-lots', {
      method: 'POST',
      body: JSON.stringify({
        poNumber: payload.poNumber || `PO-${Date.now()}`,
        supplierId: payload.supplierId || undefined,
        note: noteParts.length > 0 ? noteParts.join(' | ') : undefined,
        lines: [
          {
            partId: payload.itemId,
            quantity: Number(payload.quantity),
            costPerUnit: Number(payload.unitCost || 0),
            sellingPrice: payload.unitSellPrice !== undefined ? Number(payload.unitSellPrice) : undefined,
          },
        ],
      }),
    });

    const bal = await request<any>(`/inventory/stock-balances/${payload.itemId}`).catch(() => null);

    return {
      result: {
        movementId: lotRes?.id || 'ok',
        itemId: payload.itemId,
        partName: bal?.description || '',
        warehouseId: payload.warehouseId || 'default',
        receivedQuantity: String(payload.quantity),
        newStock: String(bal?.balance ?? payload.quantity),
      },
    };
  },

  async receiveStockBatch(payload: StockReceiptBatchPayload): Promise<StockReceiptBatchResponse> {
    const noteParts: string[] = [];
    if (!payload.supplierId && payload.supplierName) {
      noteParts.push(`Supplier: ${payload.supplierName}`);
    }
    if (payload.notes) {
      noteParts.push(payload.notes);
    }
    const lineNotes = payload.items
      .map((i) => i.notes?.trim())
      .filter(Boolean);
    if (lineNotes.length > 0) {
      noteParts.push(lineNotes.join('; '));
    }

    const lotRes = await request<any>('/inventory/item-lots', {
      method: 'POST',
      body: JSON.stringify({
        poNumber: payload.poNumber || `PO-${Date.now()}`,
        supplierId: payload.supplierId || undefined,
        note: noteParts.length > 0 ? noteParts.join(' | ') : undefined,
        lines: payload.items.map((i) => ({
          partId: i.itemId,
          quantity: Number(i.quantity),
          costPerUnit: Number(i.unitCost || 0),
          sellingPrice: i.unitSellPrice !== undefined ? Number(i.unitSellPrice) : undefined,
        })),
      }),
    });

    const balancesRes = await request<any>('/inventory/stock-balances').catch(() => []);
    const balancesList: any[] = Array.isArray(balancesRes) ? balancesRes : (balancesRes?.value || []);
    const balMap = new Map<string, any>();
    for (const b of balancesList) {
      if (b?.partId) balMap.set(b.partId, b);
    }

    return {
      result: {
        batchId: lotRes?.id || 'ok',
        poNumber: lotRes?.poNumber || payload.poNumber,
        supplierName: payload.supplierName,
        notes: lotRes?.note || payload.notes,
        totalItems: payload.items.length,
        items: payload.items.map((i) => {
          const b = balMap.get(i.itemId);
          return {
            movementId: lotRes?.id || 'ok',
            itemId: i.itemId,
            partName: b?.description || '',
            partNo: b?.stockCode || null,
            warehouseId: i.warehouseId || 'default',
            receivedQuantity: String(i.quantity),
            newStock: String(b?.balance ?? i.quantity),
            unitCost: i.unitCost,
            unitSellPrice: i.unitSellPrice,
            lotNumber: lotRes?.lotNo || i.lotNumber,
          };
        }),
      },
    };
  },

  // Requisitions (ใบเบิกพัสดุ / ยืมอุปกรณ์)
  async createRequisition(payload: CreateRequisitionPayload): Promise<CreateRequisitionResponse> {
    const res = await request<any>('/inventory/requisitions', {
      method: 'POST',
      body: JSON.stringify({
        evidenceImagePath: payload.evidencePhotoUrl || undefined,
        expectedReturnDate: payload.expectedReturnDate || undefined,
        borrowerName: payload.borrowerName?.trim() || undefined,
        note: payload.reason?.trim() || undefined,
        lines: payload.items.map((l) => ({
          partId: l.itemId,
          quantity: Number(l.quantity),
        })),
      }),
    });

    const reqObj = res?.requisition ?? res;
    const reqId = String(reqObj?.id || '');
    if (!reqId) {
      throw new Error('ไม่สามารถอ่านรหัสใบเบิกจากเซิร์ฟเวอร์ได้');
    }

    // Always leave requisition in 'pending' status — requires Stock/Store staff approval in Approval Center
    const resolvedExpectedReturnDate = reqObj?.expectedReturnDate ?? payload.expectedReturnDate ?? null;
    requisitionExpectedReturnCache.set(reqId, resolvedExpectedReturnDate);
    invalidatePendingRequisitionsCache();

    return {
      result: {
        requisitionId: reqId,
        requisitionNo: reqObj?.requisitionNo || `REQ-${reqId.slice(0, 8).toUpperCase()}`,
        borrowerName: payload.borrowerName,
        expectedReturnDate: resolvedExpectedReturnDate,
        itemsCount: payload.items.length,
      },
    };
  },

  async getPendingRequisitions(search?: string): Promise<{ requisitions: PendingRequisitionSummary[] }> {
    const loadAll = async (): Promise<PendingRequisitionSummary[]> => {
      const now = Date.now();
      if (pendingRequisitionsCache && pendingRequisitionsCache.expiresAt > now) {
        return pendingRequisitionsCache.data;
      }
      if (pendingRequisitionsInFlight) {
        return pendingRequisitionsInFlight;
      }

      pendingRequisitionsInFlight = (async () => {
        try {
          const [reqsRes, itemsRes, returnsRes] = await Promise.all([
            request<any>('/inventory/requisitions'),
            request<any>('/inventory/items').catch(() => []),
            request<any>('/inventory/returns').catch(() => []),
          ]);

          const allReqs: any[] = Array.isArray(reqsRes) ? reqsRes : (reqsRes?.value || reqsRes?.data || []);
          const rawItems: any[] = Array.isArray(itemsRes) ? itemsRes : (itemsRes?.value || itemsRes?.data || []);
          const allReturns: any[] = Array.isArray(returnsRes) ? returnsRes : (returnsRes?.value || returnsRes?.data || []);

          const itemMap = new Map<string, any>();
          for (const it of rawItems) {
            if (it?.id) itemMap.set(it.id, it);
          }

          // Only approved requisitions have actually issued stock that can be returned
          const approvedReqs = allReqs.filter((r) => r.status === 'approved');
          if (approvedReqs.length === 0) {
            pendingRequisitionsCache = { data: [], expiresAt: Date.now() + PENDING_REQS_CACHE_TTL_MS };
            return [];
          }

          // Sum already-returned quantities per requisitionLineId from all approved/pending returns
          const activeReturns = allReturns.filter((rt) => rt.status === 'approved' || rt.status === 'pending');

          // Fetch uncached details in parallel batches of 10; reuse immutable approved detail cache
          const fetchInBatches = async <T, R>(
            list: T[],
            batchSize: number,
            fn: (item: T) => Promise<R>,
          ): Promise<R[]> => {
            const out: R[] = [];
            for (let i = 0; i < list.length; i += batchSize) {
              const chunk = list.slice(i, i + batchSize);
              const results = await Promise.all(chunk.map(fn));
              out.push(...results);
            }
            return out;
          };

          const [reqDetails, returnDetails] = await Promise.all([
            fetchInBatches(approvedReqs, 10, async (r) => {
              const cached = approvedRequisitionDetailCache.get(String(r.id));
              if (cached) return cached;
              const detail = await request<any>(`/inventory/requisitions/${r.id}`).catch(() => null);
              if (detail && detail.status === 'approved') {
                approvedRequisitionDetailCache.set(String(r.id), detail);
              }
              return detail;
            }),
            fetchInBatches(activeReturns, 10, async (rt) => {
              if (rt.status === 'approved') {
                const cached = approvedReturnDetailCache.get(String(rt.id));
                if (cached) return cached;
              }
              const detail = await request<any>(`/inventory/returns/${rt.id}`).catch(() => null);
              if (detail && detail.status === 'approved') {
                approvedReturnDetailCache.set(String(rt.id), detail);
              }
              return detail;
            }),
          ]);

          const returnedByLineId = new Map<string, number>();
          for (const rt of returnDetails) {
            const rtLines: any[] = Array.isArray(rt?.lines) ? rt.lines : [];
            for (const rl of rtLines) {
              if (rl?.requisitionLineId) {
                const prev = returnedByLineId.get(rl.requisitionLineId) ?? 0;
                returnedByLineId.set(rl.requisitionLineId, prev + Number(rl.quantity || 0));
              }
            }
          }

          const summaries: PendingRequisitionSummary[] = [];
          for (const detail of reqDetails) {
            if (!detail || !Array.isArray(detail.lines)) continue;

            const mappedLines = detail.lines
              .map((line: any) => {
                const master = itemMap.get(line.partId);
                const returnPolicy = master?.returnPolicy ?? 'none';
                const issued = Number(line.quantity || 0);
                const returned = returnedByLineId.get(line.id) ?? 0;
                const isContainerSettled = returnPolicy === 'container_only' && returned > 0;
                const remaining = isContainerSettled
                  ? 0
                  : Math.max(0, Number((issued - returned).toFixed(3)));

                return {
                  id: String(line.id),
                  itemId: String(line.partId),
                  partName: master?.description || 'Unknown Item',
                  partNo: master?.partCode || master?.stockCode || '',
                  returnPolicy,
                  quantityIssued: String(issued),
                  quantityReturned: String(returned),
                  quantityConsumed: isContainerSettled
                    ? String(Math.max(0, Number((issued - returned).toFixed(3))))
                    : '0',
                  remainingQuantity: String(remaining),
                  status: remaining > 0 ? 'issued' : 'returned',
                };
              })
              .filter((l: any) => l.returnPolicy !== 'none' && Number(l.remainingQuantity) > 0);

            if (mappedLines.length === 0) continue;

            const reqNo = detail.requisitionNo || `REQ-${String(detail.id).slice(0, 8).toUpperCase()}`;
            const borrower =
              detail.borrowerName ||
              formatUserDisplayName(detail.requestedByName, detail.requestedByNickname) ||
              'พนักงาน';
            const expDate: string | null = detail.expectedReturnDate ?? null;
            requisitionExpectedReturnCache.set(String(detail.id), expDate);
            const { isOverdue, daysDiff } = computeReturnDateStatus(expDate);

            summaries.push({
              id: String(detail.id),
              requisitionNo: reqNo,
              borrowerName: borrower,
              department: null,
              reason: detail.note ?? null,
              expectedReturnDate: expDate,
              isOverdue,
              daysDiff,
              status: detail.status,
              createdAt: detail.createdAt,
              items: mappedLines,
            });
          }

          pendingRequisitionsCache = {
            data: summaries,
            expiresAt: Date.now() + PENDING_REQS_CACHE_TTL_MS,
          };
          return summaries;
        } catch {
          return [];
        } finally {
          pendingRequisitionsInFlight = null;
        }
      })();

      return pendingRequisitionsInFlight;
    };

    const summaries = await loadAll();
    if (!search || !search.trim()) {
      return { requisitions: summaries };
    }
    const q = search.trim().toLowerCase();
    return {
      requisitions: summaries.filter(
        (s) =>
          s.requisitionNo.toLowerCase().includes(q) ||
          s.borrowerName.toLowerCase().includes(q) ||
          s.items.some(
            (l) => l.partName.toLowerCase().includes(q) || l.partNo.toLowerCase().includes(q),
          ),
      ),
    };
  },

  // Returns (รับคืนพัสดุตามใบเบิก)
  async recordReturn(payload: RecordReturnPayload): Promise<RecordReturnResponse> {
    const returnableLines = payload.items
      .map((l) => {
        const remarkText = (l.remark ?? l.notes ?? '').trim();
        return {
          requisitionLineId: l.requisitionItemId,
          quantity: Number(l.quantityReturned ?? l.quantity ?? 0),
          condition: l.condition || 'good',
          ...(remarkText ? { remark: remarkText } : {}),
        };
      })
      .filter((l) => l.quantity > 0);

    if (returnableLines.length === 0) {
      const isEn = typeof window !== 'undefined' && localStorage.getItem('cirrus_app_lang') === 'en';
      throw new Error(
        isEn
          ? 'Please enter a return quantity greater than 0.'
          : 'กรุณาระบุจำนวนที่ต้องการคืนเข้าคลังมากกว่า 0 ชิ้น',
      );
    }

    const res = await request<any>('/inventory/returns', {
      method: 'POST',
      body: JSON.stringify({
        evidenceImagePath: payload.evidencePhotoUrl || undefined,
        returnerName: payload.returnerName?.trim() || undefined,
        actualReturnDate: payload.actualReturnDate || undefined,
        note: payload.notes?.trim() || undefined,
        lines: returnableLines,
      }),
    });

    const retObj = res?.return ?? res;
    const retId = String(retObj?.id || '');
    if (!retId) {
      throw new Error('ไม่สามารถอ่านรหัสใบรับคืนจากเซิร์ฟเวอร์ได้');
    }

    // Never auto-approve returns — always send to Approval Center for Stock/Store staff review
    const pendingApproval = true;
    invalidatePendingRequisitionsCache();

    const cachedExpDate = requisitionExpectedReturnCache.get(String(payload.requisitionId)) ?? null;
    const actualDate = payload.actualReturnDate ? parseCalendarDate(payload.actualReturnDate) : new Date();
    const { isOverdue, daysDiff } = computeReturnDateStatus(
      cachedExpDate,
      Number.isNaN(actualDate.getTime()) ? new Date() : actualDate,
    );
    const isEn = typeof window !== 'undefined' && localStorage.getItem('cirrus_app_lang') === 'en';
    const daysText = !cachedExpDate
      ? ''
      : isOverdue
        ? isEn
          ? `Overdue by ${daysDiff} day(s)`
          : `คืนล่าช้า ${daysDiff} วัน`
        : isEn
          ? 'Returned on time'
          : 'คืนตรงตามกำหนด';

    return {
      result: {
        returnId: retId,
        returnNo: retObj?.returnNo || `RET-${retId.slice(0, 8).toUpperCase()}`,
        requisitionId: payload.requisitionId,
        requisitionNo: `REQ-${String(payload.requisitionId).slice(0, 8).toUpperCase()}`,
        returnerName: payload.returnerName,
        daysDifference: daysDiff,
        isOverdue,
        daysText,
        returnedItemsCount: returnableLines.length,
        requisitionStatus: pendingApproval ? 'pending_approval' : 'returned',
      },
    };
  },

  // Sales (บันทึกการขายสินค้า / ใบแจ้งหนี้ — /inventory/sales)
  async recordSale(payload: RecordSalePayload): Promise<RecordSaleResponse> {
    const body: Record<string, unknown> = {
      customerName: payload.customerName.trim(),
      lines: payload.items.map((l) => {
        const line: Record<string, unknown> = {
          partId: l.itemId,
          quantity: Number(l.quantity),
        };
        if (l.unitPrice !== undefined && Number.isFinite(Number(l.unitPrice))) {
          line.soldPrice = Number(l.unitPrice);
        }
        if (l.discountPercent !== undefined && Number(l.discountPercent) > 0) {
          line.discountPercent = Number(l.discountPercent);
        }
        return line;
      }),
    };
    if (payload.companyId) body.companyId = payload.companyId;
    if (payload.vesselName?.trim()) body.vesselName = payload.vesselName.trim();
    if (payload.customerPhone?.trim()) body.customerPhone = payload.customerPhone.trim();
    if (payload.customerTaxId?.trim()) body.customerTaxId = payload.customerTaxId.trim();
    if (payload.customerAddress?.trim()) body.customerAddress = payload.customerAddress.trim();
    if (payload.paymentMethod) body.paymentMethod = payload.paymentMethod;
    if (payload.creditDays !== undefined && payload.creditDays > 0) body.creditDays = Math.floor(payload.creditDays);
    if (payload.dueAt?.trim()) body.dueAt = payload.dueAt.trim();
    if (payload.discountPercent !== undefined && payload.discountPercent > 0) {
      body.discountPercent = Number(payload.discountPercent);
    }
    if (payload.notes?.trim()) body.note = payload.notes.trim();

    const res = await request<any>('/inventory/sales', {
      method: 'POST',
      body: JSON.stringify(body),
    });

    const saleObj = res?.sale ?? res;
    const saleId = String(saleObj?.id || '');
    if (!saleId) {
      throw new Error('ไม่สามารถอ่านรหัสใบขายจากเซิร์ฟเวอร์ได้');
    }

    // Never auto-approve sales — always send to Approval Center for Stock/Store staff review
    invalidatePendingRequisitionsCache();

    const savedLines: any[] = Array.isArray(res?.lines)
      ? res.lines
      : Array.isArray(saleObj?.lines)
        ? saleObj.lines
        : [];
    const serverGrand = saleObj?.totals?.grandTotal ?? saleObj?.grandTotal;
    const computedTotal =
      serverGrand !== undefined && serverGrand !== null
        ? Number(serverGrand)
        : savedLines.length > 0
          ? savedLines.reduce(
              (sum, ln) => sum + Number(ln.lineNet ?? ln.lineTotal ?? Number(ln.quantity || 0) * Number(ln.soldPrice || 0)),
              0,
            )
          : payload.items.reduce((sum, it) => sum + Number(it.quantity) * Number(it.unitPrice || 0), 0);

    const invoiceNo = saleObj?.invoiceNo ? String(saleObj.invoiceNo) : null;
    return {
      result: {
        saleId,
        saleNo: invoiceNo || saleObj?.saleNo || `SAL-${saleId.slice(0, 8).toUpperCase()}`,
        invoiceNo,
        customerName: payload.customerName.trim(),
        totalAmount: computedTotal.toFixed(2),
        itemsCount: payload.items.length,
      },
    };
  },

  async resubmitSale(id: string, payload: RecordSalePayload): Promise<RecordSaleResponse> {
    const body: Record<string, unknown> = {
      customerName: payload.customerName.trim(),
      lines: payload.items.map((l) => {
        const line: Record<string, unknown> = {
          partId: l.itemId,
          quantity: Number(l.quantity),
        };
        if (l.unitPrice !== undefined && Number.isFinite(Number(l.unitPrice))) {
          line.soldPrice = Number(l.unitPrice);
        }
        if (l.discountPercent !== undefined && Number(l.discountPercent) > 0) {
          line.discountPercent = Number(l.discountPercent);
        }
        return line;
      }),
    };
    if (payload.companyId) body.companyId = payload.companyId;
    if (payload.vesselName?.trim()) body.vesselName = payload.vesselName.trim();
    if (payload.customerPhone?.trim()) body.customerPhone = payload.customerPhone.trim();
    if (payload.customerTaxId?.trim()) body.customerTaxId = payload.customerTaxId.trim();
    if (payload.customerAddress?.trim()) body.customerAddress = payload.customerAddress.trim();
    if (payload.paymentMethod) body.paymentMethod = payload.paymentMethod;
    if (payload.creditDays !== undefined && payload.creditDays > 0) body.creditDays = Math.floor(payload.creditDays);
    if (payload.dueAt?.trim()) body.dueAt = payload.dueAt.trim();
    if (payload.discountPercent !== undefined && payload.discountPercent > 0) {
      body.discountPercent = Number(payload.discountPercent);
    }
    if (payload.notes?.trim()) body.note = payload.notes.trim();

    const res = await request<any>(`/inventory/sales/${id}/resubmit`, {
      method: 'POST',
      body: JSON.stringify(body),
    });

    invalidatePendingRequisitionsCache();
    const saleObj = res?.sale ?? res;
    const saleId = String(saleObj?.id || id);
    const serverGrand = saleObj?.totals?.grandTotal ?? saleObj?.grandTotal;
    const invoiceNo = saleObj?.invoiceNo ? String(saleObj.invoiceNo) : null;

    return {
      result: {
        saleId,
        saleNo: invoiceNo || `SAL-${saleId.slice(0, 8).toUpperCase()}`,
        invoiceNo,
        customerName: payload.customerName.trim(),
        totalAmount:
          serverGrand !== undefined && serverGrand !== null
            ? Number(serverGrand).toFixed(2)
            : payload.items
                .reduce((sum, it) => sum + Number(it.quantity) * Number(it.unitPrice || 0), 0)
                .toFixed(2),
        itemsCount: payload.items.length,
      },
    };
  },

  async deliverSale(id: string): Promise<void> {
    await request<any>(`/inventory/sales/${id}/deliver`, { method: 'POST' });
    invalidatePendingRequisitionsCache();
  },

  // Deposit / Installment Payments (/inventory/sales/:id/payments)
  async listSalePayments(saleId: string): Promise<SalePaymentSummary> {
    const res = await request<any>(`/inventory/sales/${saleId}/payments`);
    const rawList: any[] = Array.isArray(res?.payments)
      ? res.payments
      : Array.isArray(res)
        ? res
        : [];
    const payments: SalePaymentRecord[] = rawList.map((p: any) => ({
      id: String(p.id),
      saleId: String(p.saleId ?? p.sale_id ?? saleId),
      roundNo: Number(p.roundNo ?? p.round_no ?? 0),
      receiptNo: p.receiptNo ?? p.receipt_no ?? null,
      amount: String(p.amount ?? '0.00'),
      paymentMethod: (p.paymentMethod ?? p.payment_method ?? 'transfer') as 'cash' | 'transfer' | 'credit',
      cardFeeAmount: String(p.cardFeeAmount ?? p.card_fee_amount ?? '0.00'),
      amountReceived: String(p.amountReceived ?? p.amount_received ?? p.amount ?? '0.00'),
      paidAt: String(p.paidAt ?? p.paid_at ?? p.createdAt ?? p.created_at ?? new Date().toISOString()),
      reference: p.reference ?? null,
      note: p.note ?? p.remark ?? null,
      receivedByName:
        formatUserDisplayName(p.receivedByName ?? p.received_by_name, p.receivedByNickname) ||
        p.receivedByName ||
        null,
      reversesPaymentId: p.reversesPaymentId ?? p.reverses_payment_id ?? null,
    }));

    const summary = res?.summary ?? {};
    const activeCount =
      summary.paymentCount !== undefined && summary.paymentCount !== null
        ? Number(summary.paymentCount)
        : payments.filter((p) => !p.reversesPaymentId && Number(p.amount) > 0).length;

    return {
      invoiceTotal: String(summary.netTotal ?? summary.invoiceTotal ?? summary.grandTotal ?? '0.00'),
      paidTotal: String(summary.paidTotal ?? '0.00'),
      balanceDue: String(summary.balanceDue ?? '0.00'),
      paymentStatus: (summary.paymentStatus ?? 'unpaid') as SalePaymentStatus,
      roundsUsed: activeCount,
      maxRounds: 5,
      payments,
    };
  },

  async recordSalePayment(
    saleId: string,
    payload: RecordSalePaymentPayload,
  ): Promise<SalePaymentRecord> {
    const body: Record<string, unknown> = {
      amount: Number(payload.amount),
      paymentMethod: payload.paymentMethod,
    };
    if (payload.paidAt?.trim()) body.paidAt = payload.paidAt.trim();
    if (payload.reference?.trim()) body.reference = payload.reference.trim();
    if (payload.note?.trim()) body.note = payload.note.trim();

    const res = await request<any>(`/inventory/sales/${saleId}/payments`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
    const p = res?.payment ?? res;
    return {
      id: String(p?.id ?? ''),
      saleId: String(p?.saleId ?? p?.sale_id ?? saleId),
      roundNo: Number(p?.roundNo ?? p?.round_no ?? 1),
      receiptNo: p?.receiptNo ?? p?.receipt_no ?? null,
      amount: String(p?.amount ?? payload.amount.toFixed(2)),
      paymentMethod: (p?.paymentMethod ?? p?.payment_method ?? payload.paymentMethod) as
        | 'cash'
        | 'transfer'
        | 'credit',
      cardFeeAmount: String(p?.cardFeeAmount ?? p?.card_fee_amount ?? '0.00'),
      amountReceived: String(p?.amountReceived ?? p?.amount_received ?? payload.amount.toFixed(2)),
      paidAt: String(p?.paidAt ?? p?.paid_at ?? p?.createdAt ?? new Date().toISOString()),
      reference: p?.reference ?? payload.reference ?? null,
      note: p?.note ?? payload.note ?? null,
      receivedByName:
        formatUserDisplayName(p?.receivedByName, p?.receivedByNickname) || p?.receivedByName || null,
      reversesPaymentId: p?.reversesPaymentId ?? p?.reverses_payment_id ?? null,
    };
  },

  async reverseSalePayment(saleId: string, paymentId: string, remark?: string): Promise<void> {
    await request<any>(`/inventory/sales/${saleId}/payments/${paymentId}/reverse`, {
      method: 'POST',
      ...(remark && remark.trim() ? { body: JSON.stringify({ remark: remark.trim() }) } : {}),
    });
  },

  // Dashboard & Movement History
  async getDashboardStats(): Promise<DashboardStats> {
    try {
      const [itemsRes, balancesRes, rawLedger, lotsRes, adjustmentsRes] = await Promise.all([
        request<any>('/inventory/items').catch(() => []),
        request<any>('/inventory/stock-balances'),
        fetchAllLedgerEntries().catch(() => []),
        request<any>('/inventory/item-lots').catch(() => []),
        request<any>('/inventory/stock-adjustments').catch(() => []),
      ]);

      const rawItems: any[] = Array.isArray(itemsRes) ? itemsRes : (itemsRes?.value || itemsRes?.data || []);
      const parts: any[] = Array.isArray(balancesRes) ? balancesRes : (balancesRes?.value || []);
      const rawLots: any[] = Array.isArray(lotsRes) ? lotsRes : (lotsRes?.value || lotsRes?.data || []);
      const adjustments: any[] = Array.isArray(adjustmentsRes) ? adjustmentsRes : (adjustmentsRes?.value || []);

      const itemMetaById = new Map<string, any>();
      for (const it of rawItems) {
        if (it?.id) itemMetaById.set(it.id, it);
      }

      // v231: Only count active items and compare available stock (net of reservations) against each item's reorderPoint
      const activeParts = parts.filter((p: any) => {
        const meta = itemMetaById.get(p.partId);
        return !meta || meta.isActive !== false;
      });
      const totalParts = activeParts.length;
      const outOfStockParts = activeParts.filter((p: any) => Number(p.available ?? p.balance) <= 0);
      const lowStockParts = activeParts.filter((p: any) => {
        const qty = Number(p.available ?? p.balance);
        const meta = itemMetaById.get(p.partId);
        const rp = meta?.reorderPoint !== undefined && meta?.reorderPoint !== null ? Number(meta.reorderPoint) : 5;
        return qty > 0 && rp > 0 && qty <= rp;
      });
      const normalStockCount = Math.max(0, totalParts - outOfStockParts.length - lowStockParts.length);

      const pendingAdjustments = adjustments.filter(
        (a: any) => a.status === 'pending' || a.status === 'draft',
      ).length;

      const enrichedMovements = enrichLedgerEntries(rawLedger, rawItems, rawLots);
      const recentMovements = enrichedMovements.slice(0, 10);

      // 1) Daily movements (last 7 days)
      const now = new Date();
      const dailyBuckets = new Map<string, { date: string; label: string; receipts: number; issues: number; adjustments: number }>();
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
        const key = toLocalDateKey(d);
        const label = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
        dailyBuckets.set(key, { date: key, label, receipts: 0, issues: 0, adjustments: 0 });
      }

      // 2) Monthly movements (last 12 months)
      const monthlyBuckets = new Map<string, { month: string; label: string; receipts: number; issues: number; adjustments: number }>();
      for (let i = 11; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = toLocalMonthKey(d);
        monthlyBuckets.set(key, { month: key, label: key, receipts: 0, issues: 0, adjustments: 0 });
      }

      // 3) Fast-moving items aggregation
      const outflowByPart = new Map<string, number>();
      const totalVolumeByPart = new Map<string, number>();

      for (const m of enrichedMovements) {
        const dt = new Date(m.createdAt);
        if (Number.isNaN(dt.getTime())) continue;

        const qty = Number(m.quantity || 0);
        const absQty = Math.abs(qty);
        const dKey = toLocalDateKey(dt);
        const mKey = toLocalMonthKey(dt);

        const dayBucket = dailyBuckets.get(dKey);
        if (dayBucket) {
          if (qty > 0) dayBucket.receipts += qty;
          else if (qty < 0) dayBucket.issues += absQty;
          if (m.movementType === 'adjustment') dayBucket.adjustments += absQty;
        }

        const monthBucket = monthlyBuckets.get(mKey);
        if (monthBucket) {
          if (qty > 0) monthBucket.receipts += qty;
          else if (qty < 0) monthBucket.issues += absQty;
          if (m.movementType === 'adjustment') monthBucket.adjustments += absQty;
        }

        if (m.itemId) {
          totalVolumeByPart.set(m.itemId, (totalVolumeByPart.get(m.itemId) ?? 0) + absQty);
          if (qty < 0) {
            outflowByPart.set(m.itemId, (outflowByPart.get(m.itemId) ?? 0) + absQty);
          }
        }
      }

      const itemMap = new Map<string, any>();
      for (const item of rawItems) {
        if (item?.id) itemMap.set(item.id, item);
      }

      const balanceMap = new Map<string, number>();
      let totalOnHandQty = 0;
      let stockedItemCount = 0;
      for (const p of parts) {
        const qty = Number(p.balance ?? 0);
        balanceMap.set(p.partId, qty);
        totalOnHandQty += qty;
        if (qty > 0) stockedItemCount += 1;
      }

      // Prefer outflow movements for fast-moving ranking; fall back to total movement volume if no outflow yet
      const rankingMap = outflowByPart.size > 0 ? outflowByPart : totalVolumeByPart;
      const topFastMovingItems = Array.from(rankingMap.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([partId, totalQuantity]) => {
          const item = itemMap.get(partId);
          return {
            id: partId,
            partName: item?.description || 'Unknown Item',
            partNo: item?.partCode || item?.stockCode || null,
            unitAbbreviation: item?.unitAbbreviation || item?.unit || null,
            totalQuantity: Number(totalQuantity.toFixed(3)),
            remainingStock: Number((balanceMap.get(partId) ?? 0).toFixed(3)),
          };
        });

      // 4) Warehouse distribution (single central warehouse in EMS)
      const warehouseDistribution = [
        {
          id: 'default',
          name: 'Main Warehouse',
          code: 'MAIN',
          itemCount: stockedItemCount,
          totalQuantity: Number(totalOnHandQty.toFixed(3)),
        },
      ];

      // 5) Category distribution
      const catStats = new Map<string, { categoryName: string; itemCount: number; totalQuantity: number }>();
      for (const item of rawItems) {
        const catName = item?.categoryName || 'Uncategorized';
        const qty = balanceMap.get(item.id) ?? 0;
        const existing = catStats.get(catName) ?? { categoryName: catName, itemCount: 0, totalQuantity: 0 };
        existing.itemCount += 1;
        existing.totalQuantity = Number((existing.totalQuantity + qty).toFixed(3));
        catStats.set(catName, existing);
      }
      const categoryDistribution = Array.from(catStats.values()).sort(
        (a, b) => b.totalQuantity - a.totalQuantity || b.itemCount - a.itemCount,
      );

      return {
        totalItems: totalParts,
        pendingAdjustments,
        lowStockItems: lowStockParts.length,
        outOfStockItems: outOfStockParts.length,
        normalStockItems: normalStockCount,
        recentMovements,
        dailyMovements: Array.from(dailyBuckets.values()),
        monthlyMovements: Array.from(monthlyBuckets.values()),
        topFastMovingItems,
        warehouseDistribution,
        categoryDistribution,
      };
    } catch {
      return {
        totalItems: 0,
        pendingAdjustments: 0,
        lowStockItems: 0,
        outOfStockItems: 0,
        normalStockItems: 0,
        recentMovements: [],
        dailyMovements: [],
        monthlyMovements: [],
        topFastMovingItems: [],
        warehouseDistribution: [],
        categoryDistribution: [],
      };
    }
  },

  async getStockMovements(params?: {
    itemId?: string;
    warehouseId?: string;
    movementType?: string;
    q?: string;
    startDate?: string;
    endDate?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ movements: StockMovementItem[]; total: number }> {
    try {
      const [rawLedger, itemsRes, lotsRes] = await Promise.all([
        fetchAllLedgerEntries(params?.itemId),
        request<any>('/inventory/items').catch(() => []),
        request<any>(params?.itemId ? `/inventory/item-lots?partId=${encodeURIComponent(params.itemId)}` : '/inventory/item-lots').catch(() => []),
      ]);

      const rawItems: any[] = Array.isArray(itemsRes) ? itemsRes : (itemsRes?.value || itemsRes?.data || []);
      const rawLots: any[] = Array.isArray(lotsRes) ? lotsRes : (lotsRes?.value || lotsRes?.data || []);
      let movements = enrichLedgerEntries(rawLedger, rawItems, rawLots);

      // Filter by warehouse
      if (params?.warehouseId && params.warehouseId !== 'default') {
        movements = movements.filter((m) => m.warehouseId === params.warehouseId);
      }

      // Filter by movement type (map UI 'issue' -> EMS 'requisition')
      if (params?.movementType && params.movementType !== 'all') {
        const targetType = params.movementType;
        if (targetType === 'issue') {
          movements = movements.filter((m) => m.movementType === 'issue' || m.movementType === 'requisition');
        } else if (targetType === 'return') {
          movements = movements.filter((m) => m.movementType === 'return' || m.movementType === 'sales_return');
        } else {
          movements = movements.filter((m) => m.movementType === targetType);
        }
      }

      // Filter by date range (treat bare YYYY-MM-DD strings as local time, not UTC)
      const dateOnlyRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (params?.startDate) {
        const startStr = dateOnlyRegex.test(params.startDate)
          ? `${params.startDate}T00:00:00`
          : params.startDate;
        const startTs = new Date(startStr).getTime();
        if (!Number.isNaN(startTs)) {
          movements = movements.filter((m) => new Date(m.createdAt).getTime() >= startTs);
        }
      }
      if (params?.endDate) {
        const endStr = dateOnlyRegex.test(params.endDate)
          ? `${params.endDate}T23:59:59.999`
          : params.endDate;
        const endTs = new Date(endStr).getTime();
        if (!Number.isNaN(endTs)) {
          movements = movements.filter((m) => new Date(m.createdAt).getTime() <= endTs);
        }
      }

      // Filter by search query (item name, part no, category, performer, notes, ref)
      if (params?.q && params.q.trim() !== '') {
        const qLower = params.q.trim().toLowerCase();
        movements = movements.filter((m) =>
          (m.partName && m.partName.toLowerCase().includes(qLower)) ||
          (m.partNo && m.partNo.toLowerCase().includes(qLower)) ||
          (m.categoryName && m.categoryName.toLowerCase().includes(qLower)) ||
          (m.performerName && m.performerName.toLowerCase().includes(qLower)) ||
          (m.notes && m.notes.toLowerCase().includes(qLower)) ||
          (m.referenceType && m.referenceType.toLowerCase().includes(qLower)) ||
          (m.referenceId && m.referenceId.toLowerCase().includes(qLower)),
        );
      }

      const total = movements.length;
      const offset = params?.offset ?? 0;
      const limit = params?.limit ?? 25;
      const paginated = movements.slice(offset, offset + limit);

      return {
        movements: paginated,
        total,
      };
    } catch {
      return { movements: [], total: 0 };
    }
  },

  async downloadStockExcel(params?: {
    q?: string;
    companyId?: string;
    categoryId?: string;
    brandId?: string;
    returnPolicy?: string;
    stockStatus?: string;
    activeStatus?: 'active' | 'inactive' | 'all';
  }): Promise<void> {
    const res = await this.searchProducts({
      q: params?.q,
      companyId: params?.companyId,
      categoryId: params?.categoryId,
      brandId: params?.brandId,
      returnPolicy: params?.returnPolicy,
      stockStatus: params?.stockStatus,
      status: params?.activeStatus ?? 'active',
      limit: 5000,
      offset: 0,
    });

    const isEn = typeof window !== 'undefined' && localStorage.getItem('cirrus_app_lang') === 'en';
    const ymd = toLocalDateKey(new Date()).replace(/-/g, '');
    const statusSuffix = params?.stockStatus && params.stockStatus !== 'all' ? `_${params.stockStatus}` : '';
    const filename = `cirrus_marine_stock${statusSuffix}_${ymd}.xlsx`;
    exportProductsToXlsx(res.items, filename, isEn);
  },

  // Stock Adjustments
  async searchAdjustmentLots(
    search?: string,
    options?: { includeEmpty?: boolean },
  ): Promise<AdjustmentLotOption[]> {
    const q = new URLSearchParams();
    q.set('page', '1');
    q.set('limit', '100');
    if (search && search.trim()) {
      q.set('search', search.trim());
    }
    const res = await request<any>(`/inventory/stock-adjustments/lot-lines-search?${q.toString()}`);
    const list: any[] = Array.isArray(res) ? res : (res?.data || res?.value || []);
    return list
      .filter((r: any) => options?.includeEmpty || Number(r.remainingQuantity || 0) > 0)
      .map((r: any) => ({
        lotLineId: String(r.lotLineId || `${r.lotId}:${r.partId}`),
        lotId: String(r.lotId),
        lotNo: String(r.lotNo || ''),
        partId: String(r.partId),
        stockCode: String(r.stockCode || ''),
        description: String(r.description || ''),
        remainingQuantity: String(r.remainingQuantity || '0'),
      }));
  },

  async listAdjustments(_q?: string): Promise<StockAdjustmentListItem[]> {
    try {
      const res = await request<any>('/inventory/stock-adjustments');
      const list: any[] = Array.isArray(res) ? res : (res?.value || []);
      return list.map((a: any) => ({
        id: a.id,
        adjustmentNo: a.adjustmentNo || `ADJ-${String(a.id).slice(0, 8).toUpperCase()}`,
        direction:
          String(a.direction || 'decrease').toLowerCase() === 'increase'
            ? 'increase'
            : 'decrease',
        status: a.status || 'pending',
        reason: a.reason,
        createdAt: a.createdAt,
        creatorName: a.createdByName || 'พนักงาน',
      }));
    } catch {
      return [];
    }
  },

  async createAdjustmentDraft(
    reason: string,
    lines: Array<{
      itemId: string;
      lotId?: string;
      warehouseId?: string;
      locationId?: string;
      quantityToRemove?: string;
      quantityAfter?: string;
    }>,
    direction: StockAdjustmentDirection = 'decrease',
  ): Promise<{ id: string; adjustmentNo: string }> {
    const res = await request<any>('/inventory/stock-adjustments', {
      method: 'POST',
      body: JSON.stringify({
        reason,
        direction,
        lines: lines.map((l) => ({
          partId: l.itemId,
          lotId: l.lotId || l.locationId || '',
          quantity: Number(l.quantityToRemove ?? l.quantityAfter ?? 1),
        })),
      }),
    });

    const adjObj = res?.adjustment ?? res;
    const adjId = String(adjObj?.id || '');
    if (!adjId) {
      throw new Error('ไม่สามารถอ่านรหัสใบปรับยอดจากเซิร์ฟเวอร์ได้');
    }

    return {
      id: adjId,
      adjustmentNo: adjObj?.adjustmentNo || `ADJ-${adjId.slice(0, 8).toUpperCase()}`,
    };
  },

  async getAdjustmentDetail(adjustmentId: string): Promise<StockAdjustmentDetail> {
    const res = await request<any>(`/inventory/stock-adjustments/${adjustmentId}`);
    const direction: StockAdjustmentDirection =
      String(res.direction || 'decrease').toLowerCase() === 'increase'
        ? 'increase'
        : 'decrease';
    return {
      id: res.id,
      adjustmentNo: res.adjustmentNo || `ADJ-${String(res.id).slice(0, 8).toUpperCase()}`,
      direction,
      status: res.status || 'pending',
      reason: res.reason,
      createdBy: res.createdBy ?? null,
      adjustedBy: res.createdByName || 'พนักงาน',
      approvedBy:
        formatUserDisplayName(res.reviewedByName, res.reviewedByNickname) ||
        res.approvedByName ||
        null,
      createdAt: res.createdAt,
      lines: (res.lines || []).map((l: any) => {
        const qtyStr = String(l.quantity ?? '0');
        return {
          id: l.id,
          itemId: l.partId,
          partName: l.description || '',
          partNo: l.stockCode || '',
          warehouseName: 'Main Warehouse',
          locationName: l.lotNo || 'DEFAULT',
          lotNo: l.lotNo || null,
          quantityRemoved: qtyStr,
          quantityBefore: '0',
          quantityAfter: direction === 'increase' ? `+${qtyStr}` : `-${qtyStr}`,
        };
      }),
    };
  },

  async updateAdjustmentLine(
    _adjustmentId: string,
    _lineId: string,
    _quantityAfter: string,
  ): Promise<void> {
    // Lines are reserved upon creation on EMS API; use reject + recreate instead
  },

  async approveAdjustment(adjustmentId: string): Promise<boolean> {
    await request<any>(`/inventory/stock-adjustments/${adjustmentId}/approve`, {
      method: 'POST',
    });
    return true;
  },

  async rejectAdjustment(adjustmentId: string): Promise<boolean> {
    await request<any>(`/inventory/stock-adjustments/${adjustmentId}/reject`, {
      method: 'POST',
    });
    return true;
  },

  // Alerts (v234 — /inventory/low-stock-alerts/*, requires inventory.alerts.manage)
  async getLowStockAlertStatus(): Promise<Record<string, unknown> | null> {
    return request<Record<string, unknown>>('/inventory/low-stock-alerts/status');
  },

  async getLowStockAlertItems(): Promise<LowStockAlertItem[]> {
    const res = await request<any>('/inventory/low-stock-alerts/items');
    if (Array.isArray(res)) return res;
    return res?.items || res?.data || [];
  },

  async getLowStockAlertRecipients(): Promise<LowStockAlertRecipient[]> {
    const res = await request<any>('/inventory/low-stock-alerts/recipients');
    if (Array.isArray(res)) return res;
    return res?.recipients || res?.items || res?.data || [];
  },

  async addLowStockAlertRecipient(email: string): Promise<LowStockAlertRecipient> {
    return request<LowStockAlertRecipient>('/inventory/low-stock-alerts/recipients', {
      method: 'POST',
      body: JSON.stringify({ email: email.trim().toLowerCase() }),
    });
  },

  async updateLowStockAlertRecipient(id: string, isActive: boolean): Promise<LowStockAlertRecipient> {
    return request<LowStockAlertRecipient>(`/inventory/low-stock-alerts/recipients/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    });
  },

  async deleteLowStockAlertRecipient(id: string): Promise<void> {
    await request<void>(`/inventory/low-stock-alerts/recipients/${id}`, {
      method: 'DELETE',
    });
  },

  async getLowStockAlertSettings(): Promise<LowStockAlertSettings> {
    return request<LowStockAlertSettings>('/inventory/low-stock-alerts/settings');
  },

  async updateLowStockAlertSettings(payload: {
    isEnabled?: boolean;
    intervalValue?: number;
    intervalUnit?: LowStockAlertIntervalUnit;
  }): Promise<LowStockAlertSettings> {
    return request<LowStockAlertSettings>('/inventory/low-stock-alerts/settings', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  async getAlertHistory(limit = 50, offset = 0): Promise<{ items: AlertHistoryItem[] }> {
    const q = new URLSearchParams();
    if (limit) q.set('limit', String(limit));
    if (offset) q.set('offset', String(offset));
    const [res, rawItems, rawBalances] = await Promise.all([
      request<any>(`/inventory/low-stock-alerts/logs?${q.toString()}`),
      request<any[]>('/inventory/items').catch(() => []),
      request<any[]>('/inventory/stock-balances').catch(() => []),
    ]);
    const rawList: any[] = Array.isArray(res)
      ? res
      : res?.logs || res?.items || res?.data || [];

    const itemsArr: any[] = Array.isArray(rawItems) ? rawItems : (rawItems as any)?.data || (rawItems as any)?.items || [];
    const itemMap = new Map<string, any>();
    for (const it of itemsArr) {
      if (it?.id) itemMap.set(String(it.id), it);
    }
    const balArr: any[] = Array.isArray(rawBalances) ? rawBalances : (rawBalances as any)?.data || (rawBalances as any)?.items || [];
    const balMap = new Map<string, any>();
    for (const b of balArr) {
      const k = b?.partId || b?.itemId || b?.id;
      if (k) balMap.set(String(k), b);
    }

    const isEn = typeof window !== 'undefined' && localStorage.getItem('cirrus_app_lang') === 'en';

    const items: AlertHistoryItem[] = rawList.map((row: any, idx: number) => {
      const statusRaw = String(row.deliveryStatus || row.status || 'sent').toLowerCase();
      const deliveryStatus: AlertHistoryItem['deliveryStatus'] =
        statusRaw === 'sent' || statusRaw === 'success' || statusRaw === 'delivered'
          ? 'sent'
          : statusRaw === 'pending' || statusRaw === 'queued'
            ? 'pending'
            : 'failed';

      const itemId = String(row.itemId || row.partId || '');
      const master = itemId ? itemMap.get(itemId) : null;
      const bal = itemId ? balMap.get(itemId) : null;
      const triggerLabel =
        row.alertType === 'manual'
          ? isEn ? 'Manual Trigger' : 'ส่งด้วยมือ (Manual)'
          : row.alertType === 'scheduled'
          ? isEn ? 'Scheduled Alert' : 'ส่งอัตโนมัติ (Scheduled)'
          : isEn ? 'Email Recipient' : 'ผู้รับแจ้งเตือน';

      return {
        id: String(row.id || `alert-log-${idx}`),
        eventId: String(row.eventId || row.episodeId || row.id || `evt-${idx}`),
        itemId,
        partName: String(
          row.partName ||
            row.description ||
            row.itemName ||
            master?.description ||
            (isEn ? 'Low-Stock Report' : 'รายงานสต็อกต่ำ'),
        ),
        partNo: String(
          row.partNo ||
            row.partCode ||
            row.stockCode ||
            master?.partCode ||
            master?.stockCode ||
            'LOW-STOCK',
        ),
        warehouseId: String(row.warehouseId || ''),
        warehouseName: String(row.warehouseName || 'Main Warehouse'),
        quantityOnHand: String(
          row.quantityOnHand ??
            row.available ??
            row.balance ??
            bal?.available ??
            bal?.balance ??
            '-',
        ),
        reorderPoint: String(
          row.reorderPoint ??
            row.threshold ??
            (master?.reorderPoint !== undefined && master?.reorderPoint !== null
              ? Number(master.reorderPoint)
              : '-'),
        ),
        recipientUserId: String(row.recipientUserId || row.userId || ''),
        recipientName: String(row.recipientName || row.recipient || row.triggeredByName || triggerLabel),
        recipientEmail: String(
          row.recipientEmail ||
            row.toEmail ||
            (Array.isArray(row.recipients) ? row.recipients.join(', ') : row.recipients || '-'),
        ),
        deliveryStatus,
        attemptCount: Number(row.attemptCount ?? 1),
        lastError: row.lastError || row.errorMessage || null,
        detectedAt: String(row.detectedAt || row.sentAt || row.createdAt || new Date().toISOString()),
        sentAt: row.sentAt ? String(row.sentAt) : null,
      };
    });

    return { items };
  },

  async triggerAlertCheck(force = false): Promise<{ message: string; result: unknown }> {
    const res = await request<any>('/inventory/low-stock-alerts/send', {
      method: 'POST',
      body: JSON.stringify({ force }),
    });
    const isEn = typeof window !== 'undefined' && localStorage.getItem('cirrus_app_lang') === 'en';
    const fallbackMsg = isEn
      ? 'Low-stock email alert sent successfully.'
      : 'ส่งอีเมลแจ้งเตือนสต็อกต่ำเรียบร้อยแล้ว';
    return {
      message: String(res?.message || fallbackMsg),
      result: res,
    };
  },

  // Notifications (merges real /overview/notifications + live inventory Smart Alerts)
  async getNotifications(limit = 30): Promise<{ notifications: AppNotification[]; unreadCount: number }> {
    const isEn = typeof window !== 'undefined' && localStorage.getItem('cirrus_app_lang') === 'en';
    const readIds = getLocalReadNotificationIds();
    const currentUserId = cachedCurrentUser?.userId || 'current';
    const nowIso = new Date().toISOString();

    const [serverNotifRes, itemsRes, balancesRes, adjustmentsRes, reqsRes, retsRes, salesRes] = await Promise.allSettled([
      request<any[]>('/overview/notifications'),
      request<any[]>('/inventory/items'),
      request<any[]>('/inventory/stock-balances'),
      request<any[]>('/inventory/stock-adjustments'),
      request<any[]>('/inventory/requisitions'),
      request<any[]>('/inventory/returns'),
      request<any[]>('/inventory/sales'),
    ]);

    const smartAlerts: AppNotification[] = [];

    // 0. Live Pending Inventory Requests Alerts (Requisitions / Returns / Sales)
    const pendingReqs =
      reqsRes.status === 'fulfilled' && Array.isArray(reqsRes.value)
        ? reqsRes.value.filter((r: any) => String(r.status).toLowerCase() === 'pending')
        : [];
    const pendingRets =
      retsRes.status === 'fulfilled' && Array.isArray(retsRes.value)
        ? retsRes.value.filter((r: any) => String(r.status).toLowerCase() === 'pending')
        : [];
    const pendingSales =
      salesRes.status === 'fulfilled' && Array.isArray(salesRes.value)
        ? salesRes.value.filter((r: any) => String(r.status).toLowerCase() === 'pending')
        : [];

    if (pendingReqs.length > 0) {
      const fingerprint = pendingReqs.map((r: any) => r.id).sort().join(',');
      const id = `smart:pending-reqs:${fingerprint}`;
      const preview = pendingReqs
        .slice(0, 3)
        .map(
          (r: any) =>
            formatUserDisplayName(r.requestedByName, r.requestedByNickname) ||
            r.borrowerName ||
            `REQ-${String(r.id).slice(0, 6).toUpperCase()}`,
        )
        .join(', ');
      const extra = pendingReqs.length > 3
        ? isEn
          ? ` and ${pendingReqs.length - 3} more`
          : ` และอีก ${pendingReqs.length - 3} ใบ`
        : '';
      smartAlerts.push({
        id,
        userId: currentUserId,
        moduleId: 'inventory',
        title: isEn
          ? `Pending Requisitions (${pendingReqs.length})`
          : `คำขอเบิกอะไหล่รออนุมัติ (${pendingReqs.length} รายการ)`,
        message: isEn
          ? `From ${preview}${extra} — click to review and approve issue`
          : `จาก ${preview}${extra} — กดเพื่อตรวจสอบและอนุมัติจ่ายของ`,
        type: 'reminder',
        isRead: readIds.has(id),
        link: '/requests?status=pending',
        createdAt: pendingReqs[0]?.createdAt || nowIso,
      });
    }

    if (pendingRets.length > 0) {
      const fingerprint = pendingRets.map((r: any) => r.id).sort().join(',');
      const id = `smart:pending-rets:${fingerprint}`;
      const preview = pendingRets
        .slice(0, 3)
        .map(
          (r: any) =>
            formatUserDisplayName(r.returnedByName, r.returnedByNickname) ||
            r.returnerName ||
            `RET-${String(r.id).slice(0, 6).toUpperCase()}`,
        )
        .join(', ');
      const extra = pendingRets.length > 3
        ? isEn
          ? ` and ${pendingRets.length - 3} more`
          : ` และอีก ${pendingRets.length - 3} ใบ`
        : '';
      smartAlerts.push({
        id,
        userId: currentUserId,
        moduleId: 'inventory',
        title: isEn
          ? `Pending Return Requests (${pendingRets.length})`
          : `คำขอคืนพัสดุรออนุมัติ (${pendingRets.length} รายการ)`,
        message: isEn
          ? `From ${preview}${extra} — click to review and approve return`
          : `จาก ${preview}${extra} — กดเพื่อตรวจสอบและอนุมัติรับคืน`,
        type: 'reminder',
        isRead: readIds.has(id),
        link: '/requests?status=pending',
        createdAt: pendingRets[0]?.createdAt || nowIso,
      });
    }

    if (pendingSales.length > 0) {
      const fingerprint = pendingSales.map((r: any) => r.id).sort().join(',');
      const id = `smart:pending-sales:${fingerprint}`;
      const preview = pendingSales
        .slice(0, 3)
        .map((r: any) => r.customerName || r.createdByName || `SAL-${String(r.id).slice(0, 6).toUpperCase()}`)
        .join(', ');
      const extra = pendingSales.length > 3
        ? isEn
          ? ` and ${pendingSales.length - 3} more`
          : ` และอีก ${pendingSales.length - 3} ใบ`
        : '';
      smartAlerts.push({
        id,
        userId: currentUserId,
        moduleId: 'inventory',
        title: isEn
          ? `Pending Sales Requests (${pendingSales.length})`
          : `คำขอขายสินค้ารออนุมัติ (${pendingSales.length} รายการ)`,
        message: isEn
          ? `From ${preview}${extra} — click to review and approve sale`
          : `จาก ${preview}${extra} — กดเพื่อตรวจสอบและอนุมัติรายการขาย`,
        type: 'reminder',
        isRead: readIds.has(id),
        link: '/requests?status=pending',
        createdAt: pendingSales[0]?.createdAt || nowIso,
      });
    }

    // 0.5. Live Overdue & Due-Today Borrowed Requisitions Smart Alerts (v232 expectedReturnDate)
    const approvedReqsWithDue =
      reqsRes.status === 'fulfilled' && Array.isArray(reqsRes.value)
        ? reqsRes.value.filter(
            (r: any) =>
              String(r.status).toLowerCase() === 'approved' &&
              Boolean(r.expectedReturnDate) &&
              computeReturnDateStatus(r.expectedReturnDate).daysDiff >= 0,
          )
        : [];

    if (approvedReqsWithDue.length > 0) {
      try {
        const pendingRetRes = await this.getPendingRequisitions();
        const unreturnedReqs = pendingRetRes.requisitions;
        const overdueReqs = unreturnedReqs.filter((r) => r.expectedReturnDate && r.isOverdue);
        const dueTodayReqs = unreturnedReqs.filter(
          (r) => r.expectedReturnDate && !r.isOverdue && r.daysDiff === 0,
        );

        if (overdueReqs.length > 0) {
          const fingerprint = overdueReqs.map((r) => r.id).sort().join(',');
          const id = `smart:overdue-returns:${fingerprint}`;
          const preview = overdueReqs
            .slice(0, 3)
            .map((r) =>
              isEn
                ? `${r.requisitionNo} (${r.borrowerName}, ${r.daysDiff}d overdue)`
                : `${r.requisitionNo} (${r.borrowerName}, เกิน ${r.daysDiff} วัน)`,
            )
            .join(', ');
          const extra = overdueReqs.length > 3
            ? isEn
              ? ` and ${overdueReqs.length - 3} more`
              : ` และอีก ${overdueReqs.length - 3} ใบ`
            : '';
          smartAlerts.push({
            id,
            userId: currentUserId,
            moduleId: 'inventory',
            title: isEn
              ? `Overdue Borrowed Returns (${overdueReqs.length})`
              : `พัสดุยืมเกินกำหนดคืน (${overdueReqs.length} ใบ)`,
            message: isEn
              ? `${preview}${extra} — click to review and follow up`
              : `${preview}${extra} — กดเพื่อตรวจสอบและติดตามรับคืน`,
            type: 'error',
            isRead: readIds.has(id),
            link: '/requests?status=approved',
            createdAt: overdueReqs[0]?.createdAt || nowIso,
          });
        }

        if (dueTodayReqs.length > 0) {
          const fingerprint = dueTodayReqs.map((r) => r.id).sort().join(',');
          const id = `smart:due-today-returns:${fingerprint}`;
          const preview = dueTodayReqs
            .slice(0, 3)
            .map((r) => `${r.requisitionNo} (${r.borrowerName})`)
            .join(', ');
          const extra = dueTodayReqs.length > 3
            ? isEn
              ? ` and ${dueTodayReqs.length - 3} more`
              : ` และอีก ${dueTodayReqs.length - 3} ใบ`
            : '';
          smartAlerts.push({
            id,
            userId: currentUserId,
            moduleId: 'inventory',
            title: isEn
              ? `Borrowed Returns Due Today (${dueTodayReqs.length})`
              : `พัสดุยืมครบกำหนดคืนวันนี้ (${dueTodayReqs.length} ใบ)`,
            message: isEn
              ? `${preview}${extra} — due for return today`
              : `${preview}${extra} — ครบกำหนดส่งคืนภายในวันนี้`,
            type: 'warning',
            isRead: readIds.has(id),
            link: '/requests?status=approved',
            createdAt: dueTodayReqs[0]?.createdAt || nowIso,
          });
        }
      } catch {
        // Silently ignore if pending requisitions cannot be computed
      }
    }

    // 1. Live Stock Smart Alerts (Out of stock & Low stock <= 5)
    // Require BOTH items and stock-balances to succeed so a transient balance outage never triggers false out-of-stock alerts
    if (
      itemsRes.status === 'fulfilled' &&
      Array.isArray(itemsRes.value) &&
      balancesRes.status === 'fulfilled' &&
      Array.isArray(balancesRes.value)
    ) {
      const items = itemsRes.value;
      const balances = balancesRes.value;
      const balMap = new Map<string, number>();
      for (const b of balances) {
        const key = b.partId || b.itemId || b.id;
        if (key) {
          balMap.set(key, Number(b.available ?? b.balance ?? 0));
        }
      }

      const outOfStock: Array<{ id: string; name: string }> = [];
      const lowStock: Array<{ id: string; name: string; qty: number }> = [];

      for (const item of items) {
        if (item.isActive === false) continue;
        const qty = balMap.get(item.id) ?? 0;
        const rp = item.reorderPoint !== undefined && item.reorderPoint !== null ? Number(item.reorderPoint) : 5;
        const name = item.description || item.partCode || item.stockCode || 'สินค้า';
        if (qty <= 0) {
          outOfStock.push({ id: item.id, name });
        } else if (rp > 0 && qty <= rp) {
          lowStock.push({ id: item.id, name, qty });
        }
      }

      if (outOfStock.length > 0) {
        const fingerprint = outOfStock.map((x) => x.id).sort().join(',');
        const id = `smart:out-of-stock:${fingerprint}`;
        const preview = outOfStock.slice(0, 3).map((x) => x.name).join(', ');
        const extra = outOfStock.length > 3
          ? isEn
            ? ` and ${outOfStock.length - 3} more`
            : ` และอีก ${outOfStock.length - 3} รายการ`
          : '';
        smartAlerts.push({
          id,
          userId: currentUserId,
          moduleId: 'inventory',
          title: isEn
            ? `Out of Stock (${outOfStock.length} items)`
            : `สินค้าหมดสต็อก (${outOfStock.length} รายการ)`,
          message: isEn
            ? `${preview}${extra} — 0 on hand, please replenish stock`
            : `${preview}${extra} — ยอดคงเหลือ 0 ชิ้น กรุณารับสินค้าเข้าคลัง`,
          type: 'error',
          isRead: readIds.has(id),
          link: '/products?status=out_of_stock',
          createdAt: nowIso,
        });
      }

      if (lowStock.length > 0) {
        const fingerprint = lowStock.map((x) => `${x.id}:${x.qty}`).sort().join(',');
        const id = `smart:low-stock:${fingerprint}`;
        const preview = lowStock
          .slice(0, 3)
          .map((x) => (isEn ? `${x.name} (${x.qty} left)` : `${x.name} (เหลือ ${x.qty})`))
          .join(', ');
        const extra = lowStock.length > 3
          ? isEn
            ? ` and ${lowStock.length - 3} more`
            : ` และอีก ${lowStock.length - 3} รายการ`
          : '';
        smartAlerts.push({
          id,
          userId: currentUserId,
          moduleId: 'inventory',
          title: isEn
            ? `Low Stock Alert (${lowStock.length} items)`
            : `สินค้าใกล้หมดสต็อก (${lowStock.length} รายการ)`,
          message: isEn
            ? `${preview}${extra} — at or below reorder threshold`
            : `${preview}${extra} — ต่ำกว่าเกณฑ์เฝ้าระวัง`,
          type: 'warning',
          isRead: readIds.has(id),
          link: '/products?status=low_stock',
          createdAt: nowIso,
        });
      }
    }

    // 2. Live Pending Stock Adjustments Alert
    if (adjustmentsRes.status === 'fulfilled' && Array.isArray(adjustmentsRes.value)) {
      const pending = adjustmentsRes.value.filter(
        (a: any) => a.status === 'pending' || a.status === 'draft',
      );
      if (pending.length > 0) {
        const fingerprint = pending.map((a: any) => a.id).sort().join(',');
        const id = `smart:pending-adj:${fingerprint}`;
        const preview = pending
          .slice(0, 3)
          .map((a: any) => a.requestNumber || a.adjustmentNo || a.id.slice(0, 8))
          .join(', ');
        const extra = pending.length > 3
          ? isEn
            ? ` and ${pending.length - 3} more`
            : ` และอีก ${pending.length - 3} ใบ`
          : '';
        smartAlerts.push({
          id,
          userId: currentUserId,
          moduleId: 'inventory',
          title: isEn
            ? `Pending Stock Adjustments (${pending.length})`
            : `ใบปรับปรุงสต็อกรออนุมัติ (${pending.length} รายการ)`,
          message: isEn
            ? `Documents ${preview}${extra} awaiting review & approval`
            : `เอกสาร ${preview}${extra} รอการตรวจสอบและอนุมัติ`,
          type: 'reminder',
          isRead: readIds.has(id),
          link: '/adjustments?status=pending',
          createdAt: pending[0]?.createdAt || nowIso,
        });
      }
    }

    // 3. Real Server Notifications from GET /overview/notifications
    const serverAlerts: AppNotification[] = [];
    if (serverNotifRes.status === 'fulfilled' && Array.isArray(serverNotifRes.value)) {
      for (const n of serverNotifRes.value) {
        if (cachedCurrentUser?.userId && n.userId && n.userId !== cachedCurrentUser.userId) {
          continue;
        }
        serverAlerts.push({
          id: String(n.id),
          userId: String(n.userId || currentUserId),
          moduleId: n.moduleId ?? null,
          title: String(n.title || 'การแจ้งเตือนระบบ'),
          message: String(n.message || ''),
          type: normalizeNotificationType(n.type),
          isRead: Boolean(n.isRead) || readIds.has(String(n.id)),
          link: n.link ?? null,
          createdAt: n.createdAt || nowIso,
        });
      }
    }

    const merged = [...smartAlerts, ...serverAlerts].slice(0, limit);
    lastFetchedNotificationIds = merged.map((n) => n.id);
    const unreadCount = merged.filter((n) => !n.isRead).length;
    return { notifications: merged, unreadCount };
  },

  async getUnreadNotificationCount(): Promise<{ unreadCount: number }> {
    const res = await this.getNotifications(30);
    return { unreadCount: res.unreadCount };
  },

  async markNotificationAsRead(id: string): Promise<void> {
    const readIds = getLocalReadNotificationIds();
    readIds.add(id);
    saveLocalReadNotificationIds(readIds);

    // Sync real server notifications to EMS Backend (v233)
    if (!id.startsWith('smart:')) {
      try {
        await request<void>(`/overview/notifications/${encodeURIComponent(id)}/read`, {
          method: 'PATCH',
          body: '{}',
        });
      } catch {
        // Keep local read state if server call fails transiently
      }
    }
  },

  async markAllNotificationsAsRead(): Promise<void> {
    const readIds = getLocalReadNotificationIds();
    if (lastFetchedNotificationIds.length === 0) {
      const res = await this.getNotifications(30);
      res.notifications.forEach((n) => readIds.add(n.id));
    } else {
      lastFetchedNotificationIds.forEach((id) => readIds.add(id));
    }
    saveLocalReadNotificationIds(readIds);

    // Sync read-all state for server notifications to EMS Backend (v233)
    try {
      await request<void>('/overview/notifications/read-all', {
        method: 'PATCH',
        body: '{}',
      });
    } catch {
      // Keep local read state if server call fails transiently
    }
  },

  // Master Data CRUD (Brands, Categories, Units)
  async createBrand(payload: { name: string; abbreviation: string }): Promise<InventoryBrandItem> {
    const res = await request<any>('/inventory/brands', {
      method: 'POST',
      body: JSON.stringify({
        name: payload.name.trim(),
        abbreviation: payload.abbreviation.trim().toUpperCase(),
      }),
    });
    return { id: res.id, name: res.name, abbreviation: res.abbreviation || '' };
  },

  async updateBrand(
    id: string,
    payload: { name?: string; abbreviation?: string },
  ): Promise<InventoryBrandItem> {
    const body: Record<string, string> = {};
    if (payload.name !== undefined) body.name = payload.name.trim();
    if (payload.abbreviation !== undefined) body.abbreviation = payload.abbreviation.trim().toUpperCase();
    const res = await request<any>(`/inventory/brands/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
    return { id: res.id, name: res.name, abbreviation: res.abbreviation || '' };
  },

  async createCategory(payload: {
    name: string;
    abbreviation: string;
    code: string;
  }): Promise<InventoryCategoryItem> {
    const res = await request<any>('/inventory/item-categories', {
      method: 'POST',
      body: JSON.stringify({
        name: payload.name.trim(),
        abbreviation: payload.abbreviation.trim().toUpperCase(),
        code: payload.code.trim().toUpperCase(),
      }),
    });
    return {
      id: res.id,
      name: res.name,
      code: res.code || '',
      abbreviation: res.abbreviation || '',
    };
  },

  async updateCategory(
    id: string,
    payload: { name?: string; abbreviation?: string; code?: string },
  ): Promise<InventoryCategoryItem> {
    const body: Record<string, string> = {};
    if (payload.name !== undefined) body.name = payload.name.trim();
    if (payload.abbreviation !== undefined) body.abbreviation = payload.abbreviation.trim().toUpperCase();
    if (payload.code !== undefined) body.code = payload.code.trim().toUpperCase();
    const res = await request<any>(`/inventory/item-categories/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
    return {
      id: res.id,
      name: res.name,
      code: res.code || '',
      abbreviation: res.abbreviation || '',
    };
  },

  async updateUnit(
    id: string,
    payload: { name?: string; abbreviation?: string },
  ): Promise<InventoryUnitItem> {
    const body: Record<string, string> = {};
    if (payload.name !== undefined) body.name = payload.name.trim();
    if (payload.abbreviation !== undefined) body.abbreviation = payload.abbreviation.trim().toUpperCase();
    const res = await request<any>(`/inventory/units/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
    return {
      id: res.id,
      name: res.name,
      abbreviation: res.abbreviation || res.name,
    };
  },

  // Procurement Suppliers CRUD (/procurement/suppliers)
  async getSuppliers(): Promise<SupplierRecord[]> {
    const res = await request<any>('/procurement/suppliers');
    const list: any[] = Array.isArray(res) ? res : (res?.data || res?.value || []);
    return list.map((s: any) => mapSupplierRecord(s));
  },

  async createSupplier(payload: CreateSupplierPayload): Promise<SupplierRecord> {
    if (!cachedCurrentUser) {
      await this.getCurrentUser();
    }
    const createdBy = cachedCurrentUser?.userId;
    if (!createdBy) {
      throw new Error('กรุณาเข้าสู่ระบบใหม่อีกครั้งก่อนเพิ่มซัพพลายเออร์');
    }

    const body: Record<string, unknown> = {
      name: payload.name.trim(),
      createdBy,
    };
    if (payload.abbreviation?.trim()) body.abbreviation = payload.abbreviation.trim().toUpperCase();
    if (payload.contactName?.trim()) body.contactName = payload.contactName.trim();
    if (payload.email?.trim()) body.email = payload.email.trim();
    if (payload.phone?.trim()) body.phone = payload.phone.trim();
    if (payload.address?.trim()) body.address = payload.address.trim();
    if (payload.taxId?.trim()) body.taxId = payload.taxId.trim();
    if (payload.paymentTerms?.trim()) body.paymentTerms = payload.paymentTerms.trim();
    if (payload.notes?.trim()) body.notes = payload.notes.trim();
    if (payload.status) body.status = payload.status;
    if (payload.bankAccounts !== undefined) {
      body.bankAccounts = serializeSupplierBankAccounts(payload.bankAccounts);
    }
    if (payload.brandIds !== undefined) {
      body.brandIds = payload.brandIds;
    }

    const s = await request<any>('/procurement/suppliers', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    return mapSupplierRecord(s, payload.name.trim());
  },

  async updateSupplier(id: string, payload: UpdateSupplierPayload): Promise<SupplierRecord> {
    const body: Record<string, unknown> = {};
    if (payload.name !== undefined) body.name = payload.name.trim();
    if (payload.abbreviation !== undefined) body.abbreviation = payload.abbreviation.trim().toUpperCase() || null;
    if (payload.contactName !== undefined) body.contactName = payload.contactName.trim() || null;
    if (payload.email !== undefined) body.email = payload.email.trim() || null;
    if (payload.phone !== undefined) body.phone = payload.phone.trim() || null;
    if (payload.address !== undefined) body.address = payload.address.trim() || null;
    if (payload.taxId !== undefined) body.taxId = payload.taxId.trim() || null;
    if (payload.paymentTerms !== undefined) body.paymentTerms = payload.paymentTerms.trim() || null;
    if (payload.notes !== undefined) body.notes = payload.notes.trim() || null;
    if (payload.status !== undefined) body.status = payload.status;
    if (payload.bankAccounts !== undefined) {
      body.bankAccounts = serializeSupplierBankAccounts(payload.bankAccounts);
    }
    if (payload.brandIds !== undefined) {
      body.brandIds = payload.brandIds;
    }

    const s = await request<any>(`/procurement/suppliers/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
    return mapSupplierRecord(s, payload.name || '', id, payload.status);
  },

  async deleteSupplier(id: string): Promise<void> {
    await request<void>(`/procurement/suppliers/${id}`, {
      method: 'DELETE',
    });
  },

  // Lot Detail & Update (PATCH /inventory/item-lots/:id — accepts only supplierId & note)
  async getLotDetail(lotId: string): Promise<{
    id: string;
    lotNo: string;
    poNumber: string | null;
    supplierId: string | null;
    supplierName: string | null;
    note: string | null;
    receivedAt: string | null;
  }> {
    const res = await request<any>(`/inventory/item-lots/${lotId}`);
    const lot = res?.lot || res;
    return {
      id: lot.id,
      lotNo: lot.lotNo || lot.lotNumber || '',
      poNumber: lot.poNumber ?? null,
      supplierId: lot.supplierId ?? null,
      supplierName: lot.supplierName ?? null,
      note: lot.note ?? null,
      receivedAt: lot.receivedAt ?? lot.createdAt ?? null,
    };
  },

  async updateLot(
    lotId: string,
    payload: { supplierId?: string | null; note?: string | null },
  ): Promise<void> {
    const body: Record<string, string | null> = {};
    if (payload.supplierId !== undefined) body.supplierId = payload.supplierId || null;
    if (payload.note !== undefined) body.note = payload.note ? payload.note.trim() : null;
    await request<any>(`/inventory/item-lots/${lotId}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  },

  // Inventory Image Upload & Authenticated Retrieval (/inventory/uploads)
  async uploadInventoryImage(file: File): Promise<{ storageKey: string }> {
    const token = getAuthToken();
    const formData = new FormData();
    formData.append('file', file);

    const headers = new Headers();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    const response = await fetch(`${API_BASE}/inventory/uploads`, {
      method: 'POST',
      headers,
      body: formData,
    });

    if (response.status === 401) {
      if (Boolean(token) && token === getAuthToken()) {
        setAuthToken(null);
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent(AUTH_EXPIRED_EVENT));
        }
      }
    }

    if (!response.ok) {
      let msg = `Upload failed (${response.status})`;
      try {
        const err = await response.json();
        if (err?.message) msg = Array.isArray(err.message) ? err.message.join(', ') : String(err.message);
      } catch {
        // ignore
      }
      throw new Error(msg);
    }

    return response.json();
  },

  async fetchInventoryImageUrl(storageKey: string): Promise<string> {
    if (!storageKey) return '';
    // Allowlist only trusted EMS origin for absolute URLs; block arbitrary external URLs
    if (/^https?:\/\//i.test(storageKey)) {
      if (
        storageKey.startsWith('https://api.cirrusgroupworkspace.com/') ||
        storageKey.startsWith('https://api.cirrusmarine.site/')
      ) {
        return storageKey;
      }
      throw new Error('Untrusted image URL origin');
    }

    const cleanKey = storageKey.replace(/^\/+/, '');
    if (cleanKey.includes('..') || !cleanKey.startsWith('inventory/')) {
      throw new Error('Invalid inventory image key');
    }

    const cached = imageObjectUrlCache.get(cleanKey);
    if (cached) return cached;

    const token = getAuthToken();
    const headers = new Headers();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    const response = await fetch(`${API_BASE}/inventory/uploads/${cleanKey}`, { headers });
    if (response.status === 401) {
      if (Boolean(token) && token === getAuthToken()) {
        setAuthToken(null);
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent(AUTH_EXPIRED_EVENT));
        }
      }
      throw new Error('Session expired');
    }
    if (!response.ok) {
      throw new Error(`Failed to load image (${response.status})`);
    }
    const blob = await response.blob();
    const objectUrl = window.URL.createObjectURL(blob);
    imageObjectUrlCache.set(cleanKey, objectUrl);
    return objectUrl;
  },

  // Inventory Requests (Requisitions / Returns / Sales) & Stock Reservations
  async listInventoryRequests(kind: InventoryRequestKind): Promise<InventoryRequestRecord[]> {
    const endpoint =
      kind === 'requisition'
        ? '/inventory/requisitions'
        : kind === 'return'
        ? '/inventory/returns'
        : '/inventory/sales';
    const prefix = kind === 'requisition' ? 'REQ' : kind === 'return' ? 'RET' : 'SAL';

    const [list, companiesRes] = await Promise.all([
      request<any[]>(endpoint),
      kind === 'sale' ? request<any>('/companies?activeOnly=true').catch(() => []) : Promise.resolve([]),
    ]);
    if (!Array.isArray(list)) return [];

    const companyMap = new Map<string, any>();
    const companiesList: any[] = Array.isArray(companiesRes) ? companiesRes : companiesRes?.value || [];
    for (const c of companiesList) {
      if (c?.id) companyMap.set(String(c.id), c);
    }

    const parseTotals = (raw: any): SaleTotals | null => {
      const tObj = raw?.totals;
      if (!tObj && raw?.grandTotal === undefined) return null;
      return {
        linesSubtotal: String(tObj?.linesSubtotal ?? raw?.linesSubtotal ?? '0.00'),
        discountAmount: String(tObj?.discountAmount ?? raw?.discountAmount ?? '0.00'),
        netTotal: String(tObj?.netTotal ?? raw?.netTotal ?? '0.00'),
        cardFeeAmount: String(tObj?.cardFeeAmount ?? raw?.cardFeeAmount ?? '0.00'),
        grandTotal: String(tObj?.grandTotal ?? raw?.grandTotal ?? tObj?.netTotal ?? '0.00'),
      };
    };

    return list.map((r: any) => {
      const comp = r.companyId ? companyMap.get(String(r.companyId)) : null;
      const invoiceNo = r.invoiceNo ? String(r.invoiceNo) : null;
      return {
        id: String(r.id),
        kind,
        docNo: invoiceNo || `${prefix}-${String(r.id).slice(0, 8).toUpperCase()}`,
        invoiceNo,
        companyId: r.companyId ? String(r.companyId) : null,
        companyName: comp?.name ?? null,
        companyCode: comp ? toCompanyShortCode(comp.code, comp.barcodeLetter) : null,
        createdBy: r.createdBy ? String(r.createdBy) : null,
        actorName:
          r.borrowerName ||
          r.returnerName ||
          formatUserDisplayName(r.requestedByName, r.requestedByNickname) ||
          formatUserDisplayName(r.returnedByName, r.returnedByNickname) ||
          formatUserDisplayName(r.createdByName, r.createdByNickname) ||
          r.createdByName ||
          r.customerName ||
          '-',
        borrowerName: r.borrowerName ?? null,
        returnerName: r.returnerName ?? null,
        customerName: r.customerName ?? null,
        vesselName: r.vesselName ?? null,
        customerPhone: r.customerPhone ?? null,
        customerTaxId: r.customerTaxId ?? null,
        customerAddress: r.customerAddress ?? null,
        paymentMethod: r.paymentMethod ?? null,
        creditDays: r.creditDays !== undefined && r.creditDays !== null ? Number(r.creditDays) : null,
        dueAt: r.dueAt ?? null,
        dueDate: r.dueDate ?? null,
        discountPercent:
          r.discountPercent !== undefined && r.discountPercent !== null ? String(r.discountPercent) : null,
        totals: parseTotals(r),
        deliveredAt: r.deliveredAt ?? null,
        paymentStatus: r.paymentStatus ?? null,
        paidTotal: r.paidTotal !== undefined && r.paidTotal !== null ? String(r.paidTotal) : null,
        balanceDue: r.balanceDue !== undefined && r.balanceDue !== null ? String(r.balanceDue) : null,
        paymentCount: r.paymentCount !== undefined && r.paymentCount !== null ? Number(r.paymentCount) : null,
        note: r.note ?? null,
        status: String(r.status || 'pending').toLowerCase(),
        createdAt: r.createdAt || new Date().toISOString(),
        expiresAt: r.expiresAt ?? null,
        expectedReturnDate: r.expectedReturnDate ?? null,
        actualReturnDate: r.actualReturnDate ?? null,
        reviewedByName: formatUserDisplayName(r.reviewedByName, r.reviewedByNickname),
        reviewedAt: r.reviewedAt ?? null,
        evidenceImagePath: r.evidenceImagePath ?? null,
      };
    });
  },

  async getInventoryRequestDetail(
    kind: InventoryRequestKind,
    id: string,
  ): Promise<InventoryRequestDetail> {
    const endpoint =
      kind === 'requisition'
        ? `/inventory/requisitions/${id}`
        : kind === 'return'
        ? `/inventory/returns/${id}`
        : `/inventory/sales/${id}`;
    const prefix = kind === 'requisition' ? 'REQ' : kind === 'return' ? 'RET' : 'SAL';

    const [res, itemsRes, companiesRes] = await Promise.all([
      request<any>(endpoint),
      request<any[]>('/inventory/items').catch(() => []),
      kind === 'sale' ? request<any>('/companies?activeOnly=true').catch(() => []) : Promise.resolve([]),
    ]);

    const itemMap = new Map<string, any>();
    if (Array.isArray(itemsRes)) {
      for (const it of itemsRes) itemMap.set(it.id, it);
    }

    const companiesList: any[] = Array.isArray(companiesRes) ? companiesRes : companiesRes?.value || [];
    const head = res?.requisition || res?.return || res?.sale || res;
    const rawLines: any[] = Array.isArray(res?.lines)
      ? res.lines
      : Array.isArray(head?.lines)
        ? head.lines
        : [];
    const comp = head?.companyId
      ? companiesList.find((c: any) => String(c.id) === String(head.companyId))
      : null;

    // Populate requisitionLineCache when viewing a requisition detail
    if (kind === 'requisition') {
      for (const l of rawLines) {
        if (l?.id && (l.partId || l.itemId)) {
          requisitionLineCache.set(String(l.id), {
            partId: String(l.partId || l.itemId),
            unitPriceSnapshot: l.unitPriceSnapshot ?? null,
          });
        }
      }
    }

    // For return requests, inventory.returns has no requisitionId on header and return_lines only
    // contain requisitionLineId (no partId) — resolve missing requisitionLineIds via approved requisitions
    if (kind === 'return') {
      const missingLineIds = rawLines
        .filter((l: any) => l?.requisitionLineId && !l?.partId && !requisitionLineCache.has(String(l.requisitionLineId)))
        .map((l: any) => String(l.requisitionLineId));

      if (missingLineIds.length > 0) {
        try {
          const allReqs = await request<any[]>('/inventory/requisitions');
          const approvedReqs = Array.isArray(allReqs)
            ? allReqs.filter((r: any) => String(r.status).toLowerCase() === 'approved').slice(0, 40)
            : [];
          const details = await Promise.all(
            approvedReqs.map((r: any) => request<any>(`/inventory/requisitions/${r.id}`).catch(() => null)),
          );
          for (const d of details) {
            const dLines: any[] = Array.isArray(d?.lines) ? d.lines : [];
            for (const pl of dLines) {
              if (pl?.id && (pl.partId || pl.itemId)) {
                requisitionLineCache.set(String(pl.id), {
                  partId: String(pl.partId || pl.itemId),
                  unitPriceSnapshot: pl.unitPriceSnapshot ?? null,
                });
              }
            }
          }
        } catch {
          // Fallback cleanly if requisitions cannot be fetched
        }
      }
    }

    const rawRejections: any[] = Array.isArray(res?.rejections)
      ? res.rejections
      : Array.isArray(head?.rejections)
        ? head.rejections
        : [];
    const rejections: SaleRejectionRecord[] = rawRejections.map((rj: any, idx: number) => ({
      id: rj.id ? String(rj.id) : String(idx),
      remark: String(rj.remark || ''),
      rejectedBy: rj.rejectedBy ? String(rj.rejectedBy) : null,
      rejectedAt: String(rj.rejectedAt || rj.createdAt || ''),
    }));

    const tObj = head?.totals ?? res?.totals;
    const totals: SaleTotals | null =
      tObj || head?.grandTotal !== undefined
        ? {
            linesSubtotal: String(tObj?.linesSubtotal ?? head?.linesSubtotal ?? '0.00'),
            discountAmount: String(tObj?.discountAmount ?? head?.discountAmount ?? '0.00'),
            netTotal: String(tObj?.netTotal ?? head?.netTotal ?? '0.00'),
            cardFeeAmount: String(tObj?.cardFeeAmount ?? head?.cardFeeAmount ?? '0.00'),
            grandTotal: String(tObj?.grandTotal ?? head?.grandTotal ?? tObj?.netTotal ?? '0.00'),
          }
        : null;

    const invoiceNo = head.invoiceNo ? String(head.invoiceNo) : null;

    return {
      id: String(head.id || id),
      kind,
      docNo: invoiceNo || `${prefix}-${String(head.id || id).slice(0, 8).toUpperCase()}`,
      invoiceNo,
      companyId: head.companyId ? String(head.companyId) : null,
      companyName: comp?.name ?? null,
      companyCode: comp ? toCompanyShortCode(comp.code, comp.barcodeLetter) : null,
      createdBy: head.createdBy ? String(head.createdBy) : null,
      actorName:
        formatUserDisplayName(head.requestedByName, head.requestedByNickname) ||
        formatUserDisplayName(head.returnedByName, head.returnedByNickname) ||
        formatUserDisplayName(head.createdByName, head.createdByNickname) ||
        head.createdByName ||
        head.customerName ||
        '-',
      borrowerName: head.borrowerName ?? null,
      returnerName: head.returnerName ?? null,
      customerName: head.customerName ?? null,
      vesselName: head.vesselName ?? null,
      customerPhone: head.customerPhone ?? null,
      customerTaxId: head.customerTaxId ?? null,
      customerAddress: head.customerAddress ?? null,
      paymentMethod: head.paymentMethod ?? null,
      creditDays: head.creditDays !== undefined && head.creditDays !== null ? Number(head.creditDays) : null,
      dueAt: head.dueAt ?? null,
      dueDate: head.dueDate ?? null,
      discountPercent:
        head.discountPercent !== undefined && head.discountPercent !== null
          ? String(head.discountPercent)
          : null,
      totals,
      deliveredAt: head.deliveredAt ?? null,
      paymentStatus: head.paymentStatus ?? null,
      paidTotal: head.paidTotal !== undefined && head.paidTotal !== null ? String(head.paidTotal) : null,
      balanceDue: head.balanceDue !== undefined && head.balanceDue !== null ? String(head.balanceDue) : null,
      paymentCount: head.paymentCount !== undefined && head.paymentCount !== null ? Number(head.paymentCount) : null,
      note: head.note ?? null,
      status: String(head.status || 'pending').toLowerCase(),
      createdAt: head.createdAt || new Date().toISOString(),
      expiresAt: head.expiresAt ?? null,
      expectedReturnDate: head.expectedReturnDate ?? null,
      actualReturnDate: head.actualReturnDate ?? null,
      reviewedByName: formatUserDisplayName(head.reviewedByName, head.reviewedByNickname),
      reviewedAt: head.reviewedAt ?? null,
      evidenceImagePath: head.evidenceImagePath ?? null,
      rejections: rejections.length > 0 ? rejections : undefined,
      lines: rawLines.map((l: any) => {
        const reqLine = l.requisitionLineId ? requisitionLineCache.get(String(l.requisitionLineId)) : null;
        const partId = String(l.partId || l.itemId || reqLine?.partId || l.requisitionLineId || '');
        const it = itemMap.get(partId);
        return {
          id: String(l.id),
          partId,
          partName: l.description || it?.description || partId.slice(0, 8),
          partNo: l.partCode || l.stockCode || it?.partCode || it?.stockCode || '-',
          unitName: l.unitName || it?.unitAbbreviation || it?.unit || null,
          quantity: String(l.quantity ?? '0'),
          condition: l.condition ?? null,
          remark: l.remark ?? null,
          unitPriceSnapshot:
            l.unitPriceSnapshot ??
            l.soldPrice ??
            l.originalPrice ??
            l.unitPrice ??
            reqLine?.unitPriceSnapshot ??
            null,
          originalPrice: l.originalPrice !== undefined && l.originalPrice !== null ? String(l.originalPrice) : null,
          soldPrice: l.soldPrice !== undefined && l.soldPrice !== null ? String(l.soldPrice) : null,
          discountPercent:
            l.discountPercent !== undefined && l.discountPercent !== null ? String(l.discountPercent) : null,
          lineTotal: l.lineTotal !== undefined && l.lineTotal !== null ? String(l.lineTotal) : null,
          lineDiscountAmount:
            l.lineDiscountAmount !== undefined && l.lineDiscountAmount !== null
              ? String(l.lineDiscountAmount)
              : null,
          lineNet: l.lineNet !== undefined && l.lineNet !== null ? String(l.lineNet) : null,
        };
      }),
    };
  },

  async approveInventoryRequest(kind: InventoryRequestKind, id: string): Promise<void> {
    const base =
      kind === 'requisition'
        ? '/inventory/requisitions'
        : kind === 'return'
        ? '/inventory/returns'
        : '/inventory/sales';
    await request<any>(`${base}/${id}/approve`, { method: 'POST' });
    invalidatePendingRequisitionsCache();
  },

  async rejectInventoryRequest(kind: InventoryRequestKind, id: string, remark?: string): Promise<void> {
    const base =
      kind === 'requisition'
        ? '/inventory/requisitions'
        : kind === 'return'
        ? '/inventory/returns'
        : '/inventory/sales';
    const hasRemark = kind === 'sale' && Boolean(remark && remark.trim());
    await request<any>(`${base}/${id}/reject`, {
      method: 'POST',
      ...(hasRemark ? { body: JSON.stringify({ remark: remark!.trim() }) } : {}),
    });
    invalidatePendingRequisitionsCache();
  },

  // Damaged Items Quarantine Lifecycle (v232-R7 — /inventory/damaged-items)
  async listDamagedItems(): Promise<DamagedItemRecord[]> {
    const [rawList, itemsRes, lotsRes] = await Promise.all([
      request<any[]>('/inventory/damaged-items'),
      request<any[]>('/inventory/items').catch(() => []),
      request<any[]>('/inventory/item-lots').catch(() => []),
    ]);

    const list: any[] = Array.isArray(rawList) ? rawList : [];
    const itemMap = new Map<string, any>();
    if (Array.isArray(itemsRes)) {
      for (const it of itemsRes) {
        if (it?.id) itemMap.set(String(it.id), it);
      }
    }
    const lotMap = new Map<string, any>();
    if (Array.isArray(lotsRes)) {
      for (const lot of lotsRes) {
        if (lot?.id) lotMap.set(String(lot.id), lot);
      }
    }

    return list.map((row: any) => {
      const partId = String(row.partId || '');
      const lotId = String(row.lotId || '');
      const it = itemMap.get(partId);
      const lot = lotMap.get(lotId);
      return {
        id: String(row.id),
        returnLineId: String(row.returnLineId || ''),
        partId,
        partName: String(row.partName || it?.description || partId.slice(0, 8) || '-'),
        partNo: String(row.partNo || it?.partCode || it?.stockCode || '-'),
        lotId,
        lotNo: String(
          row.lotNo ||
            lot?.lotNo ||
            lot?.lotNumber ||
            lot?.lotCode ||
            (lotId ? `LOT-${lotId.slice(0, 6).toUpperCase()}` : '-'),
        ),
        quantity: String(row.quantity ?? '0'),
        remark: String(row.remark ?? ''),
        status: String(row.status || 'damaged').toLowerCase(),
        createdAt: String(row.createdAt || new Date().toISOString()),
        createdBy: String(row.createdBy || ''),
        createdByName: String(row.createdByName || '-'),
      };
    });
  },

  async getDamagedItemDetail(id: string): Promise<DamagedItemDetail> {
    const [res, itemsRes, lotsRes] = await Promise.all([
      request<any>(`/inventory/damaged-items/${encodeURIComponent(id)}`),
      request<any[]>('/inventory/items').catch(() => []),
      request<any[]>('/inventory/item-lots').catch(() => []),
    ]);

    const row = res?.damagedItem ?? res;
    const rawHistory: any[] = Array.isArray(res?.history)
      ? res.history
      : Array.isArray(row?.history)
        ? row.history
        : [];

    const partId = String(row?.partId || '');
    const lotId = String(row?.lotId || '');
    const it = Array.isArray(itemsRes) ? itemsRes.find((x: any) => String(x?.id) === partId) : null;
    const lot = Array.isArray(lotsRes) ? lotsRes.find((x: any) => String(x?.id) === lotId) : null;

    return {
      id: String(row?.id || id),
      returnLineId: String(row?.returnLineId || ''),
      partId,
      partName: String(row?.partName || it?.description || partId.slice(0, 8) || '-'),
      partNo: String(row?.partNo || it?.partCode || it?.stockCode || '-'),
      lotId,
      lotNo: String(
        row?.lotNo ||
          lot?.lotNo ||
          lot?.lotNumber ||
          lot?.lotCode ||
          (lotId ? `LOT-${lotId.slice(0, 6).toUpperCase()}` : '-'),
      ),
      quantity: String(row?.quantity ?? '0'),
      remark: String(row?.remark ?? ''),
      status: String(row?.status || 'damaged').toLowerCase(),
      createdAt: String(row?.createdAt || new Date().toISOString()),
      createdBy: String(row?.createdBy || ''),
      createdByName: String(row?.createdByName || '-'),
      history: rawHistory.map((h: any, idx: number) => ({
        id: String(h.id || `hist-${idx}`),
        damagedItemId: String(h.damagedItemId || id),
        fromStatus: h.fromStatus ?? null,
        toStatus: (h.toStatus || 'damaged') as DamagedItemDetail['history'][number]['toStatus'],
        changedBy: String(h.changedBy || ''),
        changedByName: h.changedByName ?? null,
        changedAt: String(h.changedAt || new Date().toISOString()),
      })),
    };
  },

  async markDamagedItemGood(id: string): Promise<DamagedItemRecord> {
    const res = await request<any>(`/inventory/damaged-items/${encodeURIComponent(id)}/mark-good`, {
      method: 'PATCH',
    });
    return {
      id: String(res?.id || id),
      returnLineId: String(res?.returnLineId || ''),
      partId: String(res?.partId || ''),
      partName: String(res?.partName || ''),
      partNo: String(res?.partNo || ''),
      lotId: String(res?.lotId || ''),
      lotNo: String(res?.lotNo || ''),
      quantity: String(res?.quantity ?? '0'),
      remark: String(res?.remark ?? ''),
      status: String(res?.status || 'good').toLowerCase(),
      createdAt: String(res?.createdAt || new Date().toISOString()),
      createdBy: String(res?.createdBy || ''),
      createdByName: String(res?.createdByName || '-'),
    };
  },

  async deactivateDamagedItem(id: string): Promise<DamagedItemRecord> {
    const res = await request<any>(`/inventory/damaged-items/${encodeURIComponent(id)}/deactivate`, {
      method: 'PATCH',
    });
    return {
      id: String(res?.id || id),
      returnLineId: String(res?.returnLineId || ''),
      partId: String(res?.partId || ''),
      partName: String(res?.partName || ''),
      partNo: String(res?.partNo || ''),
      lotId: String(res?.lotId || ''),
      lotNo: String(res?.lotNo || ''),
      quantity: String(res?.quantity ?? '0'),
      remark: String(res?.remark ?? ''),
      status: String(res?.status || 'deactivated').toLowerCase(),
      createdAt: String(res?.createdAt || new Date().toISOString()),
      createdBy: String(res?.createdBy || ''),
      createdByName: String(res?.createdByName || '-'),
    };
  },

  async listStockReservations(status?: string): Promise<StockReservationRecord[]> {
    const qs = status && status !== 'all' ? `?status=${encodeURIComponent(status)}` : '';
    const [resList, itemsList, lotsList] = await Promise.all([
      request<any[]>(`/stock-reservations${qs}`),
      request<any[]>('/inventory/items').catch(() => []),
      request<any[]>('/inventory/item-lots').catch(() => []),
    ]);

    if (!Array.isArray(resList)) return [];

    const itemMap = new Map<string, any>();
    if (Array.isArray(itemsList)) {
      for (const it of itemsList) itemMap.set(it.id, it);
    }
    const lotMap = new Map<string, any>();
    if (Array.isArray(lotsList)) {
      for (const lot of lotsList) lotMap.set(lot.id, lot);
    }

    return resList.map((r: any) => {
      const it = itemMap.get(r.partId);
      const lot = lotMap.get(r.lotId);
      return {
        id: String(r.id),
        sourceType: String(r.sourceType || 'requisition'),
        sourceLineId: String(r.sourceLineId || ''),
        partId: String(r.partId || ''),
        partName: it?.description || String(r.partId || '').slice(0, 8),
        partNo: it?.partCode || it?.stockCode || '-',
        lotId: String(r.lotId || ''),
        lotNo: lot?.lotNo || String(r.lotId || '').slice(0, 8),
        quantity: String(r.quantity ?? '0'),
        status: String(r.status || 'active').toLowerCase(),
        createdAt: r.createdAt || new Date().toISOString(),
      };
    });
  },

  async getPendingRequestsCount(): Promise<number> {
    const [reqs, rets, sales] = await Promise.allSettled([
      request<any[]>('/inventory/requisitions'),
      request<any[]>('/inventory/returns'),
      request<any[]>('/inventory/sales'),
    ]);
    let count = 0;
    for (const r of [reqs, rets, sales]) {
      if (r.status === 'fulfilled' && Array.isArray(r.value)) {
        count += r.value.filter((x: any) => String(x.status).toLowerCase() === 'pending').length;
      }
    }
    return count;
  },

  async listClientsLookup(): Promise<CrmClientLookupItem[]> {
    try {
      const res = await request<any>('/crm/clients');
      const list: any[] = Array.isArray(res) ? res : res?.data || res?.items || [];
      return list
        .filter((c) => c && c.id && c.name)
        .map((c) => ({
          id: String(c.id),
          name: String(c.name),
          companyName: c.companyName ?? null,
          email: c.email ?? null,
          phone: c.phone ?? null,
          address: c.address ?? null,
          city: c.city ?? null,
          country: c.country ?? null,
          taxId: c.taxId ?? null,
        }));
    } catch {
      // Gracefully fall back to free-text entry if user lacks crm.read permission
      return [];
    }
  },

  async listVesselsLookup(): Promise<VesselLookupItem[]> {
    try {
      const res = await request<any>('/vessels');
      const list: any[] = Array.isArray(res) ? res : res?.data || res?.items || [];
      return list
        .filter((v) => v && v.id && v.name)
        .map((v) => ({
          id: String(v.id),
          name: String(v.name),
          vesselAbbreviation: v.vesselAbbreviation ?? null,
        }));
    } catch {
      return [];
    }
  },
};
