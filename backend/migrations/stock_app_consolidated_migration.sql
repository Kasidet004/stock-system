-- ==============================================================================
-- CIRRUS MARINE - STOCK MANAGEMENT SYSTEM (ระบบจัดการสต็อกและคลังสินค้า)
-- ไฟล์: stock_app_consolidated_migration.sql
-- คำอธิบาย: รวม Migration ทั้งหมดของระบบสต็อก (stock_app) เข้าเป็นไฟล์เดียว
--           ออกแบบให้เป็น Idempotent (รันซ้ำได้ปลอดภัย ไม่เกิดข้อผิดพลาดหากมีออบเจกต์อยู่แล้ว)
--           เพื่อส่งมอบให้ Senior Developer / พี่เลี้ยงนำไป Integrate ร่วมกับ Database จริง
-- ==============================================================================

-- เริ่มต้น Transaction
BEGIN;

-- ==============================================================================
-- ส่วนที่ 1: การสร้าง Schema และ Role เฉพาะของระบบ
-- ==============================================================================

-- 1.1 สร้าง Schema stock_app เพื่อแยกตารางของระบบสต็อกออกจาก Schema หลักของ ERP
CREATE SCHEMA IF NOT EXISTS stock_app;

-- 1.2 สร้าง Role stock_adjuster สำหรับการจัดการสิทธิ์การปรับยอดสต็อกแบบปลอดภัย
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'stock_adjuster') THEN
    CREATE ROLE stock_adjuster NOLOGIN;
  END IF;
END $$;


-- ==============================================================================
-- ส่วนที่ 2: ระบบความปลอดภัยและการจัดการ Session ล็อกอิน (Authentication)
-- ==============================================================================

-- 2.1 ตาราง stock_app.auth_sessions
-- สำหรับเก็บ Session และ Token Hash (SHA-256) ของผู้ใช้งานที่ล็อกอิน
CREATE TABLE IF NOT EXISTS stock_app.auth_sessions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL,
    access_token_hash text NOT NULL UNIQUE,
    refresh_token_hash text NOT NULL UNIQUE,
    access_expires_at timestamp with time zone NOT NULL,
    refresh_expires_at timestamp with time zone NOT NULL,
    revoked_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT auth_sessions_user_id_fk FOREIGN KEY (user_id) 
        REFERENCES core.users(id) ON DELETE CASCADE
);

-- ดัชนีสำหรับการค้นหา Session ที่ยังไม่หมดอายุตาม user_id
CREATE INDEX IF NOT EXISTS auth_sessions_user_access_expiry_idx 
    ON stock_app.auth_sessions (user_id, access_expires_at);

-- 2.2 ตาราง stock_app.auth_login_attempts
-- สำหรับป้องกันการ Brute-Force รหัสผ่าน (Lockout 15 นาทีเมื่อกรอกผิดเกิน 5 ครั้ง)
CREATE TABLE IF NOT EXISTS stock_app.auth_login_attempts (
    email_hash text PRIMARY KEY,
    failed_attempts integer DEFAULT 0 NOT NULL,
    locked_until timestamp with time zone,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT auth_login_attempts_nonnegative_ck CHECK (failed_attempts >= 0)
);


-- ==============================================================================
-- ส่วนที่ 3: ระบบแจ้งเตือนสต็อกสินค้าต่ำ (Low Stock Alert Logs)
-- ==============================================================================

-- 3.1 ตาราง stock_app.alert_log
-- บันทึกประวัติการส่งอีเมลแจ้งเตือนสต็อกต่ำไปยังผู้จัดการคลังสินค้า พร้อมป้องกันการส่งซ้ำ
CREATE TABLE IF NOT EXISTS stock_app.alert_log (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id uuid NOT NULL,
    item_id uuid NOT NULL,
    warehouse_id uuid NOT NULL,
    recipient_user_id uuid NOT NULL,
    quantity_on_hand numeric(12, 3) NOT NULL,
    reorder_point numeric(12, 3) NOT NULL,
    delivery_status text DEFAULT 'pending' NOT NULL,
    attempt_count integer DEFAULT 0 NOT NULL,
    detected_at timestamp with time zone DEFAULT now() NOT NULL,
    sent_at timestamp with time zone,
    last_error text,
    CONSTRAINT alert_log_delivery_status_ck CHECK (delivery_status IN ('pending', 'sent', 'failed')),
    CONSTRAINT alert_log_quantity_nonnegative_ck CHECK (quantity_on_hand >= 0),
    CONSTRAINT alert_log_reorder_nonnegative_ck CHECK (reorder_point >= 0),
    CONSTRAINT alert_log_attempt_count_nonnegative_ck CHECK (attempt_count >= 0),
    CONSTRAINT alert_log_item_id_fk FOREIGN KEY (item_id) REFERENCES inventory.items(id),
    CONSTRAINT alert_log_warehouse_id_fk FOREIGN KEY (warehouse_id) REFERENCES inventory.warehouses(id),
    CONSTRAINT alert_log_recipient_user_id_fk FOREIGN KEY (recipient_user_id) REFERENCES core.users(id)
);

