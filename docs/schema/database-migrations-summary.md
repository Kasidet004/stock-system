# สรุปประวัติการทำ Database Migration & สถาปัตยกรรม Schema
**ระบบจัดการสต็อกสินค้า (Cirrus Marine Stock System)**  
*เอกสารสรุปภาพรวมสำหรับอธิบายพี่เลี้ยง / Technical Lead (Database Evolution & Migration Architecture)*

---

## 🎯 Executive Summary (สรุปตอบพี่เลี้ยงใน 2 นาที)

> **คำถาม:** *"โปรเจกต์นี้ Migrate อะไรไปบ้าง ทำไมถึงมี Schema `stock_app` แล้วทำไมบางอย่างยังอยู่ใน `inventory`?"*

**คำตอบสรุป:**
1. **ฐานข้อมูลหลักมาจาก ERP (Schema 42):** เราใช้ตารางเดิมของ `inventory` และ `core` โดย**ไม่แก้ไขโครงสร้างเดิมโดยตรง** เพื่อรักษาตรรกะทางบัญชีสต็อก (Accounting & Trigger Integrity) เช่น ข้อมูลพัสดุ (`items`), คลัง (`warehouses`), ยอดสต็อกสะสม (`stock_balances`), สมุดบัญชีคุมสต็อก (`stock_ledger`), และ **ใบปรับปรุงสต็อก (`stock_adjustments`)** เพราะ ERP มี Trigger ตรวจสอบและซิงค์ยอดสต็อกอัตโนมัติอยู่แล้ว
2. **สร้าง Schema `stock_app` ขึ้นมาใหม่ (แยกสิทธิ์ขาดจาก ERP):** รัน Migration ทั้งหมด **10 ชุด (0000 ถึง 0009)** ผ่าน **Drizzle ORM** เพื่อรองรับฟีเจอร์ใหม่ที่ ERP เดิมไม่มี ได้แก่:
   * **ระบบใบเบิก-รับคืนพัสดุของช่าง:** (`requisitions`, `requisition_items`, `returns`, `return_items`) พร้อมฟังก์ชันคำนวณวันเกินกำหนด, บันทึกรูปถ่ายหลักฐาน, คืนบางส่วน และตัดของใช้ในงาน (`consumed`)
   * **ระบบการขายสินค้าหน้าร้าน:** (`sales`, `sale_items`)
   * **ระบบแจ้งเตือนสต็อกต่ำทางอีเมล:** (`alert_log`) ป้องกันการส่งซ้ำใน 24 ชม.
   * **ระบบความปลอดภัยและการเข้าใช้งานเว็บ:** (`auth_sessions`, `auth_login_attempts`) สำหรับจัดการ Token และป้องกัน Brute-force
3. **การเชื่อมโยงข้อมูล:** ทุกครั้งที่มีการเบิก, คืน, ขาย หรือปรับปรุงสต็อก ข้อมูลผลลัพธ์จะวิ่งมาลงที่ **`inventory.stock_ledger`** เสมอ ทำให้ยอดคงเหลือสะสมขององค์กรถูกต้อง 100%

---

## 1. การแบ่งหน้าที่ระหว่าง `inventory` (ERP เดิม) กับ `stock_app` (แอปใหม่)

