import type { FastifyInstance, FastifyReply } from 'fastify';
import { z } from 'zod';
import type { SessionLookupRepository } from '../auth/guard.js';
import { createPermissionGuard } from '../auth/guard.js';
import type { StockAdjustmentActor, StockAdjustmentDetail, StockAdjustmentResult, StockAdjustmentListItem } from '../repositories/stock-adjustment-repository.js';
import type {
  DashboardStats,
  ProductStockDetail,
  ProductSummary,
  StockMovementItem,
  InventoryMetadata,
  InventoryUnitItem,
  CreateProductResult,
  StockIssueResult,
  StockReceiptResult,
  ProductDetailResult,
  UpdateProductResult,
} from '../repositories/stock-repository.js';
import { StockOperationError } from '../repositories/stock-repository.js';
import { StockAdjustmentError } from '../repositories/stock-adjustment-repository.js';
import type { PostgresNotificationRepository } from '../repositories/notification-repository.js';
import type { StockAdjustmentDraftInput } from '../services/stock-adjustment-service.js';
import { stockAdjustmentDraftSchema } from '../services/stock-adjustment-service.js';
import {
  productSearchSchema,
  stockMovementQuerySchema,
  createProductSchema,
  updateProductSchema,
  createUnitSchema,
  stockIssueSchema,
  stockReceiptSchema,
  stockIssueBatchSchema,
  stockReceiptBatchSchema,
  createRequisitionSchema,
  recordReturnSchema,
  recordSaleSchema,
  type ProductSearchInput,
  type StockMovementQueryInput,
  type CreateProductInputSchema,
  type UpdateProductInputSchema,
  type CreateUnitInputSchema,
  type StockIssueInputSchema,
  type StockReceiptInputSchema,
  type StockIssueBatchInputSchema,
  type StockReceiptBatchInputSchema,
  type CreateRequisitionInputSchema,
  type RecordReturnInputSchema,
  type RecordSaleInputSchema,
} from '../services/stock-service.js';
import type {
  StockIssueBatchResult,
  StockReceiptBatchResult,
  CreateRequisitionResult,
  PendingRequisitionSummary,
  RecordReturnResult,
  RecordSaleResult,
} from '../repositories/stock-repository.js';

export interface StockReadService {
  searchProducts(filters: ProductSearchInput): Promise<ProductSummary[]>;
  getProductStock(itemId: string): Promise<ProductStockDetail | null>;
  getStockMovements(filters: StockMovementQueryInput): Promise<StockMovementItem[]>;
  countStockMovements?(filters: StockMovementQueryInput): Promise<number>;
  getDashboardStats(): Promise<DashboardStats>;
  exportStockCatalog(filters: ProductSearchInput, exportedBy: string): Promise<{ buffer: Buffer; filename: string }>;
  getInventoryMetadata(): Promise<InventoryMetadata>;
  createProduct(creatorId: string, input: CreateProductInputSchema): Promise<CreateProductResult>;
  issueStock(performedBy: string, input: StockIssueInputSchema): Promise<StockIssueResult>;
  issueStockBatch(performedBy: string, input: StockIssueBatchInputSchema): Promise<StockIssueBatchResult>;
  receiveStock(performedBy: string, input: StockReceiptInputSchema): Promise<StockReceiptResult>;
  receiveStockBatch(performedBy: string, input: StockReceiptBatchInputSchema): Promise<StockReceiptBatchResult>;
  createRequisition(performedBy: string, input: CreateRequisitionInputSchema): Promise<CreateRequisitionResult>;
  getPendingRequisitions(search?: string): Promise<PendingRequisitionSummary[]>;
  recordReturn(receivedBy: string, input: RecordReturnInputSchema): Promise<RecordReturnResult>;
  recordSale(soldBy: string, input: RecordSaleInputSchema): Promise<RecordSaleResult>;
  getProductById(itemId: string): Promise<ProductDetailResult | null>;
  updateProduct(editorId: string, itemId: string, input: UpdateProductInputSchema): Promise<UpdateProductResult>;
  createUnit(input: CreateUnitInputSchema): Promise<InventoryUnitItem>;
}