-- ป้องกันการส่งซ้ำใน Event เดียวกันต่อสินค้าและผู้รับคนเดิม
CREATE UNIQUE INDEX IF NOT EXISTS alert_log_event_item_recipient_uq 
    ON stock_app.alert_log (event_id, item_id, recipient_user_id);

CREATE INDEX IF NOT EXISTS alert_log_item_detected_idx 
    ON stock_app.alert_log (item_id, detected_at);


-- ==============================================================================
-- ส่วนที่ 4: เอกสารเบิกพัสดุ (Requisitions), การส่งคืน (Returns), และการขาย (Sales)
-- ==============================================================================

-- 4.1 ตาราง stock_app.requisitions (หัวเอกสารใบเบิกพัสดุ / ใบยืมใช้งาน)
CREATE TABLE IF NOT EXISTS stock_app.requisitions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    requisition_no text NOT NULL UNIQUE,
    warehouse_id uuid NOT NULL,
    borrower_name text NOT NULL,
    department text,
    reason text,
    expected_return_date timestamp with time zone,
    evidence_photo_url text,
    status text DEFAULT 'pending' NOT NULL,
    performed_by uuid NOT NULL,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT requisitions_status_ck CHECK (status IN ('pending', 'partially_returned', 'completed', 'cancelled')),
    CONSTRAINT requisitions_warehouse_id_fk FOREIGN KEY (warehouse_id) REFERENCES inventory.warehouses(id),
    CONSTRAINT requisitions_performed_by_fk FOREIGN KEY (performed_by) REFERENCES core.users(id)
);

CREATE INDEX IF NOT EXISTS requisitions_borrower_idx ON stock_app.requisitions (borrower_name);
CREATE INDEX IF NOT EXISTS requisitions_status_idx ON stock_app.requisitions (status);

-- 4.2 ตาราง stock_app.requisition_items (รายการพัสดุในใบเบิก)
CREATE TABLE IF NOT EXISTS stock_app.requisition_items (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    requisition_id uuid NOT NULL,
    item_id uuid NOT NULL,
    quantity_issued numeric(12, 3) NOT NULL,
    quantity_returned numeric(12, 3) DEFAULT 0 NOT NULL,
    quantity_consumed numeric(12, 3) DEFAULT 0 NOT NULL,
    unit_cost numeric(14, 2) DEFAULT 0 NOT NULL,
    status text DEFAULT 'pending' NOT NULL,
    movement_id uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT requisition_items_qty_issued_ck CHECK (quantity_issued > 0),
    CONSTRAINT requisition_items_qty_returned_ck CHECK (
        quantity_returned >= 0 AND 
        quantity_consumed >= 0 AND 
        (quantity_returned + quantity_consumed) <= quantity_issued
    ),
    CONSTRAINT requisition_items_status_ck CHECK (status IN ('pending', 'partially_returned', 'completed')),
    CONSTRAINT requisition_items_requisition_id_fk FOREIGN KEY (requisition_id) 
        REFERENCES stock_app.requisitions(id) ON DELETE CASCADE,
    CONSTRAINT requisition_items_item_id_fk FOREIGN KEY (item_id) 
        REFERENCES inventory.items(id)
);

CREATE INDEX IF NOT EXISTS requisition_items_req_idx ON stock_app.requisition_items (requisition_id);
CREATE INDEX IF NOT EXISTS requisition_items_item_idx ON stock_app.requisition_items (item_id);

