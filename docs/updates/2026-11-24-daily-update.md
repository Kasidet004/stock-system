# รายงานสรุปการอัปเดตและพัฒนาประจำวัน
**วันที่:** 24 พฤศจิกายน 2026  
**โปรเจกต์:** ระบบจัดการสต็อกและคลังสินค้า Cirrus Marine (CIRRUS MARINE Stock System)  
**ผู้พัฒนา:** Antigravity AI Assistant & Engineering Team  

---

## 📋 ภาพรวมสรุปผลงานในวันนี้

ในวันนี้มุ่งเน้นการพัฒนา **โมดูลประวัติความเคลื่อนไหวสต็อก (Stock Movements)** แบบเต็มรูปแบบ, การปรับปรุงประสบการณ์ใช้งาน (UX/Navigation & Bilingual TH/EN), การสำรองข้อมูล (Database & GitHub Backup), รวมถึงการวิเคราะห์เปรียบเทียบสถาปัตยกรรมฐานข้อมูลระหว่าง **Schema 38** และ **Schema 42** เพื่อวางโครงสร้างระบบ **"เชื่อมงานเบิก-งานคืน (Requisition & Return) และงานขาย (Sales)"**:

```mermaid
flowchart TD
    Root["อัปเดตประจำวัน 24 พ.ย. 2026"]
    Root --> M1["1. โมดูลประวัติความเคลื่อนไหวสต็อก (Stock Movements)"]
    Root --> M2["2. ปรับปรุง UX, Navigation & ระบบ 2 ภาษา (TH/EN)"]
    Root --> M3["3. ระบบสำรองข้อมูล (Database Backup & GitHub Sync)"]
    Root --> M4["4. วิเคราะห์ Schema 42 & วางโครงสร้างงานเบิก-คืน-ขาย"]

    M1 --> M1A["คำนวณยอดคงเหลือสะสม (Running Balance) รายคลังและรวมทุกคลัง"]
    M1 --> M1B["การ์ดสรุป KPI 4 ตัว (รับเข้า, เบิกออก, สุทธิ, จำนวนรายการ)"]
    M1 --> M1C["ตัวกรองละเอียด (ค้นหา, คลัง, ประเภท, ช่วงวันที่) & แก้บั๊ก Enum Cast"]

    M2 --> M2A["เชื่อมลิงก์ 'ดูประวัติทั้งหมด' จากหน้า Dashboard"]
    M2 --> M2B["รีเซ็ตตัวกรองสถานะสต็อกอัตโนมัติเมื่อสลับแท็บ Navbar"]
    M2 --> M2C["อัปเกรด ProductCombobox โหลดรายการสินค้าทันทีเมื่อคลิกเปิด"]
    M2 --> M2D["เพิ่มฟังก์ชัน SECURITY DEFINER (record_stock_movement)"]

    M3 --> M3A["Full pg_dump Snapshot เก็บไว้ใน backups/"]
    M3 --> M3B["ตั้งค่า .gitignore ป้องกันข้อมูลจริงหลุด และ Push ขึ้น GitHub"]

    M4 --> M4A["ออกแบบการผูกใบเบิก-ใบคืน (requisition_line_id + expected_return_date)"]
    M4 --> M4B["ทดสอบ Schema 42 และตัดสินใจใช้ Schema 38 ที่เสถียรเป็นฐานหลัก"]
```

---

## 1. พัฒนาโมดูลประวัติความเคลื่อนไหวสต็อก (Dedicated Stock Movements Module) 📊

### 1.1 ที่มาและความสำคัญ
ผู้ปฏิบัติงานและผู้ดูแลคลังสินค้าต้องการหน้าจอสำหรับตรวจสอบสมุดบัญชีสต็อก (`inventory.stock_ledger`) ย้อนหลังอย่างละเอียด เพื่อดูว่าสินค้าแต่ละชิ้นถูกเบิกไปโดยใคร รับเข้ามาเมื่อไหร่ และมียอดคงเหลือสะสมหลังทำรายการแต่ละครั้งเป็นเท่าใด

