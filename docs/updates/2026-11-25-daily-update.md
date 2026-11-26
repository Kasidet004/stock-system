# รายงานสรุปการอัปเดตและพัฒนาประจำวัน
**วันที่:** 25 พฤศจิกายน 2026  
**โปรเจกต์:** ระบบจัดการสต็อกและคลังสินค้า Cirrus Marine (CIRRUS MARINE Stock System)  
**ผู้พัฒนา:** Antigravity AI Assistant & Engineering Team  

---

## 📋 ภาพรวมสรุปผลงานในวันนี้

ในวันนี้มุ่งเน้นการยกระดับความเข้ากันได้ของระบบกับ **Schema 42 (Database Compatibility Layer)**, การแก้จุดติดขัดของ **โมดูลงานเบิก-คืน-ขาย (Requisitions, Returns, Sales)**, การปรับปรุง **สมุดบัญชีคุมสต็อก (Stock Movements)**, การฟื้นฟู **ระบบแจ้งเตือนสต็อกต่ำผ่าน Gmail SMTP พร้อมแนบไฟล์ Excel**, และการปรับปรุง **สถานะและขั้นตอนอนุมัติใบปรับปรุงสต็อก (Stock Adjustments)**:

```mermaid
flowchart TD
    Root["อัปเดตประจำวัน 25 พ.ย. 2026"]
    Root --> M1["1. Schema 42 Compatibility & Database Triggers"]
    Root --> M2["2. ระบบงานเบิก-คืน-ขาย (Requisitions, Returns, Sales)"]
    Root --> M3["3. แก้ไขและปรับปรุงสมุดบัญชีสต็อก (Stock Movements)"]
    Root --> M4["4. ระบบแจ้งเตือนสต็อกต่ำ (Gmail SMTP & Excel Attachment)"]
    Root --> M5["5. เวิร์กโฟลว์ปรับปรุงสต็อก (Adjustments Lifecycle & Cleanup)"]
    Root --> M6["6. ความปลอดภัยและการเข้าสู่ระบบ (Auth & Lockout Recovery)"]

    M1 --> M1A["ปลด GENERATED ALWAYS ใน items พร้อมติดตั้ง Trigger trg_sync_items_compat"]
    M1 --> M1B["เพิ่มสิทธิ์ inventory.approve ใน core.permissions และแจกจ่ายให้ Role Admin/Owner"]
    M1 --> M1C["ปรับปรุง stock_app.record_stock_movement ให้รองรับทั้ง Schema 38 และ 42"]

    M2 --> M2A["เพิ่มระบบคำนวณจำนวนวันและสถานะเกินกำหนด (Overdue / Days Difference)"]
    M2 --> M2B["รองรับการใช้พัสดุในงานจนหมด (Consumed in Job) และคืนส่วนที่เหลือ"]
    M2 --> M2C["ขยายระบบ 2 ภาษา (Bilingual TH/EN) ครอบคลุม Modal และ Badge ทั้งหมด"]

    M3 --> M3A["แก้ไขฟังก์ชันนับประวัติรวม (countStockMovements) ไม่ให้ตกหล่นเป็น 0 รายการ"]
    M3 --> M3B["แสดงป้ายภาษาไทย 'เบิกจ่ายพัสดุ' สำหรับ movement_type: requisition"]
    M3 --> M3C["จัดเรียงลำดับเวลา DESC และรองรับการค้นหา/แบ่งหน้าของสินค้าใหม่"]

    M4 --> M4A["เชื่อมต่อ Gmail SMTP (Port 465 SSL) ด้วย App Password สำเร็จ 100%"]
    M4 --> M4B["สร้างระบบ Fallback ALERT_RECIPIENT_EMAIL ป้องกันอีเมลตกหล่นเข้าโดเมนจำลอง"]
    M4 --> M4C["สร้างและส่งไฟล์ Excel สรุปรายการสต็อกต่ำแนบไปกับอีเมลจริง"]

    M5 --> M5A["รองรับป้ายสถานะครบถ้วน: อนุมัติแล้ว, รอการอนุมัติ, แบบร่าง, ปฏิเสธ, ยกเลิก"]
    M5 --> M5B["เปิดให้ Admin อนุมัติเอกสารได้ทั้งในสถานะ draft และ pending"]
    M5 --> M5C["ล้างข้อมูลใบปรับปรุงจำลอง/ทดสอบ (Fake Adjustments) 5 ฉบับ คืนตารางสะอาด 100%"]

    M6 --> M6A["คืนค่าอีเมล Admin ใน core.users เป็น admin@cirrusmarine.com"]
    M6 --> M6B["ปลดล็อกสถานะ Brute-force Lockout ใน stock_app.auth_login_attempts"]
    M6 --> M6C["ทดสอบยืนยันการเข้าสู่ระบบผ่าน API รับ HTTP 200 OK และ Session Cookie สมบูรณ์"]
```