export interface StockRouteOptions {
  authRepository: SessionLookupRepository;
  stockService: StockReadService;
  adjustmentService: StockAdjustmentServiceApi;
  notificationRepository?: PostgresNotificationRepository;
}

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const docNoRegex = /^(?:ADJ|TEST)-[A-Za-z0-9_-]{3,}$/i;
const productIdSchema = z.object({ itemId: z.uuid() });
const adjustmentParamsSchema = z.object({
  adjustmentId: z.string().trim().refine((val) => uuidRegex.test(val) || docNoRegex.test(val), {
    message: 'รหัสใบปรับสต็อกไม่ถูกต้อง',
  }),
});
const adjustmentLineParamsSchema = z.object({
  adjustmentId: z.string().trim().refine((val) => uuidRegex.test(val) || docNoRegex.test(val), {
    message: 'รหัสใบปรับสต็อกไม่ถูกต้อง',
  }),
  lineId: z.uuid(),
});
const quantityAfterSchema = z.object({
  quantityAfter: z.string().regex(/^(?:0|[1-9]\d{0,8})(?:\.\d{1,3})?$/),
}).strict();

export interface StockAdjustmentServiceApi {
  createDraft(actor: StockAdjustmentActor, input: StockAdjustmentDraftInput): Promise<StockAdjustmentResult>;
  getAdjustment(actor: StockAdjustmentActor, adjustmentId: string): Promise<StockAdjustmentDetail | null>;
  updateDraftLine(actor: StockAdjustmentActor, adjustmentId: string, lineId: string, quantityAfter: string): Promise<boolean>;
  approveAdjustment(actor: StockAdjustmentActor, adjustmentId: string): Promise<boolean>;
  listAdjustments(actor: StockAdjustmentActor, search?: string): Promise<StockAdjustmentListItem[]>;
}

function requestActor(userId: string, roles: string[], permissions: string[] = []): StockAdjustmentActor {
  const normalizedRoles = roles.map((r) => r.toLowerCase());
  return {
    userId,
    isAdmin:
      normalizedRoles.includes('admin') ||
      normalizedRoles.includes('owner') ||
      permissions.includes('inventory.approve'),
    isStaff:
      normalizedRoles.some((r) => ['admin', 'owner', 'manager', 'staff', 'warehouse'].includes(r)) ||
      permissions.includes('inventory.update'),
    canRead: permissions.includes('inventory.read'),
    canCreate: permissions.includes('inventory.create'),
    canUpdate: permissions.includes('inventory.update'),
  };
}

function adjustmentErrorResponse(error: unknown, reply: FastifyReply) {
  if (error instanceof StockOperationError) {
    return reply.code(error.statusCode).send({ message: error.message });
  }
  if (error instanceof StockAdjustmentError) {
    return reply.code(error.statusCode).send({ message: error.message });
  }
  const code = typeof error === 'object' && error !== null && 'code' in error
    ? (error as { code: unknown }).code
    : undefined;
  const dbMessage = typeof error === 'object' && error !== null && 'message' in error && typeof (error as { message: unknown }).message === 'string'
    ? (error as { message: string }).message
    : '';
  if (code === 'IV002') return reply.code(409).send({ message: 'จำนวนคงเหลือในคลังไม่เพียงพอสำหรับการตัดยอด' });
  if (code === 'IV003') return reply.code(409).send({ message: 'เอกสารนี้เปลี่ยนแปลงไม่ได้ในสถานะปัจจุบัน' });
  if (code === 'P0001') {
    if (/24-hour expiry/i.test(dbMessage)) {
      return reply.code(409).send({
        message: 'ไม่สามารถอนุมัติใบปรับปรุงสต็อกได้ เนื่องจากเอกสารหมดอายุเกิน 24 ชั่วโมงแล้ว กรุณาสร้างแบบร่างใหม่',
      });
    }
    if (/insufficient|negative/i.test(dbMessage)) {
      return reply.code(409).send({ message: 'จำนวนคงเหลือในคลังไม่เพียงพอสำหรับการตัดยอด' });
    }
  }
  if (code === '23514') return reply.code(400).send({ message: 'จำนวนสต็อกไม่ถูกต้อง หรือทำให้ยอดคงเหลือติดลบ' });
  if (code === 'IV004' || code === '23503') {
    return reply.code(400).send({ message: 'ข้อมูลคลังสินค้าหรือตำแหน่งจัดเก็บไม่ถูกต้องหรือไม่สอดคล้องกับข้อมูลในระบบ' });
  }
  return reply.code(500).send({ message: 'ระบบขัดข้องชั่วคราว กรุณาลองใหม่ภายหลัง' });
}