### 1.2 สิ่งที่พัฒนาขึ้นใหม่
1. **Frontend Stock Movements Page ([MovementsPage.tsx](file:///c:/Users/USER/Desktop/stock-system/frontend/src/pages/MovementsPage.tsx))**:
   - **KPI Summary Cards (4 การ์ดสรุปผล)**:
     - ยอดรับเข้ารวม (`Total Inflow` +)
     - ยอดเบิกจ่ายรวม (`Total Outflow` -)
     - การเปลี่ยนแปลงสุทธิ (`Net Balance Change`)
     - จำนวนรายการเคลื่อนไหวทั้งหมด (`Total Records`)
   - **Advanced Filter Toolbar**:
     - ค้นหาตามชื่อสินค้า, รหัสพัสดุ (`Part No.`), หมายเหตุ หรือชื่อผู้ทำรายการ
     - กรองตามคลังสินค้า (`Warehouse`)
     - กรองตามประเภทรายการ (`รับเข้าพัสดุ`, `เบิกจ่ายพัสดุ`, `ปรับปรุงยอด`)
     - กรองตามช่วงวันที่เริ่มต้น - สิ้นสุด (`Start Date` - `End Date`) พร้อมปุ่มล้างตัวกรอง
   - **ตารางประวัติพร้อมยอดคงเหลือสะสม (Running Balance Table)**:
     - แสดงวัน-เวลา, ประเภทรายการ (Badge สีแยกประเภทชัดเจน), ข้อมูลสินค้า/หมวดหมู่, คลังสินค้า, จำนวนที่เปลี่ยนแปลง (`+/-`), **ยอดคงเหลือสะสมหลังทำรายการ**, ผู้ทำรายการ และหมายเหตุอ้างอิง (PO / Lot / ผู้เบิก)
2. **Backend Window Function Running Balance ([stock-repository.ts](file:///c:/Users/USER/Desktop/stock-system/backend/src/repositories/stock-repository.ts))**:
   - ใช้ PostgreSQL Window Function `SUM(ledger.quantity) OVER (PARTITION BY ledger.item_id, ledger.warehouse_id ORDER BY ledger.created_at ASC, ledger.id ASC)` คำนวณยอดคงเหลือสะสมรายคลัง (`runningBalance`) และรวมทุกคลัง (`itemTotalRunningBalance`) อย่างแม่นยำ
   - แก้ไขการ Cast `ledger.movement_type::text = $3` ใน `countStockMovements` เพื่อป้องกันปัญหา PostgreSQL Enum Type Mismatch เวลาใช้ตัวกรองประเภทรายการ
3. **รองรับระบบ 2 ภาษาเต็มรูปแบบ (Full Bilingual TH/EN Support)**:
   - เพิ่มคีย์คำแปลภาษาไทยและภาษาอังกฤษใน [translations.ts](file:///c:/Users/USER/Desktop/stock-system/frontend/src/lib/translations.ts) สำหรับหน้า Stock Movements ทั้งหมด

---

## 2. ปรับปรุงการเชื่อมโยงหน้าจอ, UX และความปลอดภัยของฐานข้อมูล 🎨🔒

1. **เชื่อมลิงก์จากหน้า Dashboard ไปยังหน้า Stock Movements ([DashboardPage.tsx](file:///c:/Users/USER/Desktop/stock-system/frontend/src/pages/DashboardPage.tsx))**:
   - เพิ่มปุ่มลิงก์ **`ดูประวัติทั้งหมด →`** บนหัวการ์ด *"ประวัติความเคลื่อนไหวสต็อกล่าสุด"* ในหน้า Dashboard เพื่อให้คลิกสลับไปยังแท็บ `Stock Movements` ได้ทันที
2. **รีเซ็ตตัวกรองอัตโนมัติเมื่อสลับแท็บเมนูหลัก ([App.tsx](file:///c:/Users/USER/Desktop/stock-system/frontend/src/App.tsx) & [Navbar.tsx](file:///c:/Users/USER/Desktop/stock-system/frontend/src/components/Navbar.tsx))**:
   - แก้ปัญหาเวลาคลิกดู *"สินค้าใกล้หมด"* หรือ *"สินค้าหมด"* จากการ์ดบนหน้า Dashboard แล้วเมื่อกดเมนู `Products & Stock` ด้านบน ตัวกรองสถานะเดิมยังค้างอยู่ ให้รีเซ็ต `stockStatus` กลับเป็น `'all'` และล้าง `searchQuery` ทุกครั้งที่สลับแท็บจาก Navbar
3. **อัปเกรดช่องเลือกสินค้า ([ProductCombobox.tsx](file:///c:/Users/USER/Desktop/stock-system/frontend/src/components/ProductCombobox.tsx))**:
   - ปรับปรุงให้เมื่อผู้ใช้คลิกเปิดช่องค้นหาสินค้าในหน้าต่าง **"เบิกพัสดุ (Issue Stock)"** หรือ **"รับเข้าพัสดุ (Receive Stock)"** ระบบจะดึงรายการสินค้าจาก API มาแสดงใน Dropdown ทันทีแม้ยังไม่ได้พิมพ์คำค้นหาและแม้รายการแคชเริ่มต้นยังไม่ถูกโหลด
4. **เพิ่มฟังก์ชัน `stock_app.record_stock_movement` (`SECURITY DEFINER`)**:
   - รักษาหลักการ Least Privilege โดยที่ Role `app_rw` ไม่มีสิทธิ์ `INSERT` ลง `inventory.stock_ledger` หรือ `UPDATE` ลง `inventory.stock_balances` โดยตรง แต่เรียกผ่านฟังก์ชัน `stock_app.record_stock_movement` ที่เป็น `SECURITY DEFINER` (ภายใต้ `stock_adjuster`) ทำให้การกดเบิกพัสดุ, รับเข้าพัสดุ และเพิ่มสินค้าใหม่ทำงานได้อย่างปลอดภัยและผ่านชุดทดสอบสิทธิ์ 100%

---

## 3. การสำรองข้อมูล (Database Backup) และซิงก์โค้ดขึ้น GitHub 💾

1. **Full Local Database Backup**:
   - สำรองฐานข้อมูล `stockdb` ทั้งก้อน (Schema + ข้อมูลสินค้า 15 รายการ + ประวัติความเคลื่อนไหว 45 รายการ + ผู้ใช้และสิทธิ์ทั้งหมด) ด้วย `pg_dump` เก็บไว้ที่ `backups/stockdb_pre_schema42_20261124.sql`
   - อัปเดตไฟล์ [.gitignore](file:///c:/Users/USER/Desktop/stock-system/.gitignore) ให้เพิกเฉยโฟลเดอร์ `backups/` และไฟล์ `.sql.bak` เพื่อไม่ให้ข้อมูลจริงขององค์กรหลุดขึ้น Git Repository
2. **GitHub Remote Sync**:
   - Push Commits ที่เสถียรทั้งหมดขึ้น GitHub (`https://github.com/Kasidet004/stock-system.git` บน branch `main`) เรียบร้อยตามคำสั่งผู้ใช้

---

## 4. การวิเคราะห์โครงสร้างงานเบิก-คืน-ขาย & การทดสอบ Schema 42 🔍

### 4.1 การออกแบบโครงสร้างเชื่อมโยง "งานเบิก <-> งานคืน" และ "งานขาย"
ได้ร่วมวางแนวทางการทำงานระหว่างพนักงานผู้เบิกและเจ้าหน้าที่สโตร์ ดังนี้:
- **การเชื่อมโยงงานเบิกและงานคืน**:
  - อ้างอิงรายการคืน (`return_lines`) เข้ากับรายการที่เคยเบิกไป (`requisition_line_id`) เพื่อตรวจสอบได้ชัดเจนว่าเบิกไปเท่าไหร่ คืนแล้วเท่าไหร่ และค้างคืนเท่าไหร่
  - เมื่ออนุมัติการคืน นำจำนวนที่คืนจริง (`quantity`) บันทึกกลับเข้า `inventory.stock_ledger` (`movement_type = 'return'`) เพื่อเพิ่มยอดสต็อกคงเหลืออัตโนมัติ
  - รองรับการแนบรูปภาพหลักฐาน (`evidence_image_path`) ทั้งตอนเบิกและตอนคืน และเพิ่มฟิลด์ **`expected_return_date` (วันที่คาดว่าจะนำมาคืน)** สำหรับติดตามอุปกรณ์/เครื่องมือที่ยืมไปใช้งาน
- **ระบบงานขาย (`sales` & `sale_lines`)**:
  - รองรับการบันทึกชื่อลูกค้า (`customer_name`), ชื่อเรือ (`vessel_name`), ราคาตั้งต้น (`original_price`), ราคาขายจริง (`sold_price`) และตัดสต็อกผ่าน `stock_ledger` เมื่ออนุมัติรายการ

### 4.2 ผลการทดสอบสลับใช้ Schema 42 และการตัดสินใจเลือกแนวทางที่ 2
- **สิ่งที่พบจากการทดลองนำเข้า Schema 42 (`schema_dump_42with_data.sql`)**:
  - ใน Schema 42 (Migration 49–56 `InventoryRedesign*`) มีการรื้อโครงสร้างตารางหลักของโมดูล `inventory` ได้แก่ การตัดระบบแยกคลังสินค้า (`warehouse_id`) ออกจาก `stock_ledger` และเอกสารทั้งหมด, การลบตาราง `stock_balances` เดิม, การเปลี่ยนชื่อคอลัมน์ใน `inventory.items` (`part_name` ➔ `description`, `part_no` ➔ `part_code`) และการเพิ่ม Trigger บังคับรูปแบบรหัสสินค้า
  - การเปลี่ยนแปลงดังกล่าวส่งผลกระทบต่อหน้าเว็บและระบบเดิมที่พัฒนาไว้บน Schema 38 หลายจุด (เช่น การแสดงผลคลังสินค้า, การค้นหาสินค้า และการบันทึกเบิก/รับ)
- **การตัดสินใจ (แนวทางที่ 2)**:
  - **กู้คืนฐานข้อมูลกลับมายัง Schema 38 เดิมที่เสถียร 100%** จากไฟล์ Backup `backups/stockdb_pre_schema42_20261124.sql`
  - ระบบเดิมทั้งหมด (สินค้า 15 รายการ, ประวัติความเคลื่อนไหว 45 รายการ, คลังพัสดุหลัก, ระบบปรับสต็อก, แจ้งเตือนสต็อกต่ำ และแชตบอท) กลับมาทำงานได้สมบูรณ์ 100%
  - ขั้นตอนต่อไปจะใช้วิธี **นำเฉพาะโครงสร้างตารางและฟีเจอร์ "งานเบิก-งานคืน และงานขาย" มาพัฒนาต่อยอดเพิ่มบน Schema 38** โดยไม่กระทบตารางและฟีเจอร์เดิมที่ทำงานได้ดีอยู่แล้ว

---

## 5. สรุปรายการ Git Commits ประจำวันนี้ 📝

| Commit Hash | คำอธิบายการเปลี่ยนแปลง (Commit Message) |
| :--- | :--- |
| `2ac2579` | `chore: ignore database backup folder and files` |
| `4448004` | `fix(nav): reset stock status and query to default when switching tabs` |
| `6bcdce2` | `feat(dashboard): link recent movements card header to Stock Movement page` |
| `8abfedd` | `feat(i18n): support full bilingual TH/EN in Stock Movements page` |
| `40950cf` | `fix(stock): cast movement_type enum to text in stock ledger queries` |
| `3fa483c` | `test(stock): assert stock invariant relationships rather than static seed numbers` |
| `f508bbd` | `feat(stock): add dedicated Stock Movement module with running balance calculation` |

---

## 6. สถานะระบบปัจจุบัน (System Status) 📌

- **Database (`stockdb` @ PostgreSQL 18)**: Schema 38 เสถียร (15 Products, 45 Ledger Movements, 1 Main Shipyard Warehouse)
- **Automated Tests**: Integration & Route Tests **Passed 100%**
- **Backend Server**: รันปกติที่ `http://localhost:3000`
- **Frontend Server**: รันปกติที่ `http://localhost:5173`

