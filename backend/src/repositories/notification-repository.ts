import type { Pool } from 'pg';

export interface AppNotification {
  id: string;
  userId: string;
  moduleId: string | null;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'reminder' | 'update';
  isRead: boolean;
  link: string | null;
  createdAt: string;
}

export interface CreateNotificationInput {
  userId: string;
  title: string;
  message: string;
  type?: 'info' | 'success' | 'warning' | 'error' | 'reminder' | 'update';
  link?: string | null;
  createdBy?: string | null;
}

export class PostgresNotificationRepository {
  private lastSyncTimestamp = 0;

  constructor(private readonly pool: Pool) {}

  /**
   * Automatically detects out-of-stock and low-stock items in the database
   * and creates in-app notifications for Admin and Staff users.
   * Throttled to run at most once every 30 seconds unless force=true.
   */
  async syncLowAndOutOfStockNotifications(force = false): Promise<number> {
    const now = Date.now();
    if (!force && now - this.lastSyncTimestamp < 30000) {
      return 0;
    }
    this.lastSyncTimestamp = now;

    try {
      const lowOutItems = await this.pool.query<{
        id: string;
        partNo: string;
        partName: string;
        reorderPoint: string | null;
        quantityOnHand: string;
      }>(
        `SELECT i.id,
                i.part_no AS "partNo",
                i.part_name AS "partName",
                i.reorder_point AS "reorderPoint",
                COALESCE(SUM(sb.quantity_on_hand), 0)::text AS "quantityOnHand"
         FROM inventory.items i
         LEFT JOIN inventory.stock_balances sb ON sb.item_id = i.id
         WHERE i.is_active = true
         GROUP BY i.id
         HAVING COALESCE(SUM(sb.quantity_on_hand), 0) <= 0
            OR (i.reorder_point IS NOT NULL AND COALESCE(SUM(sb.quantity_on_hand), 0) <= i.reorder_point)`,
      );

      let createdCount = 0;
      for (const item of lowOutItems.rows) {
        const onHand = parseFloat(item.quantityOnHand);
        const isOutOfStock = onHand <= 0;
        const reorderPoint = item.reorderPoint ? parseFloat(item.reorderPoint) : 0;

        // Check if an unread notification or recent notification for this item already exists
        const existing = await this.pool.query(
          `SELECT 1 FROM core.notifications
           WHERE (title LIKE '%' || $1 || '%' OR message LIKE '%' || $2 || '%')
             AND (is_read = false OR created_at > NOW() - INTERVAL '12 hours')
           LIMIT 1`,
          [item.partNo, item.partNo],
        );

        if (existing.rowCount && existing.rowCount > 0) {
          continue;
        }

        const title = isOutOfStock
          ? `🚨 สินค้าหมดสต็อก: ${item.partName}`
          : `⚠️ สินค้าใกล้หมดสต็อก: ${item.partName}`;

        const message = isOutOfStock
          ? `รหัสพัสดุ ${item.partNo} สินค้าหมดสต็อกแล้ว (คงเหลือ 0) กรุณาจัดซื้อหรือสั่งเพิ่มทันที`
          : `รหัสพัสดุ ${item.partNo} คงเหลือ ${onHand} (ต่ำกว่าจุดสั่งซื้อ ${reorderPoint})`;

        const type = isOutOfStock ? 'error' : 'warning';

        // Broadcast to admin and staff roles
        await this.broadcastToRole('admin', {
          title,
          message,
          type,
          link: '/products',
        });
        await this.broadcastToRole('staff', {
          title,
          message,
          type,
          link: '/products',
        });

        createdCount++;
      }

      return createdCount;
    } catch (err) {
      console.error('Error syncing low and out of stock notifications:', err);
      return 0;
    }
  }

  async getUserNotifications(userId: string, limit = 30): Promise<AppNotification[]> {
    const res = await this.pool.query<AppNotification>(
      `SELECT id,
              user_id AS "userId",
              module_id AS "moduleId",
              title,
              message,
              type,
              is_read AS "isRead",
              link,
              created_at::text AS "createdAt"
       FROM core.notifications
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT $2`,
      [userId, limit],
    );
    return res.rows;
  }

  async getUnreadCount(userId: string): Promise<number> {
    const res = await this.pool.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count
       FROM core.notifications
       WHERE user_id = $1 AND is_read = false`,
      [userId],
    );
    return parseInt(res.rows[0]?.count ?? '0', 10);
  }

  async markAsRead(notificationId: string, userId: string): Promise<boolean> {
    const res = await this.pool.query(
      `UPDATE core.notifications
       SET is_read = true, updated_at = NOW()
       WHERE id = $1 AND user_id = $2`,
      [notificationId, userId],
    );
    return (res.rowCount ?? 0) > 0;
  }

  async markAllAsRead(userId: string): Promise<number> {
    const res = await this.pool.query(
      `UPDATE core.notifications
       SET is_read = true, updated_at = NOW()
       WHERE user_id = $1 AND is_read = false`,
      [userId],
    );
    return res.rowCount ?? 0;
  }

  async createNotification(input: CreateNotificationInput): Promise<string> {
    const res = await this.pool.query<{ id: string }>(
      `INSERT INTO core.notifications (user_id, title, message, type, link, created_by)
       VALUES ($1, $2, $3, $4::core.notification_type, $5, $6)
       RETURNING id`,
      [
        input.userId,
        input.title,
        input.message,
        input.type || 'info',
        input.link ?? null,
        input.createdBy ?? null,
      ],
    );
    const row = res.rows[0];
    if (!row) throw new Error('Failed to create notification');
    return row.id;
  }

  /** Sends a notification to all active users with a specified role name (e.g. 'admin' or 'staff') */
  async broadcastToRole(roleName: string, notification: Omit<CreateNotificationInput, 'userId'>): Promise<number> {
    const userRes = await this.pool.query<{ id: string }>(
      `SELECT DISTINCT u.id
       FROM core.users u
       JOIN core.user_roles ur ON ur.user_id = u.id
       JOIN core.roles r ON r.id = ur.role_id
       WHERE r.name = $1 AND u.is_active = true`,
      [roleName],
    );
    let count = 0;
    for (const row of userRes.rows) {
      await this.createNotification({ ...notification, userId: row.id });
      count++;
    }
    return count;
  }

  /** Sends a notification to warehouse managers responsible for a specific warehouse */
  async notifyWarehouseManagers(warehouseId: string, notification: Omit<CreateNotificationInput, 'userId'>): Promise<number> {
    const res = await this.pool.query<{ manager_id: string }>(
      `SELECT manager_id FROM inventory.warehouses WHERE id = $1 AND manager_id IS NOT NULL`,
      [warehouseId],
    );
    const managerId = res.rows[0]?.manager_id;
    if (managerId) {
      await this.createNotification({ ...notification, userId: managerId });
      return 1;
    }
    // Fallback to broadcasting to admin if no specific manager is set
    return this.broadcastToRole('admin', notification);
  }
}
