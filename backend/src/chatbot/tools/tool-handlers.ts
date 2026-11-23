import { Pool } from 'pg';

export function escapeSqlWildcards(input: string): string {
  return input.replace(/[%_\\]/g, '\\$&');
}

export interface ChatbotToolHandlers {
  execute(name: string, args: Record<string, unknown>): Promise<unknown>;
}

export class PostgresChatbotToolHandlers implements ChatbotToolHandlers {
  constructor(private readonly pool: Pool) {}

  async execute(name: string, args: Record<string, unknown>): Promise<unknown> {
    switch (name) {
      case 'get_stock':
        return this.getStock(String(args.query ?? ''));
      case 'search_products':
        return this.searchProducts(
          String(args.query ?? ''),
          args.category ? String(args.category) : undefined,
          Boolean(args.in_stock_only),
        );
      case 'list_low_stock':
        return this.listLowStock(args.category ? String(args.category) : undefined);
      case 'get_equivalent_products':
        return this.getEquivalentProducts(String(args.query ?? ''));
      default:
        return { error: `ไม่รู้จักฟังก์ชันเครื่องมือ: "${name}"` };
    }
  }

  private async getStock(query: string) {
    const trimmed = query.trim();
    if (!trimmed) {
      return { found: false, message: 'กรุณาระบุรหัสสินค้า บาร์โค้ด หรือชื่อสินค้า' };
    }

    const pattern = `%${escapeSqlWildcards(trimmed)}%`;
    const sql = `
      SELECT
        part_no,
        part_name,
        barcode,
        item_type,
        category_name,
        brand_name,
        quantity_on_hand::text AS quantity_on_hand,
        reorder_point::text AS reorder_point
      FROM stock_app.v_chat_stock
      WHERE part_no = $1 OR barcode = $1 OR part_name ILIKE $2
      ORDER BY (part_no = $1) DESC, (barcode = $1) DESC
      LIMIT 5
    `;

    const { rows } = await this.pool.query(sql, [trimmed, pattern]);
    if (rows.length === 0) {
      return { found: false, message: `ไม่พบข้อมูลสินค้าที่ตรงกับคำค้นหา: "${trimmed}"` };
    }

    return { found: true, items: rows };
  }

  private async searchProducts(query: string, category?: string, inStockOnly?: boolean) {
    const trimmed = query.trim();
    const pattern = `%${escapeSqlWildcards(trimmed)}%`;
    const catPattern = category?.trim() ? `%${escapeSqlWildcards(category.trim())}%` : null;

    const sql = `
      SELECT
        part_no,
        part_name,
        barcode,
        category_name,
        brand_name,
        quantity_on_hand::text AS quantity_on_hand
      FROM stock_app.v_chat_stock
      WHERE (
        part_name ILIKE $1 OR
        part_no ILIKE $1 OR
        barcode ILIKE $1 OR
        category_name ILIKE $1 OR
        brand_name ILIKE $1
      )
      AND ($2::text IS NULL OR category_name ILIKE $2)
      AND ($3::boolean IS NOT TRUE OR quantity_on_hand > 0)
      ORDER BY part_name ASC
      LIMIT 10
    `;

    const { rows } = await this.pool.query(sql, [pattern, catPattern, inStockOnly ?? false]);
    return {
      totalFound: rows.length,
      items: rows,
    };
  }

  private async listLowStock(category?: string) {
    const catPattern = category?.trim() ? `%${escapeSqlWildcards(category.trim())}%` : null;

    const sql = `
      SELECT
        part_no,
        part_name,
        category_name,
        brand_name,
        quantity_on_hand::text AS quantity_on_hand,
        reorder_point::text AS reorder_point,
        (reorder_point - quantity_on_hand)::text AS shortage_quantity
      FROM stock_app.v_chat_stock
      WHERE reorder_point IS NOT NULL
        AND quantity_on_hand <= reorder_point
        AND ($1::text IS NULL OR category_name ILIKE $1)
      ORDER BY (reorder_point - quantity_on_hand) DESC
      LIMIT 15
    `;

    const { rows } = await this.pool.query(sql, [catPattern]);
    return {
      totalLowStock: rows.length,
      items: rows,
    };
  }

  private async getEquivalentProducts(query: string) {
    const trimmed = query.trim();
    if (!trimmed) {
      return { found: false, message: 'กรุณาระบุรหัสสินค้า บาร์โค้ด หรือชื่อสินค้าต้นทาง' };
    }

    const pattern = `%${escapeSqlWildcards(trimmed)}%`;

    // 1. Find the base product
    const baseQuery = `
      SELECT item_id, part_no, part_name, equivalent_group_id
      FROM stock_app.v_chat_stock
      WHERE part_no = $1 OR barcode = $1 OR part_name ILIKE $2
      ORDER BY (part_no = $1) DESC
      LIMIT 1
    `;
    const { rows: baseRows } = await this.pool.query(baseQuery, [trimmed, pattern]);
    if (baseRows.length === 0) {
      return { found: false, message: `ไม่พบสินค้าต้นทางที่ตรงกับ: "${trimmed}"` };
    }

    const baseItem = baseRows[0];
    if (!baseItem.equivalent_group_id) {
      return {
        found: true,
        baseItem: { partNo: baseItem.part_no, partName: baseItem.part_name },
        equivalents: [],
        message: 'สินค้านี้ยังไม่มีการผูกกลุ่มสินค้าทดแทนในระบบ',
      };
    }

    // 2. Query other items in the same equivalent group
    const eqQuery = `
      SELECT
        part_no,
        part_name,
        category_name,
        brand_name,
        quantity_on_hand::text AS quantity_on_hand
      FROM stock_app.v_chat_stock
      WHERE equivalent_group_id = $1 AND item_id != $2
      ORDER BY quantity_on_hand DESC
    `;
    const { rows: eqRows } = await this.pool.query(eqQuery, [baseItem.equivalent_group_id, baseItem.item_id]);

    return {
      found: true,
      baseItem: { partNo: baseItem.part_no, partName: baseItem.part_name },
      equivalents: eqRows,
    };
  }
}
