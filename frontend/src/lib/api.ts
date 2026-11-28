import type {
  UserPrincipal,
  Product,
  ProductStockDetail,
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
} from '../types';

const API_BASE = '/api';

let isRefreshing = false;

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  // If 401 Unauthorized, attempt silent token refresh via refresh cookie
  if (response.status === 401 && endpoint !== '/auth/login' && endpoint !== '/auth/refresh') {
    if (!isRefreshing) {
      isRefreshing = true;
      try {
        const refreshResponse = await fetch(`${API_BASE}/auth/refresh`, {
          method: 'POST',
          credentials: 'include',
        });
        if (refreshResponse.ok) {
          // Retry the original request with renewed cookies
          response = await fetch(`${API_BASE}${endpoint}`, {
            ...options,
            headers,
            credentials: 'include',
          });
        }
      } catch {
        // Fall through to error handling
      } finally {
        isRefreshing = false;
      }
    }
  }

  if (!response.ok) {
    let errorMessage = `HTTP Error ${response.status}`;
    try {
      const errorData = await response.json();
      if (errorData && typeof errorData.message === 'string') {
        errorMessage = errorData.message;
      }
    } catch {
      // Keep default error
    }
    throw new Error(errorMessage);
  }

  // Handle 204 No Content
  if (response.status === 204) {
    return {} as T;
  }

  return response.json();
}

