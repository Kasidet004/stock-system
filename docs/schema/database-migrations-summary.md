# สรุปประวัติการทำ Database Migration (Database Migrations Summary)
**ระบบจัดการสต็อกสินค้า (Cirrus Marine Stock System)**  
*เอกสารอ้างอิงโครงสร้างฐานข้อมูลและการเปลี่ยนแปลง (Schema Evolution)*

---

## 1. ภาพรวมโครงสร้างฐานข้อมูล (Database Architecture)

ระบบฐานข้อมูลทำงานบน **PostgreSQL 18** โดยแบ่งโครงสร้างออกเป็น 2 ส่วนหลัก เพื่อความปลอดภัยและความเสถียรตามหลัก Non-Destructive Architecture:

1. **ERP Baseline Schemas (ระบบหลักเดิมขององค์กร - ห้ามแก้ไขโครงสร้างเดิมโดยตรง):**
   * เริ่มต้นจาก `schema_dump_38_improved.sql` และอัปเกรดข้อมูลจริงเป็น `schema_dump_42with_data.sql`
   * ขอบเขตที่ใช้งาน: 
     * `inventory` (items, stock_balances, stock_ledger, warehouses, warehouse_locations ฯลฯ)
     * `core` (users, roles, permissions, departments)
     * `procurement` (suppliers - อ่านอย่างเดียว)
   * ตรรกะธุรกิจถูกควบคุมด้วย Trigger ในระดับฐานข้อมูล (เช่น `sync_stock_balance`) และ `stock_ledger` เป็น Append-Only
2. **Application Schema (`stock_app` - จัดการผ่าน Drizzle ORM):**
   * สร้างแยกออกมาเฉพาะ เพื่อรองรับฟีเจอร์ใหม่ของเว็บแอปพลิเคชันโดยไม่รบกวนตารางเดิมของระบบ ERP
   * การเพิ่มตาราง, View, หรือฟังก์ชันใหม่ทั้งหมดจะต้องผ่าน Migration Script ของ Drizzle ORM ในโฟลเดอร์ `backend/migrations/`

---

## 2. ลำดับ Migration ทั้งหมดที่รันผ่าน Drizzle ORM

