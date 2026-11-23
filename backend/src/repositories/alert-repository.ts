import { Pool } from 'pg';

export interface EvaluatedLowStockItem {
  itemId: string;
  partNo: string;
  partName: string;
  barcode: string | null;
  categoryName: string | null;
  brandName: string | null;
  totalQuantityOnHand: string;
  reorderPoint: string;
  suggestedReorderQuantity: string;
  warehouses: Array<{
    warehouseId: string;
    warehouseName: string;
    warehouseCode: string;
    managerId: string;
    managerName: string;
    managerEmail: string;
  }>;
}

export interface AlertLogRecord {
  id?: string;
  eventId: string;
  itemId: string;
  warehouseId: string;
  recipientUserId: string;
  quantityOnHand: string;
  reorderPoint: string;
  deliveryStatus: 'pending' | 'sent' | 'failed';
  attemptCount: number;
  detectedAt?: Date;
  sentAt?: Date | null;
  lastError?: string | null;
}

export interface AlertHistoryItem {
  id: string;
  eventId: string;
  itemId: string;
  partNo: string;
  partName: string;
  warehouseId: string;
  warehouseName: string;
  recipientUserId: string;
  recipientName: string;
  recipientEmail: string;
  quantityOnHand: string;
  reorderPoint: string;
  deliveryStatus: string;
  attemptCount: number;
  detectedAt: string;
  sentAt: string | null;
  lastError: string | null;
}

export interface IAlertRepository {
  findLowStockCandidates(): Promise<EvaluatedLowStockItem[]>;
  isEmailNotificationEnabled(userId: string): Promise<boolean>;
  getLastSentAlertTime(itemId: string, recipientUserId: string): Promise<Date | null>;
  createAlertLog(entry: AlertLogRecord): Promise<string>;
  updateAlertLogDelivery(id: string, status: 'sent' | 'failed', error?: string): Promise<void>;
  getAlertHistory(limit?: number, offset?: number): Promise<AlertHistoryItem[]>;
}

export class PostgresAlertRepository implements IAlertRepository {
  constructor(private readonly pool: Pool) {}

  async findLowStockCandidates(): Promise<EvaluatedLowStockItem[]> {
    // 1. Find all active non-service items whose global on-hand sum <= reorder_point
    const itemsQuery = `
      SELECT
        i.id AS item_id,
        i.part_no,
        i.part_name,
        i.barcode,
        c.name AS category_name,
        b.name AS brand_name,
        COALESCE(SUM(sb.quantity_on_hand), 0)::numeric(12, 3) AS total_on_hand,
        i.reorder_point::numeric(12, 3) AS reorder_point
      FROM inventory.items i
      LEFT JOIN inventory.item_categories c ON c.id = i.category_id
      LEFT JOIN inventory.brands b ON b.id = i.brand_id
      LEFT JOIN inventory.stock_balances sb ON sb.item_id = i.id
      WHERE i.is_active = true
        AND i.reorder_point IS NOT NULL
        AND i.item_type != 'service'
      GROUP BY i.id, i.part_no, i.part_name, i.barcode, c.name, b.name, i.reorder_point
      HAVING COALESCE(SUM(sb.quantity_on_hand), 0) <= i.reorder_point
      ORDER BY i.part_no ASC
    `;

    const { rows: itemRows } = await this.pool.query(itemsQuery);
    if (itemRows.length === 0) {
      return [];
    }

    // 2. Fetch default warehouses in case an item has no balances in any warehouse
    const defaultWarehouseQuery = `
      SELECT
        w.id AS warehouse_id,
        w.name AS warehouse_name,
        w.code AS warehouse_code,
        u.id AS manager_id,
        u.name AS manager_name,
        u.email AS manager_email
      FROM inventory.warehouses w
      JOIN core.users u ON u.id = w.manager_id
      WHERE w.status = 'active'
        AND w.is_default = true
        AND u.is_active = true
    `;
    const { rows: defaultWhRows } = await this.pool.query(defaultWarehouseQuery);

    // If no default warehouse is marked is_default = true, get any active warehouse with active manager
    let fallbackWarehouses = defaultWhRows;
    if (fallbackWarehouses.length === 0) {
      const activeWarehouseQuery = `
        SELECT
          w.id AS warehouse_id,
          w.name AS warehouse_name,
          w.code AS warehouse_code,
          u.id AS manager_id,
          u.name AS manager_name,
          u.email AS manager_email
        FROM inventory.warehouses w
        JOIN core.users u ON u.id = w.manager_id
        WHERE w.status = 'active'
          AND u.is_active = true
        ORDER BY w.name ASC
        LIMIT 1
      `;
      const { rows: anyActiveWhRows } = await this.pool.query(activeWarehouseQuery);
      fallbackWarehouses = anyActiveWhRows;
    }

    // 3. For each item, find warehouses holding this item (records in stock_balances)
    const itemIds = itemRows.map((r) => r.item_id);
    const warehouseQuery = `
      SELECT DISTINCT
        sb.item_id,
        w.id AS warehouse_id,
        w.name AS warehouse_name,
        w.code AS warehouse_code,
        u.id AS manager_id,
        u.name AS manager_name,
        u.email AS manager_email
      FROM inventory.stock_balances sb
      JOIN inventory.warehouses w ON w.id = sb.warehouse_id
      JOIN core.users u ON u.id = w.manager_id
      WHERE sb.item_id = ANY($1::uuid[])
        AND w.status = 'active'
        AND u.is_active = true
      ORDER BY w.name ASC
    `;

    const { rows: whRows } = await this.pool.query(warehouseQuery, [itemIds]);
    const warehousesByItem = new Map<string, typeof whRows>();
    for (const row of whRows) {
      const existing = warehousesByItem.get(row.item_id) ?? [];
      existing.push(row);
      warehousesByItem.set(row.item_id, existing);
    }

    // 4. Combine into result structures
    return itemRows.map((item) => {
      let targetWarehouses = warehousesByItem.get(item.item_id) ?? [];
      if (targetWarehouses.length === 0) {
        targetWarehouses = fallbackWarehouses;
      }

      const totalOnHand = String(item.total_on_hand ?? '0.000');
      const reorderPoint = String(item.reorder_point ?? '0.000');
      const diff = Number(reorderPoint) - Number(totalOnHand);
      const suggestedReorder = diff > 0 ? diff.toFixed(3) : '0.000';

      return {
        itemId: item.item_id,
        partNo: item.part_no,
        partName: item.part_name,
        barcode: item.barcode ?? null,
        categoryName: item.category_name ?? null,
        brandName: item.brand_name ?? null,
        totalQuantityOnHand: totalOnHand,
        reorderPoint,
        suggestedReorderQuantity: suggestedReorder,
        warehouses: targetWarehouses.map((wh) => ({
          warehouseId: wh.warehouse_id,
          warehouseName: wh.warehouse_name,
          warehouseCode: wh.warehouse_code,
          managerId: wh.manager_id,
          managerName: wh.manager_name,
          managerEmail: wh.manager_email,
        })),
      };
    });
  }