-- 4.3 ตาราง stock_app.returns (หัวเอกสารการส่งคืนพัสดุ)
CREATE TABLE IF NOT EXISTS stock_app.returns (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    return_no text NOT NULL UNIQUE,
    requisition_id uuid NOT NULL,
    returner_name text NOT NULL,
    actual_return_date timestamp with time zone DEFAULT now() NOT NULL,
    days_difference integer DEFAULT 0 NOT NULL,
    evidence_photo_url text,
    received_by uuid NOT NULL,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT returns_requisition_id_fk FOREIGN KEY (requisition_id) REFERENCES stock_app.requisitions(id),
    CONSTRAINT returns_received_by_fk FOREIGN KEY (received_by) REFERENCES core.users(id)
);

CREATE INDEX IF NOT EXISTS returns_requisition_idx ON stock_app.returns (requisition_id);
CREATE INDEX IF NOT EXISTS returns_actual_date_idx ON stock_app.returns (actual_return_date);

-- 4.4 ตาราง stock_app.return_items (รายการพัสดุที่ส่งคืน)
CREATE TABLE IF NOT EXISTS stock_app.return_items (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    return_id uuid NOT NULL,
    requisition_item_id uuid NOT NULL,
    item_id uuid NOT NULL,
    quantity_returned numeric(12, 3) NOT NULL,
    condition text DEFAULT 'good' NOT NULL,
    movement_id uuid,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT return_items_qty_ck CHECK (quantity_returned >= 0),
    CONSTRAINT return_items_condition_ck CHECK (condition IN ('good', 'damaged', 'lost')),
    CONSTRAINT return_items_return_id_fk FOREIGN KEY (return_id) 
        REFERENCES stock_app.returns(id) ON DELETE CASCADE,
    CONSTRAINT return_items_requisition_item_id_fk FOREIGN KEY (requisition_item_id) 
        REFERENCES stock_app.requisition_items(id),
    CONSTRAINT return_items_item_id_fk FOREIGN KEY (item_id) 
        REFERENCES inventory.items(id)
);

CREATE INDEX IF NOT EXISTS return_items_return_idx ON stock_app.return_items (return_id);
CREATE INDEX IF NOT EXISTS return_items_req_item_idx ON stock_app.return_items (requisition_item_id);

-- 4.5 ตาราง stock_app.sales (หัวบิลบันทึกการตัดขายพัสดุ/สินค้าหน้าร้าน)
CREATE TABLE IF NOT EXISTS stock_app.sales (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    sale_no text NOT NULL UNIQUE,
    warehouse_id uuid NOT NULL,
    customer_name text NOT NULL,
    customer_phone text,
    customer_tax_id text,
    customer_address text,
    total_amount numeric(14, 2) DEFAULT 0 NOT NULL,
    payment_method text DEFAULT 'cash' NOT NULL,
    sold_by uuid NOT NULL,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT sales_total_amount_ck CHECK (total_amount >= 0),
    CONSTRAINT sales_payment_method_ck CHECK (payment_method IN ('cash', 'transfer', 'credit')),
    CONSTRAINT sales_warehouse_id_fk FOREIGN KEY (warehouse_id) REFERENCES inventory.warehouses(id),
    CONSTRAINT sales_sold_by_fk FOREIGN KEY (sold_by) REFERENCES core.users(id)
);

CREATE INDEX IF NOT EXISTS sales_customer_idx ON stock_app.sales (customer_name);
CREATE INDEX IF NOT EXISTS sales_created_at_idx ON stock_app.sales (created_at);

-- 4.6 ตาราง stock_app.sale_items (รายการสินค้าในบิลขาย)
CREATE TABLE IF NOT EXISTS stock_app.sale_items (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    sale_id uuid NOT NULL,
    item_id uuid NOT NULL,
    quantity numeric(12, 3) NOT NULL,
    unit_price numeric(14, 2) NOT NULL,
    subtotal numeric(14, 2) NOT NULL,
    movement_id uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT sale_items_qty_ck CHECK (quantity > 0),
    CONSTRAINT sale_items_unit_price_ck CHECK (unit_price >= 0),
    CONSTRAINT sale_items_subtotal_ck CHECK (subtotal >= 0),
    CONSTRAINT sale_items_sale_id_fk FOREIGN KEY (sale_id) 
        REFERENCES stock_app.sales(id) ON DELETE CASCADE,
    CONSTRAINT sale_items_item_id_fk FOREIGN KEY (item_id) 
        REFERENCES inventory.items(id)
);