| หัวข้อ / ข้อมูล | Schema ที่จัดเก็บ | เหตุผลทางสถาปัตยกรรม |
|---|:---:|---|
| **สินค้าและพัสดุ** (`items`) | `inventory` | ข้อมูลหลักขององค์กร มีระบบหน่วยนับ (`units`), หมวดหมู่ (`categories`), และแบรนด์ |
| **ยอดคงเหลือในคลัง** (`stock_balances`) | `inventory` | มี Trigger คอยคำนวณยอด `on_hand` และ `reserved` ห้าม UPDATE ตรงๆ |
| **สมุดบัญชีคุมสต็อก** (`stock_ledger`) | `inventory` | **Append-Only** เป็นแหล่งความจริงสูงสุดของการเคลื่อนไหวสต็อก (+/-) ทั้งหมด |
| **ใบปรับปรุงสต็อก** (`stock_adjustments`) | `inventory` | **ใช้ของเดิมของ ERP** เพราะมี Trigger คำนวณผลต่างและตัดยอดเข้า Ledger อัตโนมัติเมื่ออนุมัติ (`approved`) |
| **ใบเบิกพัสดุสำหรับช่าง** (`requisitions`) | `stock_app` | **สร้างใหม่** เพราะ ERP เดิมไม่มีระบบยืม-คืนของช่าง, ไม่มีระบุช่าง/หน้างาน, และป้องกันชื่อชนกับ `inventory.requisitions` เดิม |
| **การรับคืนพัสดุ** (`returns`) | `stock_app` | **สร้างใหม่** รองรับการคืนบางส่วน, บันทึกสภาพของ (ดี/ชำรุด/สูญหาย), คำนวณวันเกินกำหนด |
| **การขายสินค้าหน้าร้าน** (`sales`) | `stock_app` | **สร้างใหม่** เพื่อออกบิลขายและตัดสต็อกได้รวดเร็ว |
| **ประวัติการส่งอีเมลเตือนสต็อก** (`alert_log`) | `stock_app` | **สร้างใหม่** บันทึกการส่งเมลเตือนและเช็ค Duplicate Suppression ภายใน 24 ชม. |
| **เซสชันและล็อกเอาต์** (`auth_sessions`) | `stock_app` | **สร้างใหม่** เก็บ Token Hash สำหรับความปลอดภัยของ Web Application |
| **ป้องกันการสุ่มรหัสผ่าน** (`auth_login_attempts`)| `stock_app` | **สร้างใหม่** นับจำนวนครั้งที่ล็อกอินผิดพลาดเพื่อล็อกบัญชีชั่วคราว |

---

## 2. ลำดับ Migration ทั้งหมดที่รันผ่าน Drizzle ORM (`0000` – `0009`)

ทุกไฟล์ถูกสร้างและควบคุมเวอร์ชันผ่าน `drizzle-kit` ในโฟลเดอร์ `backend/migrations/`:

```
backend/migrations/
├── 0000_typical_rockslide.sql             # [Phase 1] Schema stock_app & alert_log
├── 0001_chat-stock-view.sql               # [Phase 1] Security barrier view (v_chat_stock)
├── 0002_warehouse-manager-view.sql        # [Phase 1] Warehouse manager email view
├── 0003_auth-sessions.sql                 # [Phase 2] Auth sessions table
├── 0004_auth-session-expiry-index.sql     # [Phase 2] Performance index for sessions
├── 0005_auth-login-lockout.sql            # [Phase 2] Brute-force lockout table
├── 0006_secure-stock-adjustment-approval.sql # [Phase 3] Advisory lock & approve function
├── 0007_fix-stock-balance-sync.sql        # [Phase 3] Balance sync trigger bugfix
├── 0008_chat-stock-equivalent-group.sql   # [Phase 4] Equivalent items support
└── 0009_keen_puppet_master.sql            # [Phase 5] Requisitions, Returns, and Sales
```

### รายละเอียดแต่ละ Migration:

#### 1. `0000_typical_rockslide.sql`
* **สิ่งที่ทำ:** `CREATE SCHEMA IF NOT EXISTS "stock_app"` และสร้างตาราง `alert_log`
* **เหตุผล:** รองรับระบบตรวจสอบสต็อกต่ำและส่งอีเมลแจ้งเตือนอัตโนมัติ โดยบันทึก `event_id`, `item_id`, `warehouse_id`, `quantity_on_hand`, `reorder_point`, และ `delivery_status` พร้อม Index ป้องกันส่งซ้ำ

#### 2. `0001_chat-stock-view.sql` & `0008_chat-stock-equivalent-group.sql`
* **สิ่งที่ทำ:** สร้าง View `stock_app.v_chat_stock` แบบ `WITH (security_barrier = true)`
* **เหตุผล:** ป้องกันข้อมูลอ่อนไหว โดยอนุญาตให้ผู้ใช้ทั่วไปหรือแชตบอทค้นหาสินค้าและสต็อกคงเหลือได้ **โดยไม่เปิดเผยราคาต้นทุน (`unit_cost`) หรือราคาขาย** และดึงกลุ่มสินค้าทดแทน (`equivalent_group_id`)