/** Registers authenticated product search and aggregate stock read endpoints. */
export async function registerStockRoutes(app: FastifyInstance, options: StockRouteOptions): Promise<void> {
  const readPermission = createPermissionGuard(options.authRepository, 'inventory.read');
  const createPermission = createPermissionGuard(options.authRepository, 'inventory.create');
  const updatePermission = createPermissionGuard(options.authRepository, 'inventory.update');
  const approvePermission = createPermissionGuard(options.authRepository, 'inventory.approve');

  app.get('/api/stock/dashboard', { preHandler: readPermission }, async (_request, reply) => {
    const stats = await options.stockService.getDashboardStats();
    return reply.send({ stats });
  });

  app.get('/api/stock/movements', { preHandler: readPermission }, async (request, reply) => {
    const parsed = stockMovementQuerySchema.safeParse(request.query);
    if (!parsed.success) return reply.code(400).send({ message: 'เงื่อนไขค้นหาประวัติไม่ถูกต้อง' });
    const [movements, total] = await Promise.all([
      options.stockService.getStockMovements(parsed.data),
      options.stockService.countStockMovements ? options.stockService.countStockMovements(parsed.data) : Promise.resolve(0),
    ]);
    return reply.send({ movements, total });
  });

  app.get('/api/stock/export', { preHandler: readPermission }, async (request, reply) => {
    const parsed = productSearchSchema.safeParse(request.query);
    if (!parsed.success) return reply.code(400).send({ message: 'เงื่อนไขค้นหาไม่ถูกต้อง' });
    const principal = request.authPrincipal;
    const actorName = principal?.userId ?? 'Cirrus Marine Staff';
    const { buffer, filename } = await options.stockService.exportStockCatalog(parsed.data, actorName);
    reply.header('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    reply.header('Content-Disposition', `attachment; filename="${filename}"`);
    return reply.send(buffer);
  });

  app.get('/api/products', { preHandler: readPermission }, async (request, reply) => {
    const parsed = productSearchSchema.safeParse(request.query);
    if (!parsed.success) return reply.code(400).send({ message: 'เงื่อนไขค้นหาไม่ถูกต้อง' });
    const items = await options.stockService.searchProducts(parsed.data);
    return reply.send({ items });
  });

  app.get<{ Params: { itemId: string } }>('/api/products/:itemId/stock', { preHandler: readPermission }, async (request, reply) => {
    const parsed = productIdSchema.safeParse(request.params);
    if (!parsed.success) return reply.code(400).send({ message: 'รหัสสินค้าไม่ถูกต้อง' });
    const stock = await options.stockService.getProductStock(parsed.data.itemId);
    if (!stock) return reply.code(404).send({ message: 'ไม่พบสินค้าที่เปิดใช้งาน' });
    return reply.send({ stock });
  });

  app.get('/api/inventory/meta', { preHandler: readPermission }, async (_request, reply) => {
    const meta = await options.stockService.getInventoryMetadata();
    return reply.send({ meta });
  });

  app.post('/api/products', { preHandler: createPermission }, async (request, reply) => {
    const parsed = createProductSchema.safeParse(request.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return reply.code(400).send({ message: firstIssue?.message || 'ข้อมูลสินค้าไม่ถูกต้อง' });
    }
    const principal = request.authPrincipal;
    if (!principal) return reply.code(401).send({ message: 'กรุณาเข้าสู่ระบบ' });
    try {
      const product = await options.stockService.createProduct(principal.userId, parsed.data);
      return reply.code(201).send({ product });
    } catch (error: unknown) {
      const code = typeof error === 'object' && error !== null && 'code' in error
        ? (error as { code: unknown }).code
        : undefined;
      if (code === '23505') {
        return reply.code(409).send({ message: 'รหัสสินค้า (Part No.) นี้มีอยู่ในระบบแล้ว' });
      }
      const message = error instanceof Error ? error.message : 'ไม่สามารถเพิ่มสินค้าได้';
      return reply.code(500).send({ message });
    }
  });

  app.get('/api/products/:id', { preHandler: readPermission }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const product = await options.stockService.getProductById(id);
    if (!product) return reply.code(404).send({ message: 'ไม่พบสินค้าที่ต้องการ' });
    return reply.send({ product });
  });

  app.put('/api/products/:id', { preHandler: updatePermission }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const parsed = updateProductSchema.safeParse(request.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return reply.code(400).send({ message: firstIssue?.message || 'ข้อมูลสินค้าไม่ถูกต้อง' });
    }
    const principal = request.authPrincipal;
    if (!principal) return reply.code(401).send({ message: 'กรุณาเข้าสู่ระบบ' });
    try {
      const product = await options.stockService.updateProduct(principal.userId, id, parsed.data);
      return reply.send({ product });
    } catch (error: unknown) {
      if (error instanceof StockOperationError) {
        return reply.code(error.statusCode).send({ message: error.message });
      }
      const code = typeof error === 'object' && error !== null && 'code' in error
        ? (error as { code: unknown }).code
        : undefined;
      if (code === '23505') {
        return reply.code(409).send({ message: 'รหัสสินค้า (Part No.) นี้มีอยู่ในระบบแล้ว' });
      }
      const message = error instanceof Error ? error.message : 'ไม่สามารถแก้ไขสินค้าได้';
      return reply.code(500).send({ message });
    }
  });

  app.patch('/api/products/:id/status', { preHandler: updatePermission }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const statusSchema = z.object({ isActive: z.boolean() });
    const parsed = statusSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ message: 'ข้อมูลสถานะไม่ถูกต้อง' });
    }
    const principal = request.authPrincipal;
    if (!principal) return reply.code(401).send({ message: 'กรุณาเข้าสู่ระบบ' });
    try {
      const product = await options.stockService.updateProduct(principal.userId, id, { isActive: parsed.data.isActive });
      return reply.send({
        success: true,
        message: parsed.data.isActive ? 'เปิดการใช้งานสินค้าเรียบร้อยแล้ว' : 'ปิดการใช้งานสินค้าเรียบร้อยแล้ว',
        product,
      });
    } catch (error: unknown) {
      if (error instanceof StockOperationError) {
        return reply.code(error.statusCode).send({ message: error.message });
      }
      const message = error instanceof Error ? error.message : 'ไม่สามารถเปลี่ยนสถานะสินค้าได้';
      return reply.code(500).send({ message });
    }
  });

  app.delete('/api/products/:id', { preHandler: updatePermission }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const principal = request.authPrincipal;
    if (!principal) return reply.code(401).send({ message: 'กรุณาเข้าสู่ระบบ' });
    try {
      const product = await options.stockService.updateProduct(principal.userId, id, { isActive: false });
      return reply.send({
        success: true,
        message: 'ปิดการใช้งานสินค้าเรียบร้อยแล้ว',
        product,
      });
    } catch (error: unknown) {
      if (error instanceof StockOperationError) {
        return reply.code(error.statusCode).send({ message: error.message });
      }
      const message = error instanceof Error ? error.message : 'ไม่สามารถปิดการใช้งานสินค้าได้';
      return reply.code(500).send({ message });
    }
  });

  app.post('/api/products/:id/reactivate', { preHandler: updatePermission }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const principal = request.authPrincipal;
    if (!principal) return reply.code(401).send({ message: 'กรุณาเข้าสู่ระบบ' });
    try {
      const product = await options.stockService.updateProduct(principal.userId, id, { isActive: true });
      return reply.send({
        success: true,
        message: 'เปิดการใช้งานสินค้าเรียบร้อยแล้ว',
        product,
      });
    } catch (error: unknown) {
      if (error instanceof StockOperationError) {
        return reply.code(error.statusCode).send({ message: error.message });
      }
      const message = error instanceof Error ? error.message : 'ไม่สามารถเปิดการใช้งานสินค้าได้';
      return reply.code(500).send({ message });
    }
  });

  app.post('/api/inventory/units', { preHandler: createPermission }, async (request, reply) => {
    const parsed = createUnitSchema.safeParse(request.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return reply.code(400).send({ message: firstIssue?.message || 'ข้อมูลหน่วยนับไม่ถูกต้อง' });
    }
    try {
      const unit = await options.stockService.createUnit(parsed.data);
      return reply.code(201).send({ unit });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'ไม่สามารถเพิ่มหน่วยนับได้';
      return reply.code(500).send({ message });
    }
  });

  app.post('/api/stock/issue', { preHandler: createPermission }, async (request, reply) => {
    const isBatch = Boolean(
      request.body &&
      typeof request.body === 'object' &&
      'items' in request.body &&
      Array.isArray((request.body as { items: unknown }).items),
    );
    const principal = request.authPrincipal;
    if (!principal) return reply.code(401).send({ message: 'กรุณาเข้าสู่ระบบ' });

    if (isBatch) {
      const parsed = stockIssueBatchSchema.safeParse(request.body);
      if (!parsed.success) {
        const firstIssue = parsed.error.issues[0];
        return reply.code(400).send({ message: firstIssue?.message || 'ข้อมูลการเบิกจ่ายไม่ถูกต้อง' });
      }
      try {
        const result = await options.stockService.issueStockBatch(principal.userId, parsed.data);
        if (options.notificationRepository) {
          void options.notificationRepository.syncLowAndOutOfStockNotifications(true);
        }
        return reply.code(200).send({ result });
      } catch (error) {
        return adjustmentErrorResponse(error, reply);
      }
    } else {
      const parsed = stockIssueSchema.safeParse(request.body);
      if (!parsed.success) {
        const firstIssue = parsed.error.issues[0];
        return reply.code(400).send({ message: firstIssue?.message || 'ข้อมูลการเบิกจ่ายไม่ถูกต้อง' });
      }
      try {
        const result = await options.stockService.issueStock(principal.userId, parsed.data);
        if (options.notificationRepository) {
          void options.notificationRepository.syncLowAndOutOfStockNotifications(true);
        }
        return reply.code(200).send({ result });
      } catch (error) {
        return adjustmentErrorResponse(error, reply);
      }
    }
  });

  // Requisitions (ใบเบิกพัสดุ / ใบยืมอุปกรณ์)
  app.post('/api/stock/requisitions', { preHandler: createPermission }, async (request, reply) => {
    const parsed = createRequisitionSchema.safeParse(request.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return reply.code(400).send({ message: firstIssue?.message || 'ข้อมูลใบเบิกไม่ถูกต้อง' });
    }
    const principal = request.authPrincipal;
    if (!principal) return reply.code(401).send({ message: 'กรุณาเข้าสู่ระบบ' });
    try {
      const result = await options.stockService.createRequisition(principal.userId, parsed.data);
      if (options.notificationRepository) {
        void options.notificationRepository.syncLowAndOutOfStockNotifications(true);
      }
      return reply.code(201).send({ result });
    } catch (error) {
      return adjustmentErrorResponse(error, reply);
    }
  });

  app.get('/api/stock/requisitions/pending', { preHandler: readPermission }, async (request, reply) => {
    const { q } = request.query as { q?: string };
    try {
      const requisitions = await options.stockService.getPendingRequisitions(q);
      return reply.send({ requisitions });
    } catch (error) {
      return adjustmentErrorResponse(error, reply);
    }
  });

  // Returns (รับคืนพัสดุตามใบเบิก)
  app.post('/api/stock/returns', { preHandler: createPermission }, async (request, reply) => {
    const parsed = recordReturnSchema.safeParse(request.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return reply.code(400).send({ message: firstIssue?.message || 'ข้อมูลการรับคืนไม่ถูกต้อง' });
    }
    const principal = request.authPrincipal;
    if (!principal) return reply.code(401).send({ message: 'กรุณาเข้าสู่ระบบ' });
    try {
      const result = await options.stockService.recordReturn(principal.userId, parsed.data);
      if (options.notificationRepository) {
        void options.notificationRepository.syncLowAndOutOfStockNotifications(true);
      }
      return reply.code(200).send({ result });
    } catch (error) {
      return adjustmentErrorResponse(error, reply);
    }
  });

  // Sales (บันทึกการขายสินค้า)
  app.post('/api/stock/sales', { preHandler: createPermission }, async (request, reply) => {
    const parsed = recordSaleSchema.safeParse(request.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return reply.code(400).send({ message: firstIssue?.message || 'ข้อมูลการขายไม่ถูกต้อง' });
    }
    const principal = request.authPrincipal;
    if (!principal) return reply.code(401).send({ message: 'กรุณาเข้าสู่ระบบ' });
    try {
      const result = await options.stockService.recordSale(principal.userId, parsed.data);
      if (options.notificationRepository) {
        void options.notificationRepository.syncLowAndOutOfStockNotifications(true);
      }
      return reply.code(201).send({ result });
    } catch (error) {
      return adjustmentErrorResponse(error, reply);
    }
  });

  app.post('/api/stock/receive', { preHandler: createPermission }, async (request, reply) => {
    const isBatch = Boolean(
      request.body &&
      typeof request.body === 'object' &&
      'items' in request.body &&
      Array.isArray((request.body as { items: unknown }).items),
    );
    const principal = request.authPrincipal;
    if (!principal) return reply.code(401).send({ message: 'กรุณาเข้าสู่ระบบ' });

    if (isBatch) {
      const parsed = stockReceiptBatchSchema.safeParse(request.body);
      if (!parsed.success) {
        const firstIssue = parsed.error.issues[0];
        return reply.code(400).send({ message: firstIssue?.message || 'ข้อมูลการรับเข้าไม่ถูกต้อง' });
      }
      try {
        const result = await options.stockService.receiveStockBatch(principal.userId, parsed.data);
        if (options.notificationRepository) {
          void options.notificationRepository.createNotification({
            userId: principal.userId,
            title: 'รับพัสดุเข้าคลังสำเร็จ',
            message: `รับพัสดุเข้าคลังสำเร็จ ${result.totalItems} รายการ`,
            type: 'info',
            link: '/products',
          });
        }
        return reply.code(200).send({ result });
      } catch (error) {
        return adjustmentErrorResponse(error, reply);
      }
    } else {
      const parsed = stockReceiptSchema.safeParse(request.body);
      if (!parsed.success) {
        const firstIssue = parsed.error.issues[0];
        return reply.code(400).send({ message: firstIssue?.message || 'ข้อมูลการรับเข้าไม่ถูกต้อง' });
      }
      try {
        const result = await options.stockService.receiveStock(principal.userId, parsed.data);
        if (options.notificationRepository) {
          void options.notificationRepository.createNotification({
            userId: principal.userId,
            title: 'รับพัสดุเข้าคลังสำเร็จ',
            message: `${result.partName} จำนวน +${result.receivedQuantity} หน่วย (คงเหลือใหม่: ${result.newStock})`,
            type: 'info',
            link: '/products',
          });
        }
        return reply.code(200).send({ result });
      } catch (error) {
        return adjustmentErrorResponse(error, reply);
      }
    }
  });

  app.post('/api/stock/adjustments', { preHandler: createPermission }, async (request, reply) => {
    const parsed = stockAdjustmentDraftSchema.safeParse(request.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return reply.code(400).send({ message: firstIssue?.message || 'ข้อมูลใบปรับสต็อกไม่ถูกต้อง' });
    }
    const principal = request.authPrincipal;
    if (!principal) return reply.code(401).send({ message: 'กรุณาเข้าสู่ระบบ' });
    try {
      const adjustment = await options.adjustmentService.createDraft(
        requestActor(principal.userId, principal.roles, principal.permissions), parsed.data,
      );
      if (options.notificationRepository) {
        void options.notificationRepository.broadcastToRole('admin', {
          title: `มีใบปรับปรุงสต็อกรออนุมัติ: ${adjustment.adjustmentNo}`,
          message: `เหตุผล: ${parsed.data.reason}`,
          type: 'reminder',
          link: '/adjustments',
        });
      }
      return reply.code(201).send({ adjustment });
    } catch (error) {
      return adjustmentErrorResponse(error, reply);
    }
  });

  app.get('/api/stock/adjustments', { preHandler: readPermission }, async (request, reply) => {
    const principal = request.authPrincipal;
    if (!principal) return reply.code(401).send({ message: 'กรุณาเข้าสู่ระบบ' });
    const { q } = request.query as { q?: string };
    try {
      const adjustments = await options.adjustmentService.listAdjustments(
        requestActor(principal.userId, principal.roles, principal.permissions),
        q,
      );
      return reply.send({ adjustments });
    } catch (error) {
      return adjustmentErrorResponse(error, reply);
    }
  });

  app.get<{ Params: { adjustmentId: string } }>('/api/stock/adjustments/:adjustmentId', { preHandler: readPermission }, async (request, reply) => {
    const parsed = adjustmentParamsSchema.safeParse(request.params);
    if (!parsed.success) return reply.code(400).send({ message: 'รหัสใบปรับสต็อกไม่ถูกต้อง' });
    const principal = request.authPrincipal;
    if (!principal) return reply.code(401).send({ message: 'กรุณาเข้าสู่ระบบ' });
    try {
      const adjustment = await options.adjustmentService.getAdjustment(
        requestActor(principal.userId, principal.roles, principal.permissions), parsed.data.adjustmentId,
      );
      if (!adjustment) return reply.code(404).send({ message: 'ไม่พบใบปรับสต็อก' });
      return reply.send({ adjustment });
    } catch (error) {
      return adjustmentErrorResponse(error, reply);
    }
  });

  app.patch<{ Params: { adjustmentId: string; lineId: string } }>(
    '/api/stock/adjustments/:adjustmentId/lines/:lineId', { preHandler: updatePermission }, async (request, reply) => {
      const params = adjustmentLineParamsSchema.safeParse(request.params);
      const body = quantityAfterSchema.safeParse(request.body);
      if (!params.success || !body.success) return reply.code(400).send({ message: 'ข้อมูลรายการปรับสต็อกไม่ถูกต้อง' });
      const principal = request.authPrincipal;
      if (!principal) return reply.code(401).send({ message: 'กรุณาเข้าสู่ระบบ' });
      try {
        const updated = await options.adjustmentService.updateDraftLine(
          requestActor(principal.userId, principal.roles, principal.permissions),
          params.data.adjustmentId, params.data.lineId, body.data.quantityAfter,
        );
        if (!updated) return reply.code(404).send({ message: 'ไม่พบรายการร่างที่แก้ไขได้' });
        return reply.send({ updated: true });
      } catch (error) {
        return adjustmentErrorResponse(error, reply);
      }
    },
  );

  app.post<{ Params: { adjustmentId: string } }>(
    '/api/stock/adjustments/:adjustmentId/approve', { preHandler: approvePermission }, async (request, reply) => {
      const parsed = adjustmentParamsSchema.safeParse(request.params);
      if (!parsed.success) return reply.code(400).send({ message: 'รหัสใบปรับสต็อกไม่ถูกต้อง' });
      const principal = request.authPrincipal;
      if (!principal) return reply.code(401).send({ message: 'กรุณาเข้าสู่ระบบ' });
      try {
        const actor = requestActor(principal.userId, principal.roles, principal.permissions);
        const approved = await options.adjustmentService.approveAdjustment(actor, parsed.data.adjustmentId);
        if (!approved) return reply.code(409).send({ message: 'ไม่สามารถอนุมัติใบปรับสต็อกนี้ได้' });

        if (options.notificationRepository) {
          try {
            const detail = await options.adjustmentService.getAdjustment(actor, parsed.data.adjustmentId);
            if (detail?.adjustedBy) {
              void options.notificationRepository.createNotification({
                userId: detail.adjustedBy,
                title: `ใบปรับปรุงสต็อกได้รับการอนุมัติแล้ว: ${detail.adjustmentNo}`,
                message: 'ผู้ดูแลระบบได้อนุมัติและปรับปรุงยอดสต็อกจริงเรียบร้อยแล้ว',
                type: 'success',
                link: '/adjustments',
              });
            }
            void options.notificationRepository.syncLowAndOutOfStockNotifications(true);
          } catch {
            // non-critical notification error
          }
        }

        return reply.send({ approved: true });
      } catch (error) {
        return adjustmentErrorResponse(error, reply);
      }
    },
  );
}