  async isEmailNotificationEnabled(userId: string): Promise<boolean> {
    const query = `
      SELECT is_enabled
      FROM core.notification_preferences
      WHERE user_id = $1 AND channel = 'email'
      LIMIT 1
    `;
    const { rows } = await this.pool.query(query, [userId]);
    // Opt-out model: if no preference record, default is enabled (true)
    if (rows.length === 0) {
      return true;
    }
    return Boolean(rows[0].is_enabled);
  }

  async getLastSentAlertTime(itemId: string, recipientUserId: string): Promise<Date | null> {
    const query = `
      SELECT sent_at
      FROM stock_app.alert_log
      WHERE item_id = $1
        AND recipient_user_id = $2
        AND delivery_status = 'sent'
        AND sent_at IS NOT NULL
      ORDER BY sent_at DESC
      LIMIT 1
    `;
    const { rows } = await this.pool.query(query, [itemId, recipientUserId]);
    if (rows.length === 0 || !rows[0].sent_at) {
      return null;
    }
    return new Date(rows[0].sent_at);
  }

  async createAlertLog(entry: AlertLogRecord): Promise<string> {
    const query = `
      INSERT INTO stock_app.alert_log (
        event_id,
        item_id,
        warehouse_id,
        recipient_user_id,
        quantity_on_hand,
        reorder_point,
        delivery_status,
        attempt_count,
        detected_at,
        sent_at,
        last_error
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8,
        COALESCE($9, NOW()), $10, $11
      )
      RETURNING id
    `;
    const values = [
      entry.eventId,
      entry.itemId,
      entry.warehouseId,
      entry.recipientUserId,
      entry.quantityOnHand,
      entry.reorderPoint,
      entry.deliveryStatus,
      entry.attemptCount,
      entry.detectedAt ?? new Date(),
      entry.sentAt ?? null,
      entry.lastError ?? null,
    ];

    const { rows } = await this.pool.query(query, values);
    return rows[0].id;
  }

  async updateAlertLogDelivery(id: string, status: 'sent' | 'failed', error?: string): Promise<void> {
    const query = `
      UPDATE stock_app.alert_log
      SET
        delivery_status = $2,
        attempt_count = attempt_count + 1,
        sent_at = CASE WHEN $2 = 'sent' THEN NOW() ELSE sent_at END,
        last_error = $3
      WHERE id = $1
    `;
    await this.pool.query(query, [id, status, error ?? null]);
  }

  async getAlertHistory(limit = 50, offset = 0): Promise<AlertHistoryItem[]> {
    const safeLimit = Math.min(Math.max(1, limit), 100);
    const safeOffset = Math.max(0, offset);

    const query = `
      SELECT
        l.id,
        l.event_id,
        l.item_id,
        i.part_no,
        i.part_name,
        l.warehouse_id,
        w.name AS warehouse_name,
        l.recipient_user_id,
        u.name AS recipient_name,
        u.email AS recipient_email,
        l.quantity_on_hand::text AS quantity_on_hand,
        l.reorder_point::text AS reorder_point,
        l.delivery_status,
        l.attempt_count,
        l.detected_at::text AS detected_at,
        l.sent_at::text AS sent_at,
        l.last_error
      FROM stock_app.alert_log l
      JOIN inventory.items i ON i.id = l.item_id
      JOIN inventory.warehouses w ON w.id = l.warehouse_id
      JOIN core.users u ON u.id = l.recipient_user_id
      ORDER BY l.detected_at DESC
      LIMIT $1 OFFSET $2
    `;

    const { rows } = await this.pool.query(query, [safeLimit, safeOffset]);
    return rows.map((r) => ({
      id: r.id,
      eventId: r.event_id,
      itemId: r.item_id,
      partNo: r.part_no,
      partName: r.part_name,
      warehouseId: r.warehouse_id,
      warehouseName: r.warehouse_name,
      recipientUserId: r.recipient_user_id,
      recipientName: r.recipient_name,
      recipientEmail: r.recipient_email,
      quantityOnHand: r.quantity_on_hand,
      reorderPoint: r.reorder_point,
      deliveryStatus: r.delivery_status,
      attemptCount: r.attempt_count,
      detectedAt: r.detected_at,
      sentAt: r.sent_at ?? null,
      lastError: r.last_error ?? null,
    }));
  }
}