#### 3. `0002_warehouse-manager-view.sql`
* **สิ่งที่ทำ:** สร้าง View `stock_app.v_warehouse_managers`
* **เหตุผล:** เชื่อมโยงคลังสินค้ากับอีเมลและชื่อของผู้จัดการคลังประจำสาขา เพื่อใช้เป็นผู้รับอีเมลแจ้งเตือนสต็อกต่ำ

#### 4. `0003_auth-sessions.sql`, `0004`, และ `0005`
* **สิ่งที่ทำ:** สร้างตาราง `auth_sessions` และ `auth_login_attempts` พร้อม Index วันหมดอายุ
* **เหตุผล:** ระบบล็อกอินใช้ Opaque Cookie + One-Way Token Hash รองรับการต่ออายุอัตโนมัติ (Silent Refresh), การเตะเซสชันออกเมื่อล็อกเอาต์, และระบบล็อกบัญชีอัตโนมัติเมื่อกรอกรหัสผ่านผิดเกินกำหนด

#### 5. `0006_secure-stock-adjustment-approval.sql`
* **สิ่งที่ทำ:** สร้าง Role `stock_adjuster` และฟังก์ชัน `stock_app.approve_stock_adjustment(...)`
* **เหตุผล:** ป้องกันปัญหา Race Condition เมื่อมีผู้อนุมัติปรับปรุงสต็อกชนกัน โดยใช้ **Advisory Lock (`pg_advisory_xact_lock`)** ล็อกรายการสินค้าที่ระดับ Transaction

#### 6. `0007_fix-stock-balance-sync.sql`
* **สิ่งที่ทำ:** ปรับปรุงฟังก์ชัน Trigger `inventory.sync_stock_balance()`
* **เหตุผล:** แก้ไขบั๊กของ Trigger เดิมกรณีมีรายการเคลื่อนไหวติดลบ โดยให้ค้นหาและอัปเดตแถวที่มีอยู่เดิมก่อนเพื่อไม่ให้ติดข้อจำกัด CHECK constraint

#### 7. `0009_keen_puppet_master.sql` (ชุดใหญ่)
* **สิ่งที่ทำ:** สร้างชุดตารางสมบูรณ์สำหรับงานเอกสารหน้าร้าน:
  * `requisitions` & `requisition_items`: ใบเบิกพัสดุและรายการสินค้า
  * `returns` & `return_items`: ใบรับคืนพัสดุและรายการของคืน (บันทึกสภาพ ดี/ชำรุด/สูญหาย)
  * `sales` & `sale_items`: บิลขายสินค้าหน้าร้าน
  * กำหนดสิทธิ์ Role `app_rw` (สิทธิ์เต็ม) และ `app_ro` (อ่านอย่างเดียว)

---

## 3. แผนภาพแสดงการเชื่อมโยงข้อมูล (Data Flow Architecture)