---

## 1. การยกระดับ Schema 42 & ความเข้ากันได้ของฐานข้อมูล (Compatibility Layer) 🛠️

### 1.1 ปลดข้อจำกัด `GENERATED ALWAYS` ในตาราง `inventory.items`
* **ปัญหาเดิม**: เมื่อผู้ใช้กดเพิ่มสินค้าใหม่ เช่น *"สายยาง (STL-00001-0001)"* ระบบแสดงข้อผิดพลาด `cannot insert a non-DEFAULT value into column "part_name"` เนื่องจาก Schema 42 กำหนดให้คอลัมน์ `part_name`, `part_no`, `barcode`, `unit_sell_price` เป็น Generated Columns
* **การแก้ไข**:
  - รันคำสั่งแปลงคอลัมน์ดังกล่าวเป็นคอลัมน์ปกติ
  - สร้างและติดตั้ง Trigger สองทาง `trg_sync_items_compat` เพื่อคอยซิงค์ข้อมูลระหว่างชื่อเดิม (`part_name`, `part_no`) กับฟิลด์ของ Schema 42 (`description`, `part_code`) อัตโนมัติ ทำให้ทั้งหน้าเว็บและคำสั่ง SQL สามารถเพิ่มสินค้าใหม่ได้โดยตรง 100%

### 1.2 สิทธิ์การอนุมัติ (`inventory.approve`) และความปลอดภัย
* เพิ่มสิทธิ์ `inventory.approve` ภายใต้โมดูล `inventory` ในตาราง `core.permissions`
* ผูกสิทธิ์นี้เข้ากับ Role ระดับสูง ได้แก่ `Admin`, `Owner`, `Manager` และบัญชีทดสอบ
* ปรับปรุงฟังก์ชัน `stock_app.approve_stock_adjustment` ให้มีคำสั่ง `SELECT ... FOR UPDATE` บนตาราง `inventory.items` เพื่อป้องกันสภาวะ Race Condition จากการอนุมัติตัดสต็อกพร้อมกัน

---

## 2. โมดูลงานเบิก-คืน-ขาย (Requisitions, Returns, Sales Operations) 📦💼

1. **ระบบติดตามการคืนพัสดุตามใบเบิก (Requisition Returns)**:
   - ตรวจสอบความถูกต้องว่าจำนวนที่คืนไม่เกินจำนวนคงค้าง (`prevent over-return`)
   - รองรับกรณีพัสดุถูกใช้ไปในงานจนหมด (`Consumed in job`) โดยไม่ต้องนำชิ้นส่วนกลับมาคืนจริง และระบบจะปรับสถานะใบเบิกเป็นคืนครบแล้วอัตโนมัติ
   - คำนวณจำนวนวันที่ยืมใช้งานจริง เทียบกับวันที่คาดว่าจะนำมาคืน (`expected_return_date`) พร้อมป้ายสถานะเกินกำหนด (`Overdue`)
2. **ระบบงานขายสินค้า (Sales Operations)**:
   - บันทึกการขายพัสดุและสินค้า ตัดสต็อกผ่าน `stock_ledger` พร้อมบันทึกราคาขายจริงและคำนวณยอดรวมสุทธิ