CREATE INDEX IF NOT EXISTS sale_items_sale_idx ON stock_app.sale_items (sale_id);
CREATE INDEX IF NOT EXISTS sale_items_item_idx ON stock_app.sale_items (item_id);


-- ==============================================================================
-- ส่วนที่ 5: ฟังก์ชันและ Stored Procedures ของระบบสต็อก (Business Logic Functions)
-- ==============================================================================

-- 5.1 ฟังก์ชัน inventory.lot_lines_post_ledger()
-- ปรับปรุงให้รองรับ Session Setting `stock_app.skip_lot_lines_trigger = 'on'`
-- เพื่อให้แอปพลิเคชันสามารถบันทึก lot_lines และ stock_ledger พร้อมกันใน Transaction เดียว
-- โดยไม่เกิดปัญหาเบิ้ลจำนวนสต็อก (Double Counting)
CREATE OR REPLACE FUNCTION inventory.lot_lines_post_ledger()
RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
  v_received_by uuid;
BEGIN
  -- หาก Application กำหนดให้บายพาส ให้ข้ามการ INSERT ซ้ำลง stock_ledger
  IF current_setting('stock_app.skip_lot_lines_trigger', true) = 'on' THEN
    RETURN NEW;
  END IF;

  SELECT received_by INTO v_received_by FROM inventory.lots WHERE id = NEW.lot_id;

  INSERT INTO inventory.stock_ledger (
    part_id, lot_id, movement_type, quantity,
    source_document_type, source_document_id, source_document_line_id, actor
  ) VALUES (
    NEW.part_id, NEW.lot_id, 'receipt', NEW.quantity,
    'lot', NEW.lot_id, NEW.id, v_received_by
  );
  RETURN NEW;
END;
$$;