```mermaid
flowchart TD
    subgraph WebApp["🌐 Web Application (Cirrus Marine UI)"]
        UI_Issue["เบิกสินค้า (Issue / Requisition)"]
        UI_Return["คืนสินค้า (Return Stock)"]
        UI_Sale["ขายสินค้า (Record Sale)"]
        UI_Adj["ปรับปรุงสต็อก (Stock Adjustment)"]
        UI_Alert["ตรวจสต็อกต่ำ (Low Stock Alert)"]
    end

    subgraph StockAppSchema["📦 Schema: stock_app (แอปพลิเคชันของเรา)"]
        T_Req["stock_app.requisitions<br/>& requisition_items"]
        T_Ret["stock_app.returns<br/>& return_items"]
        T_Sale["stock_app.sales<br/>& sale_items"]
        T_Alert["stock_app.alert_log"]
        T_Auth["stock_app.auth_sessions<br/>& login_attempts"]
        FN_Move["stock_app.record_stock_movement()"]
        FN_Approve["stock_app.approve_stock_adjustment()"]
    end

    subgraph InventorySchema["🏢 Schema: inventory (ERP หลักขององค์กร)"]
        T_Adj["inventory.stock_adjustments<br/>(ใบปรับสต็อกเดิมของ ERP)"]
        T_Ledger["inventory.stock_ledger<br/>(สมุดบัญชีคุมสต็อก - Append Only)"]
        T_Balance["inventory.stock_balances<br/>(ยอดคงเหลือจริงบนชั้นวาง)"]
        TRG_Sync["Trigger: sync_stock_balance"]
    end

    UI_Issue --> T_Req
    UI_Return --> T_Ret
    UI_Sale --> T_Sale
    UI_Alert --> T_Alert
    UI_Adj --> T_Adj

    T_Req -.-> FN_Move
    T_Ret -.-> FN_Move
    T_Sale -.-> FN_Move
    UI_Adj --> FN_Approve
    FN_Approve --> T_Adj

    FN_Move -->|INSERT movement (-/+)| T_Ledger
    T_Adj -->|Trigger เมื่อ approved| T_Ledger
    T_Ledger -->|อัตโนมัติ| TRG_Sync
    TRG_Sync -->|อัปเดตยอดสุทธิ| T_Balance
```

---

## 4. Mentor Q&A Cheat Sheet (แนวทางการตอบคำถามพี่เลี้ยง)

### Q1: ทำไมไม่ยุบ `stock_app` ไปใส่ใน `inventory` ให้หมดเลย จะได้มี Schema เดียว?
> **แนวทางการตอบ:**
> 1. **ชื่อตารางชนกัน:** ใน `inventory` มีตาราง `requisitions` ของเดิมอยู่แล้ว แต่โครงสร้างเดิมผูกกับงานโปรเจกต์ขนาดใหญ่ ไม่เหมาะกับงานเบิก-จ่ายอะไหล่ซ่อมบำรุงของช่าง
> 2. **ข้อมูลผิดหมวด:** ตารางความปลอดภัยอย่าง `auth_sessions` และ `login_attempts` ไม่ควรอยู่ใน `inventory` เพราะผิดหลัก Domain-Driven Design (DDD)
> 3. **ความปลอดภัยของสิทธิ์ (Least Privilege):** ผู้ใช้แอป (`app_rw`) ควรมีสิทธิ์แก้ตารางเฉพาะใน `stock_app` เท่านั้น การไม่ให้สิทธิ์แก้โครงสร้างตารางใน `inventory` เป็นการป้องกันไม่ให้บั๊กของแอปไปทำลายตารางหลักของ ERP
> 4. **รองรับการอัปเกรดในอนาคต:** หากองค์กร Restore หรืออัปเดตระบบ ERP ตารางใน `stock_app` จะไม่ถูกทับหรือเสียหาย

### Q2: แล้วทำไมใบปรับสต็อก `stock_adjustments` ถึงไปอยู่ใน `inventory` ไม่ได้อยู่ใน `stock_app`?
> **แนวทางการตอบ:**
> เพราะระบบ ERP มี Trigger ตรวจสอบและคำนวณยอดสต็อกของ `stock_adjustments` ไว้อยู่แล้วอย่างสมบูรณ์ เราจึงเลือกใช้ตารางเดิมเพื่อให้เป็นไปตามมาตรฐานบัญชีคลังขององค์กร 100% โดยเราเพียงสร้างฟังก์ชัน `stock_app.approve_stock_adjustment` เข้าไปช่วยล็อกแถวด้วย Advisory Lock เพื่อป้องกันการกดอนุมัติชนกัน (Race Condition)

### Q3: ระบบป้องกันสต็อกติดลบและการเบิกของพร้อมกันอย่างไร?
> **แนวทางการตอบ:**
> 1. **ระดับฐานข้อมูล:** มี CHECK Constraint `quantity_on_hand >= 0` ใน `inventory.stock_balances`
> 2. **ระดับ Transaction:** ใช้ `SELECT ... FOR UPDATE` ล็อกแถวสินค้าขณะทำรายการเบิก และใช้ `pg_advisory_xact_lock` ในขั้นตอนอนุมัติปรับปรุงสต็อก
> 3. **ระดับ Business Logic:** ใน `stock-repository` มีการตรวจสอบยอด `quantity_on_hand - quantity_reserved` ล่วงหน้าก่อนส่งคำสั่งตัดยอดเสมอ

