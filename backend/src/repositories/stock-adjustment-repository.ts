import { randomUUID } from 'node:crypto';
import type { Pool, PoolClient } from 'pg';
import type { StockAdjustmentDraftInput } from '../services/stock-adjustment-service.js';

export interface StockAdjustmentActor {
  userId: string;
  isAdmin: boolean;
  isStaff?: boolean;
  canRead?: boolean;
  canCreate?: boolean;
  canUpdate?: boolean;
}

export interface StockAdjustmentResult {
  id: string;
  adjustmentNo: string;
  status: 'draft' | 'pending' | 'approved' | 'rejected' | 'cancelled' | string;
}

export interface StockAdjustmentLineResult {
  id: string;
  itemId: string;
  partName: string;
  partNo: string | null;
  warehouseId: string;
  warehouseName: string;
  locationId: string;
  lotId: string | null;
  quantityBefore: string;
  quantityAfter: string;
  difference: string;
}

export interface StockAdjustmentDetail extends StockAdjustmentResult {
  reason: string;
  adjustedBy: string;
  createdAt: string;
  lines: StockAdjustmentLineResult[];
}

export interface StockAdjustmentListItem {
  id: string;
  adjustmentNo: string;
  status: 'draft' | 'pending' | 'approved' | 'rejected' | 'cancelled' | string;
  reason: string;
  createdAt: string;
  creatorName: string | null;
}

export class StockAdjustmentError extends Error {
  constructor(readonly statusCode: number, message: string) {
    super(message);
    this.name = 'StockAdjustmentError';
  }
}

/** Uses the schema's draft/approved lifecycle; stock quantities are only changed by existing triggers. */
export class PostgresStockAdjustmentRepository {
  constructor(private readonly pool: Pool) { }