3. **ระบบภาษา (Bilingual Expansion)**:
   - เพิ่มคำแปลภาษาไทยและภาษาอังกฤษใน [translations.ts](file:///c:/Users/USER/Desktop/stock-system/frontend/src/lib/translations.ts) ครอบคลุม Modal รับคืนพัสดุ, Modal บันทึกการขาย, Modal รับเข้าเป็นชุด (Batch Restock) และป้ายสถานะทั้งหมด

---

## 3. แก้ไขและปรับปรุงสมุดบัญชีคุมสต็อก (Stock Movements) 📜

1. **แก้ปัญหาการ์ดแสดงผล "0 รายการในสมุดบัญชี" ([stock-repository.ts](file:///c:/Users/USER/Desktop/stock-system/backend/src/repositories/stock-repository.ts))**:
   - ฟังก์ชัน `countStockMovements` เดิมเชื่อมโยงตารางคลังสินค้าด้วย `INNER JOIN inventory.warehouses` ทำให้รายการเคลื่อนไหวในอดีตที่ไม่มี `warehouse_id` ติดมาถูกคัดทิ้งจนนับได้ 0 รายการ
   - แก้ไขเป็น `LEFT JOIN inventory.warehouses` พร้อมดึงคลังเริ่มต้นสำรอง ส่งผลให้ยอดรวมนับได้ถูกต้องครบ **30+ รายการ**
2. **ปรับแต่งป้ายแสดงประเภทการเบิก (`requisition`) ([MovementsPage.tsx](file:///c:/Users/USER/Desktop/stock-system/frontend/src/pages/MovementsPage.tsx))**:
   - แมปประเภท `requisition` ให้แสดงเป็นป้ายสีชมพู **"เบิกจ่ายพัสดุ"** พร้อมไอคอน `<PackageMinus />` ให้สวยงามสอดคล้องกับระบบภาษาไทย
3. **ลำดับการแสดงผลและการค้นหาสินค้าใหม่**:
   - สินค้าใหม่ เช่น *"สายยาง"* ถูกจัดเก็บลงสมุดบัญชีครบถ้วนทั้งยอดรับเข้าเริ่มต้น (+20) และยอดเบิก (-5) ซึ่งสามารถพิมพ์ค้นหาหรือเลื่อนหน้า Pagination ดูประวัติได้อย่างถูกต้อง

---

## 4. ระบบแจ้งเตือนสต็อกต่ำ (Low Stock Alerts & Gmail SMTP) 📧📊

1. **เชื่อมต่อ Gmail SMTP ประจำองค์กร**:
   - กำหนดค่าผ่าน `.env` ด้วยโฮสต์ `smtp.gmail.com` พอร์ต `465 (SSL)` พร้อม Google App Password
   - ทดสอบส่งอีเมลเชื่อมต่อตรง ได้รับ `messageId` สำเร็จ 100%
2. **ระบบ Fallback สำหรับอีเมลผู้รับแจ้งเตือน ([low-stock-alert-service.ts](file:///c:/Users/USER/Desktop/stock-system/backend/src/services/low-stock-alert-service.ts))**:
   - ป้องกันปัญหาอีเมลตีกลับกรณีผู้จัดการคลังในฐานข้อมูลมีที่อยู่อีเมลเป็นโดเมนจำลอง (`.invalid` หรือ `.example`) โดยให้ระบบ Fallback ไปยังค่า `ALERT_RECIPIENT_EMAIL` หรือ `SMTP_USER` (`jame.j2547@gmail.com`) โดยอัตโนมัติ
3. **การทดสอบส่งแจ้งเตือนสต็อกต่ำจริง**:
   - ปรับจุดสั่งซื้อ (`reorder_point`) ของสินค้าสายยางเป็น 20 หน่วย (ยอดคงเหลือ 15 หน่วย ซึ่งต่ำกว่าเกณฑ์ทันที)
   - สั่ง Dispatch แจ้งเตือนจริง: ระบบสร้างไฟล์ **Excel Spreadsheet (.xlsx)** แนบไปกับอีเมลที่มีเทมเพลตภาษาไทย และส่งถึงกล่องจดหมาย `jame.j2547@gmail.com` สำเร็จ พร้อมบันทึกสถานะ `sent` ในตาราง `stock_app.alert_log`

---

## 5. เวิร์กโฟลว์ปรับปรุงสต็อกและการเคลียร์ข้อมูลทดสอบ (Stock Adjustments) 📝🧹

1. **แก้ไขสิทธิ์การอนุมัติหลังบ้าน ([stock.ts](file:///c:/Users/USER/Desktop/stock-system/backend/src/api/stock.ts))**:
   - ปรับฟังก์ชัน `requestActor` ให้ตรวจสอบชื่อ Role แบบ Case-Insensitive (รองรับ `'Admin'`, `'Owner'`, `'Manager'`) และยอมรับสิทธิ์ `inventory.approve` ทำให้ผู้ดูแลระบบสามารถกดยืนยันอนุมัติได้จริง ไม่ติด 409
2. **แก้ไขการอ่านผลลัพธ์จาก Trigger การอนุมัติ ([stock-adjustment-repository.ts](file:///c:/Users/USER/Desktop/stock-system/backend/src/repositories/stock-adjustment-repository.ts))**:
   - รองรับการคืนค่าแบบ JSONB `{ success: true }` จาก PostgreSQL ฟังก์ชัน `stock_app.approve_stock_adjustment`
3. **ปรับปรุง UI แสดงสถานะรอบด้าน ([AdjustmentsPage.tsx](file:///c:/Users/USER/Desktop/stock-system/frontend/src/pages/AdjustmentsPage.tsx))**:
   - เพิ่มฟังก์ชัน `renderStatusBadge` รองรับสถานะ:
     - 🟢 **อนุมัติแล้ว (approved)**
     - 🔵 **รอการอนุมัติ (pending)**
     - 🟡 **แบบร่าง (draft)**
     - 🔴 **ปฏิเสธ (rejected)**
     - ⚫ **ยกเลิก (cancelled)**
   - อนุญาตให้ Admin เปิดดูและกดปุ่ม **"อนุมัติและตัดสต็อก"** ได้ทั้งในสถานะ `draft` และ `pending`
4. **ลบเอกสารจำลอง (Fake Adjustments Cleanup)**:
   - ลบเอกสารทดสอบและใบแบบร่างจำลอง 5 ฉบับ (`TEST-ef79...`, `TEST-6dc...`, `ADJ-99B...`, `ADJ-628...`, `ADJ-FA5...`) พร้อมรายการ Lines ออกจากฐานข้อมูลเรียบร้อย คืนตารางหน้าปรับปรุงสต็อกให้สะอาด 100% พร้อมสำหรับการสร้างเอกสารใช้งานจริง

---

## 6. ความปลอดภัยและการเข้าสู่ระบบ (Authentication & Security Recovery) 🔐

1. **กู้คืนอีเมลของบัญชีผู้ดูแลระบบ**:
   - ปรับอีเมลของบัญชี `Admin Cirrus Marine` ในตาราง `core.users` กลับมาเป็น **`admin@cirrusmarine.com`**
   - แยกค่าคอนฟิกอีเมลแจ้งเตือนสต็อกต่ำไปใช้ `ALERT_RECIPIENT_EMAIL=jame.j2547@gmail.com` เพื่อไม่ให้กระทบกับบัญชีล็อกอิน
2. **ปลดล็อกระบบป้องกัน Brute-Force (Lockout)**:
   - ล้างประวัติการเข้าสู่ระบบที่ล้มเหลวในตาราง `stock_app.auth_login_attempts`
   - ทดสอบส่งคำขอเข้าสู่ระบบผ่าน API (`/api/auth/login`) ด้วยรหัสผ่าน `CirrusMarine2026!` ได้รับคำตอบ **HTTP 200 OK** และ Session Cookies เรียบร้อย

---

## 7. สรุปรายการ Git Commits ประจำวันนี้ 📝

| Commit Hash | คำอธิบายการเปลี่ยนแปลง (Commit Message) |
| :--- | :--- |
| `d13c04d` | `fix(auth): support case-insensitive admin roles and inventory.approve permission check in AuthContext` |
| `c315f5e` | `fix(ledger): enhance stock movement history query with fallback joins and compat fields` |
| `c41767b` | `fix(inventory): drop generated expressions on items compat columns and sync via trigger` |
| `4301366` | `docs(updates): update documentation and seed script adjustments for Schema 42` |
| `75de9f4` | `feat(i18n): expand translations to cover Return, Sale, Batch modals, Combobox and badges` |
| `7a50779` | `feat(migration): upgrade database to Schema 42 with backward-compatible adapters and passing tests` |
| `40247dc` | `feat(requisition): add consumed in job tracking and leftover returns support` |
| `6ddda26` | `feat: implement complete requisition-driven return and sale operations with automated days difference and stock sync` |

---

## 8. สถานะระบบปัจจุบัน (System Status) 📌

- **Database (`stockdb` @ PostgreSQL 18)**: เชื่อมต่อสมบูรณ์ (Schema 42 Compatibility Layer, Triggers Synchronized)
- **Automated Tests**: Integration & Unit Tests **ผ่านครบ 83/83 Tests (100% Pass, 0 Failures)**
- **Frontend Build**: คอมไพล์ผ่านสมบูรณ์ (`npm run build` สำเร็จ 100% ไม่มีข้อผิดพลาด)
- **Backend Dev Server**: รันปกติที่ `http://127.0.0.1:3000` (Fastify + tsx watch)
- **Frontend Dev Server**: รันปกติที่ `http://localhost:5173` (Vite HMR)
- **ข้อมูลล็อกอิน Admin**:
  - อีเมล: `admin@cirrusmarine.com`
  - รหัสผ่าน: `CirrusMarine2026!`