---

## 5. คู่มือและตัวอย่างสคริปต์การทำ Migration สู่ระบบจริง (Production Runbook)

เมื่อถึงเวลาที่จะนำระบบขึ้นใช้งานจริง (Production) ร่วมกับฐานข้อมูลหลักของบริษัทที่มาจาก `schema_dump_42with_data.sql` เราจะมีขั้นตอนและตัวอย่างการเขียน/รันคำสั่งดังนี้:

### 5.1 แนวคิดสำคัญ: ทำไมไม่แก้ทับไฟล์ `schema_dump_42with_data.sql` ตรงๆ?
* `schema_dump_42with_data.sql` คือ **Baseline ดิบจาก ERP** หากเราเอา Text Editor ไปแก้ไฟล์นี้ตรงๆ จะทำให้:
  1. ย้อนกลับไม่ได้หากเกิดข้อผิดพลาด
  2. แยกไม่ออกว่าส่วนไหนคือของเดิมจาก ERP และส่วนไหนคือฟีเจอร์ใหม่ที่ทีมเราพัฒนา
  3. เมื่อ ERP มี Dump 43 หรือ 44 ออกมาในอนาคต จะไม่สามารถ Diff หรืออัปเกรดต่อได้

---

### 5.2 ตัวอย่างการเขียนและลำดับการรัน Migration (2 ทางเลือก)

#### ทางเลือกที่ 1: รันแบบมืออาชีพผ่าน Drizzle ORM (แนะนำสำหรับ Node.js App)
ไม่ต้องเขียนคำสั่ง SQL ทีละบรรทัดด้วยมือ เพราะไฟล์ `0000` ถึง `0009` ถูกทดสอบและเก็บเวอร์ชันไว้ใน `backend/migrations/` แล้ว:

```powershell
# ขั้นตอนที่ 1: Restore ฐานข้อมูลสะอาดจาก Dump 42 เข้า PostgreSQL
psql -U postgres -d stockdb -f docs/schema/schema_dump_42with_data.sql

# ขั้นตอนที่ 2: รันคำสั่ง Migration อัตโนมัติผ่านระบบที่เราเขียนไว้
cd backend
npm run db:migrate
# หรือ: npx drizzle-kit migrate
```

**เบื้องหลังการทำงาน:**
Drizzle ORM จะอ่านโฟลเดอร์ `backend/migrations/` และส่งคำสั่ง SQL ไปสร้าง Schema `stock_app`, ตาราง, วิว, ฟังก์ชัน และสิทธิ์ต่าง ๆ ตามลำดับ 0000 → 0009 ทีละสเต็ปแบบ Transaction-safe พร้อมบันทึกลงตาราง Tracking ของ ORM

---

#### ทางเลือกที่ 2: การเขียนสคริปต์ SQL รวมก้อนเดียวสำหรับส่งมอบ DBA / พี่เลี้ยง (`scripts/deploy_stock_app.sql`)
กรณีพี่เลี้ยงหรือผู้ดูแลฐานข้อมูล (DBA) ขอไฟล์ `.sql` ก้อนเดียวเพื่อไปรันบน Server เอง เราจะเขียนไฟล์แยกต่างหาก (ไม่ทับ 42) โดยมีโครงสร้างตัวอย่างดังนี้:

```sql
-- =========================================================================
-- FILE: scripts/deploy_stock_app_v1.sql
-- DESCRIPTION: ติดตั้งระบบ stock_app เพิ่มเติมบนฐานข้อมูล ERP (Schema 42)
-- AUTHOR: Cirrus Marine Stock Project Team
-- =========================================================================

\set ON_ERROR_STOP on
BEGIN; -- ใช้ Transaction ครอบ หากมีข้อผิดพลาดระบบจะ Rollback ทันที ป้องกันข้อมูลพัง

-- -------------------------------------------------------------------------
-- 1. สร้าง Schema สำหรับแอปพลิเคชันใหม่ (แยกขาดจาก ERP)
-- -------------------------------------------------------------------------
CREATE SCHEMA IF NOT EXISTS stock_app;

-- -------------------------------------------------------------------------
-- 2. สร้างตารางงานเอกสารหน้าร้าน (ตัวอย่าง: ตารางใบเบิกพัสดุช่าง)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS stock_app.requisitions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    requisition_no VARCHAR(50) NOT NULL UNIQUE,
    technician_name VARCHAR(100) NOT NULL,
    department_id UUID REFERENCES core.departments(id),
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES core.users(id)
);

CREATE TABLE IF NOT EXISTS stock_app.requisition_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    requisition_id UUID NOT NULL REFERENCES stock_app.requisitions(id) ON DELETE CASCADE,
    item_id UUID NOT NULL REFERENCES inventory.items(id),
    warehouse_id UUID NOT NULL REFERENCES inventory.warehouses(id),
    quantity NUMERIC(12, 3) NOT NULL CHECK (quantity > 0),
    returned_quantity NUMERIC(12, 3) NOT NULL DEFAULT 0,
    consumed_quantity NUMERIC(12, 3) NOT NULL DEFAULT 0
);

-- -------------------------------------------------------------------------
-- 3. สร้าง Security Barrier View สำหรับค้นหาสินค้า (ไม่เปิดเผยต้นทุน)
-- -------------------------------------------------------------------------
CREATE OR REPLACE VIEW stock_app.v_chat_stock WITH (security_barrier = true) AS
SELECT 
    i.id AS item_id,
    i.part_no,
    i.part_name,
    i.reorder_point,
    COALESCE(SUM(b.quantity_on_hand - b.quantity_reserved), 0) AS available_quantity
FROM inventory.items i
LEFT JOIN inventory.stock_balances b ON b.item_id = i.id
WHERE i.is_active = true
GROUP BY i.id, i.part_no, i.part_name, i.reorder_point;

-- -------------------------------------------------------------------------
-- 4. ตั้งค่าสิทธิ์ความปลอดภัย (Least Privilege)
-- -------------------------------------------------------------------------
GRANT USAGE ON SCHEMA stock_app TO app_rw;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA stock_app TO app_rw;
GRANT SELECT ON ALL TABLES IN SCHEMA stock_app TO app_ro;

-- -------------------------------------------------------------------------
-- 5. สร้างบัญชีผู้ดูแลระบบเริ่มต้น (Argon2id Hash)
-- -------------------------------------------------------------------------
INSERT INTO core.users (id, name, email, is_active)
VALUES ('f6ec3062-9999-4687-9df4-1eca0de4f4e9', 'Admin Cirrus Marine', 'admin@cirrusmarine.com', true)
ON CONFLICT (id) DO NOTHING;

COMMIT; -- ยืนยันการติดตั้งเมื่อทุกอย่างสำเร็จ
```

---

### 5.3 วิธีล้างข้อมูลทดสอบ (Test Data Cleanup) ก่อนส่งมอบ
หากมีการทดสอบระบบในเครื่องของเราแล้ว แต่ต้องการ "คงโครงสร้างไว้ แต่ล้างรายการเบิก/คืน/ขาย ที่ทดสอบเล่นออกให้หมด":

```sql
-- รันเฉพาะใน Schema stock_app (ไม่กระทบตารางสินค้าหรือข้อมูลหลักของ ERP)
TRUNCATE TABLE 
    stock_app.return_items,
    stock_app.returns,
    stock_app.requisition_items,
    stock_app.requisitions,
    stock_app.sale_items,
    stock_app.sales,
    stock_app.alert_log,
    stock_app.auth_sessions,
    stock_app.auth_login_attempts
CASCADE;

-- ล้างรายการ Ledger เฉพาะที่เกิดขึ้นจากการทดสอบ (ถ้าต้องการให้สต็อกกลับไปเท่า ERP ดั้งเดิม)
-- DELETE FROM inventory.stock_ledger WHERE remarks LIKE '%TEST%' OR created_at >= '2026-11-20';
```