  async createDraft(actor: StockAdjustmentActor, input: StockAdjustmentDraftInput): Promise<StockAdjustmentResult> {
    const client = await this.pool.connect();
    const id = randomUUID();
    const adjustmentNo = `ADJ-${id.replaceAll('-', '').toUpperCase()}`;

    try {
      await client.query('BEGIN');
      await client.query(
        `INSERT INTO inventory.stock_adjustments (id, adjustment_no, reason, adjusted_by, status)
         VALUES ($1, $2, $3, $4, 'draft')`,
        [id, adjustmentNo, input.reason, actor.userId],
      );

      for (const line of input.lines) {
        const warehouse = await client.query<{ managerId: string | null; status: string }>(
          `SELECT manager_id AS "managerId", status::text AS status
           FROM inventory.warehouses WHERE id = $1`,
          [line.warehouseId],
        );
        const warehouseRow = warehouse.rows[0];
        if (!warehouseRow || warehouseRow.status !== 'active') {
          throw new StockAdjustmentError(404, 'ไม่พบคลังที่เปิดใช้งาน');
        }
        const canManageWarehouse =
          actor.isAdmin ||
          actor.isStaff ||
          actor.canCreate ||
          warehouseRow.managerId === actor.userId;
        if (!canManageWarehouse) {
          throw new StockAdjustmentError(403, 'คุณไม่มีสิทธิ์ปรับสต็อกในคลังนี้');
        }

        const itemResult = await client.query<{ trackingType: string }>(
          `SELECT tracking_type::text AS "trackingType"
           FROM inventory.items WHERE id = $1 AND is_active = true`,
          [line.itemId],
        );
        const trackingType = itemResult.rows[0]?.trackingType;
        if (!trackingType) throw new StockAdjustmentError(404, 'ไม่พบสินค้าที่เปิดใช้งาน');
        if (trackingType === 'by_serial') {
          throw new StockAdjustmentError(400, 'สินค้าที่ติดตามราย serial ยังปรับผ่านเอกสารนี้ไม่ได้');
        }
        if (trackingType === 'by_lot' && !line.lotId) {
          throw new StockAdjustmentError(400, 'กรุณาระบุ lot ของสินค้านี้');
        }
        if (line.lotId) {
          const lotResult = await client.query(
            'SELECT 1 FROM inventory.item_lots WHERE id = $1 AND item_id = $2',
            [line.lotId, line.itemId],
          );
          if (!lotResult.rows[0]) throw new StockAdjustmentError(400, 'lot ไม่ตรงกับสินค้า');
        }

        let locationId = line.locationId;
        if (!locationId) {
          const locRes = await client.query<{ id: string }>(
            `SELECT id FROM inventory.warehouse_locations
             WHERE warehouse_id = $1 AND is_default = true LIMIT 1`,
            [line.warehouseId],
          );
          locationId = locRes.rows[0]?.id;
          if (!locationId) {
            const anyLoc = await client.query<{ id: string }>(
              `SELECT id FROM inventory.warehouse_locations
               WHERE warehouse_id = $1 LIMIT 1`,
              [line.warehouseId],
            );
            locationId = anyLoc.rows[0]?.id;
          }
        }
        if (!locationId) throw new StockAdjustmentError(400, 'ไม่พบตำแหน่งจัดเก็บในคลังนี้');

        const locationResult = await client.query(
          'SELECT 1 FROM inventory.warehouse_locations WHERE id = $1 AND warehouse_id = $2',
          [locationId, line.warehouseId],
        );
        if (!locationResult.rows[0]) throw new StockAdjustmentError(400, 'ตำแหน่งจัดเก็บไม่ตรงกับคลัง');

        const beforeResult = await client.query<{ quantityBefore: string }>(
          `SELECT COALESCE(SUM(quantity_on_hand), 0.000)::text AS "quantityBefore"
           FROM inventory.stock_location_balances
           WHERE item_id = $1 AND warehouse_id = $2 AND location_id = $3
             AND lot_id IS NOT DISTINCT FROM $4::uuid`,
          [line.itemId, line.warehouseId, locationId, line.lotId ?? null],
        );
        const quantityBefore = beforeResult.rows[0]?.quantityBefore;
        if (quantityBefore === undefined) throw new Error('Could not read the current location balance.');

        await client.query(
          `INSERT INTO inventory.stock_adjustment_lines
             (adjustment_id, item_id, warehouse_id, location_id, lot_id, item_unit_id,
              quantity_before, quantity_after)
           VALUES ($1, $2, $3, $4, $5, NULL, $6, $7)`,
          [id, line.itemId, line.warehouseId, locationId, line.lotId ?? null,
            quantityBefore, line.quantityAfter],
        );
      }

      await client.query('COMMIT');
      return { id, adjustmentNo, status: 'draft' };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async getAdjustment(actor: StockAdjustmentActor, adjustmentId: string): Promise<StockAdjustmentDetail | null> {
    const hasReadAccess = Boolean(actor.isAdmin || actor.isStaff || actor.canRead);
    const trimmedId = adjustmentId.trim();
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(trimmedId);
    const idCondition = isUuid ? 'id = $1::uuid' : 'UPPER(adjustment_no) = UPPER($1)';

    const headerResult = await this.pool.query<Omit<StockAdjustmentDetail, 'lines'>>(
      `SELECT id, adjustment_no AS "adjustmentNo", reason, adjusted_by AS "adjustedBy",
              status::text AS status, created_at::text AS "createdAt"
       FROM inventory.stock_adjustments
       WHERE ${idCondition}
         AND ($2::boolean OR (
         NOT EXISTS (
           SELECT 1
           FROM inventory.stock_adjustment_lines AS scoped_line
           JOIN inventory.warehouses AS scoped_warehouse ON scoped_warehouse.id = scoped_line.warehouse_id
           WHERE scoped_line.adjustment_id = inventory.stock_adjustments.id
             AND scoped_warehouse.manager_id IS DISTINCT FROM $3
         )
       ))`,
      [trimmedId, hasReadAccess, actor.userId],
    );
    const header = headerResult.rows[0];
    if (!header) return null;

    const lineResult = await this.pool.query<StockAdjustmentLineResult>(
      `SELECT line.id, line.item_id AS "itemId", item.part_name AS "partName",
              item.part_no AS "partNo", line.warehouse_id AS "warehouseId",
              warehouse.name AS "warehouseName", line.location_id AS "locationId",
              line.lot_id AS "lotId", line.quantity_before::text AS "quantityBefore",
              line.quantity_after::text AS "quantityAfter", line.difference::text AS difference
       FROM inventory.stock_adjustment_lines AS line
       JOIN inventory.items AS item ON item.id = line.item_id
       JOIN inventory.warehouses AS warehouse ON warehouse.id = line.warehouse_id
       JOIN inventory.stock_adjustments AS adjustment ON adjustment.id = line.adjustment_id
       WHERE line.adjustment_id = $1
         AND ($2::boolean OR warehouse.manager_id = $3)
       ORDER BY line.id`,
      [header.id, hasReadAccess, actor.userId],
    );
    return { ...header, status: header.status as StockAdjustmentDetail['status'], lines: lineResult.rows };
  }

  async updateDraftLine(
    actor: StockAdjustmentActor,
    adjustmentId: string,
    lineId: string,
    quantityAfter: string,
  ): Promise<boolean> {
    const hasUpdateAccess = Boolean(actor.isAdmin || actor.isStaff || actor.canUpdate);
    const trimmedId = adjustmentId.trim();
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(trimmedId);

    let targetId = trimmedId;
    if (!isUuid) {
      const found = await this.pool.query<{ id: string }>(
        'SELECT id FROM inventory.stock_adjustments WHERE UPPER(adjustment_no) = UPPER($1) LIMIT 1',
        [trimmedId],
      );
      if (!found.rows[0]) return false;
      targetId = found.rows[0].id;
    }

    const result = await this.pool.query(
      `UPDATE inventory.stock_adjustment_lines AS line
       SET quantity_after = $4
       FROM inventory.stock_adjustments AS adjustment,
            inventory.warehouses AS warehouse
       WHERE line.id = $1 AND line.adjustment_id = $2
         AND adjustment.id = line.adjustment_id AND (adjustment.status = 'draft' OR adjustment.status = 'pending')
         AND warehouse.id = line.warehouse_id
         AND ($3::boolean OR warehouse.manager_id = $5)`,
      [lineId, targetId, hasUpdateAccess, quantityAfter, actor.userId],
    );
    return (result.rowCount ?? 0) > 0;
  }

  async approveAdjustment(actor: StockAdjustmentActor, adjustmentId: string): Promise<boolean> {
    if (!actor.isAdmin) return false;
    const trimmedId = adjustmentId.trim();
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(trimmedId);

    let targetId = trimmedId;
    if (!isUuid) {
      const found = await this.pool.query<{ id: string }>(
        'SELECT id FROM inventory.stock_adjustments WHERE UPPER(adjustment_no) = UPPER($1) LIMIT 1',
        [trimmedId],
      );
      if (!found.rows[0]) return false;
      targetId = found.rows[0].id;
    }

    const client: PoolClient = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const result = await client.query<{ approved: { success?: boolean } | boolean }>(
        'SELECT stock_app.approve_stock_adjustment($1, $2) AS approved',
        [targetId, actor.userId],
      );
      const isApproved =
        typeof result.rows[0]?.approved === 'object' && result.rows[0]?.approved !== null
          ? Boolean((result.rows[0].approved as { success?: boolean }).success)
          : Boolean(result.rows[0]?.approved);
      if (!isApproved) {
        await client.query('ROLLBACK');
        return false;
      }
      await client.query(
        `INSERT INTO core.audit_logs (actor_user_id, action, entity_type, entity_id, description, severity)
         VALUES ($1, 'stock_adjustment.approve', 'stock_adjustment', $2, 'Stock adjustment approved', 'info'::core.audit_severity)`,
        [actor.userId, targetId],
      );
      await client.query('COMMIT');
      return true;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async listAdjustments(_actor: StockAdjustmentActor, search?: string): Promise<StockAdjustmentListItem[]> {
    const searchPattern = search && search.trim() ? `%${search.trim().replace(/[%_]/g, '\\$&')}%` : null;
    const result = await this.pool.query<StockAdjustmentListItem>(
      `SELECT a.id, 
              a.adjustment_no AS "adjustmentNo", 
              a.status::text AS status, 
              a.reason, 
              a.created_at::text AS "createdAt", 
              u.name AS "creatorName"
       FROM inventory.stock_adjustments a
       LEFT JOIN core.users u ON u.id = a.adjusted_by
       WHERE ($1::text IS NULL
         OR a.adjustment_no ILIKE $1
         OR a.reason ILIKE $1
         OR u.name ILIKE $1)
       ORDER BY a.created_at DESC
       LIMIT 50`,
      [searchPattern],
    );
    return result.rows;
  }
}

export type StockAdjustmentRepository = Pick<
  PostgresStockAdjustmentRepository,
  'createDraft' | 'getAdjustment' | 'updateDraftLine' | 'approveAdjustment' | 'listAdjustments'
>;