export const api = {
  // Auth
  async getCurrentUser(): Promise<UserPrincipal | null> {
    try {
      const data = await request<{ user: UserPrincipal }>('/auth/me');
      return data.user;
    } catch {
      return null;
    }
  },

  async login(email: string, password: string): Promise<UserPrincipal> {
    const data = await request<{ user: UserPrincipal }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    return data.user;
  },

  async logout(): Promise<void> {
    await request<void>('/auth/logout', { method: 'POST', body: '{}' });
  },

  // Products & Stock
  async searchProducts(params?: {
    q?: string;
    categoryId?: string;
    brandId?: string;
    stockStatus?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ items: Product[]; limit: number; offset: number }> {
    const query = new URLSearchParams();
    if (params?.q) query.set('q', params.q);
    if (params?.categoryId) query.set('categoryId', params.categoryId);
    if (params?.brandId) query.set('brandId', params.brandId);
    if (params?.stockStatus && params.stockStatus !== 'all') query.set('stockStatus', params.stockStatus);
    if (params?.limit) query.set('limit', String(params.limit));
    if (params?.offset) query.set('offset', String(params.offset));

    const qs = query.toString();
    return request<{ items: Product[]; limit: number; offset: number }>(`/products${qs ? `?${qs}` : ''}`);
  },

  async getProductStock(itemId: string): Promise<ProductStockDetail> {
    const data = await request<{ stock: ProductStockDetail }>(`/products/${itemId}/stock`);
    return data.stock;
  },

  async getInventoryMeta(): Promise<InventoryMetadata> {
    const data = await request<{ meta: InventoryMetadata }>('/inventory/meta');
    return data.meta;
  },

  async createProduct(payload: CreateProductPayload): Promise<CreateProductResponse> {
    return request<CreateProductResponse>('/products', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async getProductById(id: string): Promise<{ product: Product }> {
    return request<{ product: Product }>(`/products/${id}`);
  },

  async updateProduct(id: string, payload: UpdateProductPayload): Promise<UpdateProductResponse> {
    return request<UpdateProductResponse>(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  async createUnit(payload: { name: string; abbreviation: string }): Promise<{ unit: InventoryUnitItem }> {
    return request<{ unit: InventoryUnitItem }>('/inventory/units', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async issueStock(payload: StockIssuePayload): Promise<StockIssueResponse> {
    return request<StockIssueResponse>('/stock/issue', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async issueStockBatch(payload: StockIssueBatchPayload): Promise<StockIssueBatchResponse> {
    return request<StockIssueBatchResponse>('/stock/issue', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async receiveStock(payload: StockReceiptPayload): Promise<StockReceiptResponse> {
    return request<StockReceiptResponse>('/stock/receive', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async receiveStockBatch(payload: StockReceiptBatchPayload): Promise<StockReceiptBatchResponse> {
    return request<StockReceiptBatchResponse>('/stock/receive', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // Requisitions (ใบเบิกพัสดุ / ยืมอุปกรณ์)
  async createRequisition(payload: CreateRequisitionPayload): Promise<CreateRequisitionResponse> {
    return request<CreateRequisitionResponse>('/stock/requisitions', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async getPendingRequisitions(search?: string): Promise<{ requisitions: PendingRequisitionSummary[] }> {
    const qs = search ? `?q=${encodeURIComponent(search)}` : '';
    return request<{ requisitions: PendingRequisitionSummary[] }>(`/stock/requisitions/pending${qs}`);
  },

  // Returns (รับคืนพัสดุตามใบเบิก)
  async recordReturn(payload: RecordReturnPayload): Promise<RecordReturnResponse> {
    return request<RecordReturnResponse>('/stock/returns', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // Sales (บันทึกการขายสินค้า)
  async recordSale(payload: RecordSalePayload): Promise<RecordSaleResponse> {
    return request<RecordSaleResponse>('/stock/sales', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // Dashboard & Movement History
  async getDashboardStats(): Promise<DashboardStats> {
    const data = await request<{ stats: DashboardStats }>('/stock/dashboard');
    return data.stats;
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
    const query = new URLSearchParams();
    if (params?.itemId) query.set('itemId', params.itemId);
    if (params?.warehouseId) query.set('warehouseId', params.warehouseId);
    if (params?.movementType && params.movementType !== 'all') query.set('movementType', params.movementType);
    if (params?.q) query.set('q', params.q);
    if (params?.startDate) query.set('startDate', params.startDate);
    if (params?.endDate) query.set('endDate', params.endDate);
    if (params?.limit) query.set('limit', String(params.limit));
    if (params?.offset !== undefined) query.set('offset', String(params.offset));

    const qs = query.toString();
    const data = await request<{ movements: StockMovementItem[]; total?: number }>(`/stock/movements${qs ? `?${qs}` : ''}`);
    return {
      movements: data.movements || [],
      total: data.total ?? data.movements?.length ?? 0,
    };
  },

  async downloadStockExcel(params?: {
    q?: string;
    categoryId?: string;
    brandId?: string;
    stockStatus?: string;
  }): Promise<void> {
    const query = new URLSearchParams();
    if (params?.q) query.set('q', params.q);
    if (params?.categoryId) query.set('categoryId', params.categoryId);
    if (params?.brandId) query.set('brandId', params.brandId);
    if (params?.stockStatus && params.stockStatus !== 'all') query.set('stockStatus', params.stockStatus);

    const qs = query.toString();
    const response = await fetch(`${API_BASE}/stock/export${qs ? `?${qs}` : ''}`, {
      method: 'GET',
      credentials: 'include',
    });

    if (!response.ok) {
      const isEn = typeof window !== 'undefined' && localStorage.getItem('cirrus_app_lang') === 'en';
      throw new Error(isEn ? `Download failed: HTTP ${response.status}` : `ดาวน์โหลดไม่สำเร็จ: HTTP ${response.status}`);
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const ymd = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const statusSuffix = params?.stockStatus && params.stockStatus !== 'all' ? `_${params.stockStatus}` : '';
    link.download = `cirrus_marine_stock${statusSuffix}_${ymd}.xlsx`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  // Stock Adjustments
  async listAdjustments(q?: string): Promise<StockAdjustmentListItem[]> {
    const url = q ? `/stock/adjustments?q=${encodeURIComponent(q)}` : '/stock/adjustments';
    const data = await request<{ adjustments: StockAdjustmentListItem[] }>(url);
    return data.adjustments;
  },

  async createAdjustmentDraft(
    reason: string,
    lines: Array<{ itemId: string; warehouseId: string; locationId?: string; quantityAfter: string }>,
  ): Promise<{ id: string; adjustmentNo: string }> {
    const data = await request<{ adjustment: { id: string; adjustmentNo: string } }>('/stock/adjustments', {
      method: 'POST',
      body: JSON.stringify({ reason, lines }),
    });
    return data.adjustment;
  },

  async getAdjustmentDetail(adjustmentId: string): Promise<StockAdjustmentDetail> {
    const data = await request<{ adjustment: StockAdjustmentDetail }>(`/stock/adjustments/${encodeURIComponent(adjustmentId.trim())}`);
    return data.adjustment;
  },

  async updateAdjustmentLine(
    adjustmentId: string,
    lineId: string,
    quantityAfter: string,
  ): Promise<void> {
    await request<void>(`/stock/adjustments/${adjustmentId}/lines/${lineId}`, {
      method: 'PATCH',
      body: JSON.stringify({ quantityAfter }),
    });
  },

  async approveAdjustment(adjustmentId: string): Promise<boolean> {
    const data = await request<{ success: boolean }>(`/stock/adjustments/${adjustmentId}/approve`, {
      method: 'POST',
    });
    return data.success;
  },

  // Chatbot
  async sendChatMessage(
    message: string,
    history?: Array<{ role: 'user' | 'assistant'; content: string }>,
  ): Promise<{ reply: string; tokensUsed?: { totalTokens: number }; toolCallsCount?: number }> {
    return request<{
      reply: string;
      tokensUsed?: { totalTokens: number };
      toolCallsCount?: number;
    }>('/chat', {
      method: 'POST',
      body: JSON.stringify({ message, history }),
    });
  },

  // Alerts
  async getAlertHistory(limit = 50, offset = 0): Promise<{ items: AlertHistoryItem[] }> {
    return request<{ items: AlertHistoryItem[] }>(`/alerts/history?limit=${limit}&offset=${offset}`);
  },

  async triggerAlertCheck(force = false): Promise<{ message: string; result: unknown }> {
    return request<{ message: string; result: unknown }>('/alerts/check', {
      method: 'POST',
      body: JSON.stringify({ force }),
    });
  },

  // Notifications
  async getNotifications(limit = 30): Promise<{ notifications: AppNotification[]; unreadCount: number }> {
    return request<{ notifications: AppNotification[]; unreadCount: number }>(`/notifications?limit=${limit}`);
  },

  async getUnreadNotificationCount(): Promise<{ unreadCount: number }> {
    return request<{ unreadCount: number }>('/notifications/unread-count');
  },

  async markNotificationAsRead(id: string): Promise<void> {
    await request<void>(`/notifications/${id}/read`, {
      method: 'PATCH',
    });
  },

  async markAllNotificationsAsRead(): Promise<void> {
    await request<void>('/notifications/read-all', {
      method: 'POST',
    });
  },
};