| ลำดับ | ไฟล์ Migration (`.sql`) | วันที่/เวลา | วัตถุประสงค์และสิ่งที่เปลี่ยนแปลง |
|:---:|:---|:---:|:---|
| **0000** | `0000_typical_rockslide.sql` | 19 พ.ย. 2569 | **สร้าง Schema `stock_app` & ตารางแจ้งเตือนสต็อกต่ำ**<br>• `CREATE SCHEMA IF NOT EXISTS "stock_app"`<br>• สร้างตาราง `stock_app.alert_log` บันทึกประวัติการส่งอีเมลเตือนสินค้าใกล้หมด (event_id, item_id, warehouse_id, recipient_user_id, quantity_on_hand, reorder_point, delivery_status)<br>• สร้าง Foreign Keys ผูกกับ `inventory.items`, `inventory.warehouses`, `core.users`<br>• สร้าง Unique & B-Tree Indexes ป้องกันส่งอีเมลซ้ำซ้อน |
| **0001** | `0001_chat-stock-view.sql` | 19 พ.ย. 2569 | **สร้าง Security Barrier View สำหรับค้นหาสินค้า**<br>• สร้าง View `stock_app.v_chat_stock` พร้อมเปิด `WITH (security_barrier = true)`<br>• กรองเฉพาะสินค้าที่ใช้งานอยู่ (`is_active = true`)<br>• **ปิดกั้นข้อมูลอ่อนไหว**: ไม่เปิดเผยต้นทุนสินค้า (`unit_cost`) หรือราคาขายแก่ผู้ใช้ทั่วไป |
| **0002** | `0002_warehouse-manager-view.sql` | 19 พ.ย. 2569 | **สร้าง View จับคู่คลังสินค้ากับผู้จัดการคลัง**<br>• สร้าง View `stock_app.v_warehouse_managers` เพื่อดึงอีเมลและชื่อของผู้จัดการคลังประจำแต่ละสาขา ใช้ส่งอีเมลแจ้งเตือนสต็อกต่ำ |
| **0003** | `0003_auth-sessions.sql` | 19 พ.ย. 2569 | **ระบบจัดเก็บเซสชันผู้ใช้ (Authentication Sessions)**<br>• สร้างตาราง `stock_app.auth_sessions`<br>• บันทึก Access Token Hash และ Refresh Token Hash แบบ One-way Hash<br>• รองรับ Silent Token Refresh และการ Revoke Session เมื่อผู้ใช้ออกจากระบบ |
| **0004** | `0004_auth-session-expiry-index.sql` | 19 พ.ย. 2569 | **เพิ่มประสิทธิภาพ Session Validation**<br>• สร้าง Index `auth_sessions_user_access_expiry_idx` บนคอลัมน์ `(user_id, access_expires_at)` เพื่อให้ตรวจสอบสิทธิ์ได้รวดเร็วระดับ Sub-millisecond |
| **0005** | `0005_auth-login-lockout.sql` | 19 พ.ย. 2569 | **ระบบป้องกัน Brute-Force Login (Lockout)**<br>• สร้างตาราง `stock_app.auth_login_attempts`<br>• บันทึกจำนวนครั้งที่ล็อกอินผิดพลาด (`failed_attempts`) และเวลาที่ถูกระงับชั่วคราว (`locked_until`) โดยแฮชอีเมลด้วย HMAC-SHA256 ร่วมกับ System Pepper |
| **0006** | `0006_secure-stock-adjustment-approval.sql` | 19 พ.ย. 2569 | **ฟังก์ชันอนุมัติปรับปรุงสต็อกแบบ Concurrency Safe**<br>• สร้าง Database Role `stock_adjuster` (NOLOGIN)<br>• สร้างฟังก์ชัน `stock_app.approve_stock_adjustment(...)` ทำงานแบบ `SECURITY DEFINER`<br>• ใช้ **Advisory Lock (`pg_advisory_xact_lock`)** ล็อกรายการสินค้าที่ปรับปรุง เพื่อป้องกัน Race Condition เมื่อมีผู้อนุมัติชนกัน |
| **0007** | `0007_fix-stock-balance-sync.sql` | 19 พ.ย. 2569 | **แก้ไข Trigger การซิงค์ยอดสต็อกคงเหลือ**<br>• ปรับปรุงฟังก์ชัน `inventory.sync_stock_balance()` ของระบบเดิม<br>• ให้ทำ `UPDATE` แถวที่มีอยู่ก่อน และตรวจสอบ CHECK Constraint ก่อน INSERT ป้องกันปัญหาตัดยอดติดลบและการชนกันของ Unique Constraint |
| **0008** | `0008_chat-stock-equivalent-group.sql` | 19 พ.ย. 2569 | **รองรับการค้นหาสินค้าทดแทน**<br>• อัปเดต View `stock_app.v_chat_stock` ให้ดึงคอลัมน์ `equivalent_group_id` เข้ามาด้วย เพื่อให้ระบบแนะนำสินค้าเทียบเคียง/ทดแทนกันได้ |
| **0009** | `0009_keen_puppet_master.sql` | 25 พ.ย. 2569 | **ระบบใบเบิกพัสดุ (Requisitions), รับคืน (Returns), และขายสินค้า (Sales)**<br>• สร้างตาราง `stock_app.requisitions` และ `stock_app.requisition_items`<br>• สร้างตาราง `stock_app.returns` และ `stock_app.return_items`<br>• สร้างตาราง `stock_app.sales` และ `stock_app.sale_items`<br>• ผูก Foreign Keys, CHECK constraints, Indexes<br>• กำหนดสิทธิ์ `GRANT SELECT, INSERT, UPDATE, DELETE` ให้กับ Role `app_rw` และ `GRANT SELECT` ให้กับ `app_ro` |