-- 5.2 ฟังก์ชัน stock_app.record_stock_movement (11 พารามิเตอร์)
-- ทำหน้าที่ตัด/เพิ่มสต็อกใน inventory.stock_ledger อย่างถูกต้อง ปลอดภัย และแมป Document Type ให้ตรงกับ Schema 42+
DROP FUNCTION IF EXISTS stock_app.record_stock_movement(uuid, uuid, uuid, uuid, inventory.movement_type, numeric, numeric, inventory.movement_reference_type, uuid, text, uuid);
CREATE OR REPLACE FUNCTION stock_app.record_stock_movement(
  p_movement_id uuid,
  p_item_id uuid,
  p_warehouse_id uuid,
  p_location_id uuid,
  p_movement_type inventory.movement_type,
  p_quantity numeric,
  p_unit_cost numeric,
  p_reference_type inventory.movement_reference_type,
  p_user_id uuid,
  p_notes text,
  p_lot_id uuid
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $function$
DECLARE
  v_lot_id uuid;
  v_movement_type inventory.ledger_movement_type;
  v_source_type inventory.ledger_source_type;
BEGIN
  -- กำหนด Lot ID: หากส่งมาให้ใช้ตามที่ส่ง หากไม่ส่งให้ดึง Lot เริ่มต้น
  IF p_lot_id IS NOT NULL THEN
    v_lot_id := p_lot_id;
  ELSE
    SELECT id INTO v_lot_id FROM inventory.lots WHERE lot_no = 'DEFAULT' LIMIT 1;
    IF v_lot_id IS NULL THEN
      SELECT id INTO v_lot_id FROM inventory.lots ORDER BY created_at LIMIT 1;
    END IF;
    IF v_lot_id IS NULL THEN
      INSERT INTO inventory.lots (id, lot_no, received_by, po_number, note)
      VALUES ('e0000000-0000-4000-8000-000000000009'::uuid, 'DEFAULT', p_user_id, 'DEFAULT', 'Default lot for app movements')
      ON CONFLICT DO NOTHING;
      v_lot_id := 'e0000000-0000-4000-8000-000000000009'::uuid;
    END IF;
  END IF;

  -- แมป Movement Type ให้เข้ากับ Enum ของ Schema 42/48
  IF p_movement_type::text = 'receipt' THEN
    v_movement_type := 'receipt'::inventory.ledger_movement_type;
    v_source_type := 'lot'::inventory.ledger_source_type;
  ELSIF p_movement_type::text = 'issue' THEN
    v_movement_type := 'requisition'::inventory.ledger_movement_type;
    v_source_type := 'requisition'::inventory.ledger_source_type;
  ELSIF p_movement_type::text = 'return' THEN
    v_movement_type := 'return'::inventory.ledger_movement_type;
    v_source_type := 'return'::inventory.ledger_source_type;
  ELSIF p_movement_type::text = 'sale' THEN
    v_movement_type := 'sale'::inventory.ledger_movement_type;
    v_source_type := 'sale'::inventory.ledger_source_type;
  ELSE
    v_movement_type := 'adjustment'::inventory.ledger_movement_type;
    v_source_type := 'adjustment'::inventory.ledger_source_type;
  END IF;

  -- บันทึกลงตาราง stock_ledger
  INSERT INTO inventory.stock_ledger (
    id,
    part_id,
    lot_id,
    warehouse_id,
    movement_type,
    quantity,
    source_document_type,
    source_document_id,
    source_document_line_id,
    notes,
    actor,
    created_at
  ) VALUES (
    COALESCE(p_movement_id, gen_random_uuid()),
    p_item_id,
    v_lot_id,
    p_warehouse_id,
    v_movement_type,
    p_quantity,
    v_source_type,
    COALESCE(p_movement_id, gen_random_uuid()),
    COALESCE(p_movement_id, gen_random_uuid()),
    p_notes,
    p_user_id,
    NOW()
  );

  RETURN p_movement_id;
END;
$function$;

-- 5.3 ฟังก์ชัน Overload 10 พารามิเตอร์ (เพื่อความเข้ากันได้ย้อนหลัง)
DROP FUNCTION IF EXISTS stock_app.record_stock_movement(uuid, uuid, uuid, uuid, inventory.movement_type, numeric, numeric, inventory.movement_reference_type, uuid, text);
CREATE OR REPLACE FUNCTION stock_app.record_stock_movement(
  p_movement_id uuid,
  p_item_id uuid,
  p_warehouse_id uuid,
  p_location_id uuid,
  p_movement_type inventory.movement_type,
  p_quantity numeric,
  p_unit_cost numeric,
  p_reference_type inventory.movement_reference_type,
  p_user_id uuid,
  p_notes text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $function$
BEGIN
  RETURN stock_app.record_stock_movement(
    p_movement_id, p_item_id, p_warehouse_id, p_location_id,
    p_movement_type, p_quantity, p_unit_cost, p_reference_type,
    p_user_id, p_notes, NULL::uuid
  );
END;
$function$;

-- 5.4 ฟังก์ชัน stock_app.approve_stock_adjustment
-- สำหรับอนุมัติการปรับปรุงสต็อก (Stock Adjustment) พร้อม Advisory Lock ป้องกัน Race Condition
DROP FUNCTION IF EXISTS stock_app.approve_stock_adjustment(uuid, uuid);
CREATE OR REPLACE FUNCTION stock_app.approve_stock_adjustment(
  p_adjustment_id uuid,
  p_approved_by uuid
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, stock_app, inventory
AS $function$
DECLARE
  v_item_id uuid;
  v_updated_id uuid;
  v_line record;
BEGIN
  -- ตรวจสอบว่ามีรายการในใบปรับยอดหรือไม่ หากไม่มีให้ส่ง Error รหัส IV004
  IF NOT EXISTS (SELECT 1 FROM inventory.stock_adjustment_lines WHERE adjustment_id = p_adjustment_id) THEN
    RAISE EXCEPTION 'stock_adjustment % has no lines', p_adjustment_id USING ERRCODE = 'IV004';
  END IF;

  -- ล็อกระดับ Transaction ด้วย Advisory Lock ตามแต่ละสินค้า เพื่อป้องกันการ Approve ชนกัน
  FOR v_item_id IN
    SELECT DISTINCT line.item_id
    FROM inventory.stock_adjustment_lines AS line
    WHERE line.adjustment_id = p_adjustment_id
    ORDER BY line.item_id
  LOOP
    PERFORM pg_catalog.pg_advisory_xact_lock(
      pg_catalog.hashtextextended('stock-adjustment:' || v_item_id::text, 0)
    );
  END LOOP;

  -- อัปเดตสถานะเป็น approved
  UPDATE inventory.stock_adjustments
  SET status = 'approved',
      approved_by = p_approved_by,
      reviewed_by = p_approved_by,
      approved_at = now(),
      reviewed_at = now()
  WHERE id = p_adjustment_id
    AND status IN ('draft', 'pending')
  RETURNING id INTO v_updated_id;

  IF v_updated_id IS NOT NULL THEN
    -- บันทึกรายการเคลื่อนไหวเข้า stock_ledger ตามส่วนต่าง (difference) เพื่อให้ trigger sync ยอดคงเหลืออัตโนมัติ
    FOR v_line IN
      SELECT * FROM inventory.stock_adjustment_lines
      WHERE adjustment_id = p_adjustment_id
    LOOP
      IF v_line.difference IS NOT NULL AND v_line.difference <> 0 THEN
        INSERT INTO inventory.stock_ledger (
          part_id, warehouse_id, lot_id, movement_type, quantity,
          source_document_type, source_document_id, source_document_line_id, actor, notes, created_at
        ) VALUES (
          v_line.item_id, v_line.warehouse_id, v_line.lot_id, 'adjustment'::inventory.ledger_movement_type, v_line.difference,
          'adjustment'::inventory.ledger_source_type, p_adjustment_id, v_line.id, p_approved_by, 'Stock Adjustment Approval', now()
        );
      END IF;
    END LOOP;
  END IF;

  RETURN v_updated_id IS NOT NULL;
END;
$function$;


-- ==============================================================================
-- ส่วนที่ 6: วิวสำหรับรายงานและผู้จัดการคลังสินค้า (Reporting Views)
-- ==============================================================================

-- 6.1 วิว stock_app.v_warehouse_managers
-- ดึงรายชื่อผู้จัดการคลังสินค้าที่ Active สำหรับการส่งอีเมลแจ้งเตือนสต็อกต่ำ
CREATE OR REPLACE VIEW stock_app.v_warehouse_managers WITH (security_barrier = true) AS
SELECT warehouse.id AS warehouse_id, warehouse.manager_id, account.email, account.name
FROM inventory.warehouses AS warehouse
JOIN core.users AS account ON account.id = warehouse.manager_id
WHERE warehouse.status = 'active' AND account.is_active = true;


-- ==============================================================================
-- ส่วนที่ 7: การกำหนดสิทธิ์การใช้งาน (Database Roles & Grants)
-- ==============================================================================

-- 7.1 กำหนดสิทธิ์ให้ Role stock_adjuster
GRANT USAGE ON SCHEMA inventory, stock_app TO stock_adjuster;
GRANT SELECT, UPDATE ON inventory.stock_adjustments, inventory.stock_adjustment_lines TO stock_adjuster;
GRANT SELECT, INSERT, UPDATE, DELETE ON inventory.stock_reservations TO stock_adjuster;
GRANT SELECT ON inventory.items, inventory.warehouse_locations TO stock_adjuster;
GRANT SELECT, INSERT, UPDATE ON inventory.stock_balances, inventory.stock_location_balances TO stock_adjuster;
GRANT INSERT ON inventory.stock_ledger TO stock_adjuster;
ALTER FUNCTION stock_app.approve_stock_adjustment(uuid, uuid) OWNER TO stock_adjuster;

-- 7.2 กำหนดสิทธิ์ให้ Role ของ Application (app_rw และ app_ro)
DO $$
BEGIN
  -- ให้สิทธิ์กับ app_rw หากมี Role นี้ในฐานข้อมูล
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_rw') THEN
    GRANT USAGE ON SCHEMA stock_app TO app_rw;
    GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA stock_app TO app_rw;
    GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA stock_app TO app_rw;
    GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA stock_app TO app_rw;
    GRANT SELECT, INSERT, UPDATE, DELETE ON inventory.stock_reservations TO app_rw;
  END IF;

  -- ให้สิทธิ์กับ app_ro หากมี Role นี้ในฐานข้อมูล
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_ro') THEN
    GRANT USAGE ON SCHEMA stock_app TO app_ro;
    GRANT SELECT ON ALL TABLES IN SCHEMA stock_app TO app_ro;
    GRANT SELECT ON ALL SEQUENCES IN SCHEMA stock_app TO app_ro;
  END IF;
END $$;

-- ยืนยันการทำงานทั้งหมด
COMMIT;

-- ==============================================================================
-- สิ้นสุดไฟล์ Migration (Consolidated Migration Completed Successfully)
-- ==============================================================================