---

## 3. การปรับปรุงฟังก์ชันพิเศษเพิ่มเติม (Schema 42 Compatibility & Operations)

นอกจาก Migration หลักของ Drizzle แล้ว ยังมีการปรับปรุง Helper Functions เพื่อให้ระบบทำงานร่วมกับ PostgreSQL Schema 42 ได้อย่างสมบูรณ์:

### 3.1 ฟังก์ชันบันทึกความเคลื่อนไหวสต็อก `stock_app.record_stock_movement`
* **ที่มา:** ใน Schema 42 ตาราง `inventory.stock_ledger` บังคับ `lot_id`, `movement_type` (Enum: `receipt`, `requisition`, `return`, `sale`, `adjustment`), และ `source_type`
* **การทำงาน:** สร้างฟังก์ชันแบบ `SECURITY DEFINER` เพื่อรับพารามิเตอร์แล้วแปลงค่าเข้าสู่ `inventory.stock_ledger` โดยอัตโนมัติ พร้อมค้นหา/สร้าง Default Lot ให้ทันที ทำให้การตัดยอดสต็อกเป็นไปอย่าง Atomic ภายใต้ Transaction เดียว

### 3.2 ความเข้ากันได้ของตารางสินค้า `inventory.items` (`part_id` vs `item_id`)
* ปรับปรุง Trigger ให้คอลัมน์ชื่อเดิม (`id`) และคอลัมน์อ้างอิงสำรองซิงค์ข้อมูลตรงกันเสมอ ไม่ให้เกิดปัญหา Generated Column Constraint ขัดแย้ง

---

## 4. สรุปตารางและ View ใน Schema `stock_app` ปัจจุบัน

```
stock_app/
├── 📄 Tables (ตารางข้อมูลแอปพลิเคชัน)
│   ├── auth_sessions           # บันทึกเซสชันผู้ใช้ และ Token Hashes
│   ├── auth_login_attempts     # ป้องกันการ Brute-force ล็อกอิน
│   ├── alert_log               # ประวัติการตรวจพบและส่งอีเมลแจ้งเตือนสต็อกต่ำ
│   ├── requisitions            # หัวเอกสารใบเบิกพัสดุ (REQ-...)
│   ├── requisition_items      # รายการสินค้าในใบเบิก, จำนวนเบิก, คืนแล้ว, ใช้ในงาน
│   ├── returns                 # หัวเอกสารการรับคืนพัสดุ (RET-...)
│   ├── return_items            # รายการที่รับคืนเข้าคลัง และสภาพสินค้า (ดี/ชำรุด/สูญหาย)
│   ├── sales                   # เอกสารการขายสินค้า
│   └── sale_items              # รายการสินค้าที่ขายและยอดรวม
│
├── 👁️ Views (มุมมองความปลอดภัย)
│   ├── v_chat_stock            # ข้อมูลสินค้าและสต็อก ปิดบังราคา/ต้นทุน (Security Barrier)
│   └── v_warehouse_managers    # ข้อมูลจับคู่คลังสินค้ากับผู้จัดการคลังเพื่อส่งอีเมล
│
└── ⚙️ Functions (ฟังก์ชันจัดการสต็อก)
    ├── approve_stock_adjustment # อนุมัติใบปรับสต็อกพร้อม Advisory Lock
    └── record_stock_movement    # บันทึก Ledger เข้า inventory.stock_ledger แบบมาตรฐาน
```

---

## 5. การตรวจสอบความถูกต้อง (Verification)

* ทุกการรัน Migration บันทึกสถานะอยู่ในตาราง `public.__drizzle_migrations`
* โครงสร้างทั้งหมดผ่านการทดสอบอัตโนมัติด้วย Unit & Integration Tests (Vitest / Node.js test runner) ครอบคลุมทั้ง Authentication, RBAC, Stock Ledger Triggers, และ Concurrency Locks
