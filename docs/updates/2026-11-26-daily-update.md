# รายงานสรุปการอัปเดตและพัฒนาประจำวัน
**วันที่:** 26 พฤศจิกายน 2026  
**โปรเจกต์:** ระบบจัดการสต็อกและคลังสินค้า Cirrus Marine (CIRRUS MARINE Stock System)  
**ผู้พัฒนา:** Antigravity AI Assistant & Engineering Team  

---

## 📋 ภาพรวมสรุปผลงานในวันนี้

ในวันนี้ทีมพัฒนาได้มุ่งเน้นการจัดทำ **คู่มือและสถาปัตยกรรมการทำ Migration สู่ Production (Production Runbook & Architecture Documentation)**, การตอบข้อซักถามเชิงลึกเกี่ยวกับโครงสร้างฐานข้อมูล ERP, การพัฒนา **ระบบนโยบายการคืนพัสดุอัจฉริยะ (Smart Return Policy Workflow)** เพื่อลดความซ้ำซ้อนในกระบวนการเบิก-คืนของช่าง, และการเพิ่มตัวเลือกกำหนดประเภทพัสดุและนโยบายการคืนในหน้าจัดการสินค้า:

```mermaid
flowchart TD
    Root["อัปเดตประจำวัน 26 พ.ย. 2026"]
    Root --> M1["1. เอกสารสถาปัตยกรรม & Production Migration Runbook"]
    Root --> M2["2. วิเคราะห์โครงสร้าง Schema & ความจริงของ Database Views"]
    Root --> M3["3. ระบบนโยบายการคืนพัสดุอัจฉริยะ (Smart Return Policy)"]
    Root --> M4["4. ปรับปรุงหน้าจอเพิ่มสินค้า (Item Type & Return Policy UI)"]
    Root --> M5["5. ปรับแต่งหน้าสมุดบัญชีสต็อก & หน้าปรับปรุงสต็อก"]
    Root --> M6["6. การทดสอบอัตโนมัติและการสร้าง Build (Verification)"]

    M1 --> M1A["จัดทำเอกสาร database-migrations-summary.md ครอบคลุม 0000-0009"]
    M1 --> M1B["เขียนคู่มือ Production Runbook เปรียบเทียบวิธี Drizzle vs Clean Dump"]
    M1 --> M1C["สรุปแนวทาง Zero Schema Changes โดยใช้ประโยชน์จาก Enum เดิมของ DB"]

    M2 --> M2A["ไขข้อข้องใจ stock_balances / stock_location_balances เป็น PostgreSQL View"]
    M2 --> M2B["ตรวจสอบข้อมูลใน schema_dump_42with_data.sql ยืนยัน items เริ่มต้นเป็น 0 แถว"]

    M3 --> M3A["เชื่อมโยง inventory.return_policy ('full', 'partial', 'none') เข้ากับใบเบิก"]
    M3 --> M3B["ของสิ้นเปลือง (none) ตัดจบ auto-complete ทันที ไม่ต้องค้างรอคืน"]
    M3 --> M3C["รองรับใบเบิกแบบผสม (Mixed Items) แสดงเฉพาะของที่ต้องคืนในหน้าคืนพัสดุ"]
    M3 --> M3D["ปรับปุ่มใน Return Modal เป็น 'ใช้หมดแล้ว' (Quick Consumed) และ 'คืนทั้งหมด'"]

    M4 --> M4A["เพิ่มช่องเลือก ชนิดพัสดุ (Item Type) และ นโยบายการคืนพัสดุ ใน Modal เพิ่มสินค้า"]
    M4 --> M4B["มี Smart Default เลือก Tool -> คืนเต็มจำนวน, เลือก Part -> ของสิ้นเปลือง"]
    M4 --> M4C["แสดง Badge นโยบายการคืนกำกับข้างชื่อสินค้าในตารางสินค้า"]

    M5 --> M5A["Movements: แมปตัวกรอง 'เบิกจ่าย' ให้ครอบคลุมทั้ง issue และ requisition"]
    M5 --> M5B["Adjustments: รวมช่องค้นหาเข้ากับส่วนหัวตารางและลบการ์ดค้นหาด้านล่างที่ซ้ำซ้อน"]

    M6 --> M6A["เพิ่ม Test Case ที่ 7 ทดสอบการเบิกของสิ้นเปลืองและ auto-complete"]
    M6 --> M6B["Integration Tests ผ่านครบ 84/84 Tests (100% Pass)"]
    M6 --> M6C["Frontend Vite Build ผ่านฉลุย Type-Safe 100%"]
```

---

## 1. เอกสารสถาปัตยกรรม & Production Migration Runbook 📚🚀

จัดทำและอัปเดตเอกสารสรุปการเปลี่ยนแปลงฐานข้อมูล [docs/schema/database-migrations-summary.md](file:///c:/Users/USER/Desktop/stock-system/docs/schema/database-migrations-summary.md) อย่างละเอียด:

1. **บันทึกประวัติ Migration ทั้งหมด (0000 - 0009)**:
   - บันทึกที่มา วัตถุประสงค์ และคำสั่ง SQL ของแต่ละ Migration ตั้งแต่ระบบยืนยันตัวตน, เซสชัน, สิทธิ์ RBAC, ใบเบิก-คืน-ขาย, เอกสารปรับปรุงสต็อก ไปจนถึงระบบประวัติการแจ้งเตือน
2. **Q&A ตอบคำถามทางเทคนิค (Mentor & Architecture Review)**:
   - อธิบายว่าทำไมจึงแยกแอปพลิเคชันใหม่อยู่ใน schema `stock_app` เพื่อไม่ให้กระทบตารางเดิมของระบบ ERP
   - ชี้แจงสถาปัตยกรรม Event-Driven Ledger ที่อาศัย Triggers ในการคำนวณยอดคงเหลือ
3. **คู่มือการนำระบบขึ้น Production (Section 5: Production Runbook)**:
   - **แนวทางที่ 1 (แนะนำ)**: รัน Migration อัตโนมัติด้วย Drizzle Migrations บนฐานข้อมูลจริงที่มี Schema Baseline ครบถ้วน พร้อมสคริปต์ PowerShell / Bash ที่ปลอดภัย
   - **แนวทางที่ 2 (สำรอง)**: ล้างข้อมูลทดสอบใน `stockdb` ให้สะอาด (เหลือเฉพาะตารางและ Triggers) แล้ว Dump สู่ไฟล์ SQL ชุดเดียวเพื่อ Restore เข้า Production

---

## 2. วิเคราะห์โครงสร้าง Schema & Database Views 🔍💡

1. **ความจริงเกี่ยวกับ `inventory.stock_balances`**:
   - ตรวจสอบพบว่า `stock_balances` และ `stock_location_balances` ใน PostgreSQL แท้จริงแล้วคือ **`VIEW`** (สร้างครอบ `inventory.part_balances_available`) ไม่ใช่ Base Table
   - ทำให้เข้าใจได้ทันทีว่าทำไมในเครื่องมือ pgAdmin 4 ออบเจกต์เหล่านี้จึงแสดงอยู่ภายใต้หมวดหมู่อยู่ในโฟลเดอร์ **Views** แทนที่จะเป็น Tables
2. **การตรวจสอบตารางสินค้าเริ่มต้น (`inventory.items`)**:
   - วิเคราะห์ไฟล์ `schema_dump_42with_data.sql` พบว่าข้อมูลส่วน `COPY inventory.items ... \.` มีจำนวน 0 แถว (ไม่มีรายการสินค้าเริ่มต้นมาจาก ERP)
   - สินค้าที่มีอยู่ในฐานข้อมูลปัจจุบันเกิดจากการเพิ่มทดสอบและการรัน Seed Data ของระบบ ช่วยให้มั่นใจได้ว่าระบบสามารถเริ่มต้นใช้งานกับสินค้าจริงขององค์กรได้อย่างสมบูรณ์

---

## 3. ระบบนโยบายการคืนพัสดุอัจฉริยะ (Smart Return Policy) 📦🔄

เพื่อแก้ปัญหาความยุ่งยากของพนักงานและช่าง ที่เดิมทีเมื่อเบิกของสิ้นเปลือง (เช่น เทปพันสายไฟ, น้ำมันหล่อลื่น, น็อต) จะต้องกลับมากดยืนยันคืนหรือระบุว่าใช้หมดในระบบอีกครั้ง:

### 3.1 การนำ Enum `inventory.return_policy` มาใช้งานจริง (Zero Migration)
- ในฐานข้อมูลเดิมมี Enum ประเภท `inventory.return_policy` อยู่แล้ว 3 ค่า:
  - `full` (ต้องคืนเต็มจำนวน / เครื่องมือยืมใช้งาน เช่น สว่าน, ประแจ)
  - `partial` (คืนบางส่วนได้ / วัสดุใช้งานที่อาจเหลือ เช่น สายไฟ, ท่อ)
  - `none` (ของสิ้นเปลือง ไม่ต้องคืน / ใช้แล้วหมดไป เช่น น็อต, สเปรย์)
- ระบบนำ Enum นี้มาเชื่อมโยงเข้ากับกระบวนการเบิก-คืน โดย**ไม่ต้องสร้างตารางหรือรัน Migration เพิ่มเติมแม้แต่คำสั่งเดียว**

### 3.2 เวิร์กโฟลว์การเบิกจ่ายอัจฉริยะ (Auto-Consume Consumables)
- **เมื่อกดเบิกสินค้า**:
  - ระบบตรวจสอบ `return_policy` ของสินค้าแต่ละรายการ
  - หากรายการใดเป็นของสิ้นเปลือง (`none`) ระบบจะกำหนดค่า `quantity_consumed = quantity` และปรับสถานะรายการเป็น `completed` ทันทีตั้งแต่วินาทีที่บันทึกเบิก
  - **หากใบเบิกมีเฉพาะของสิ้นเปลือง**: สถานะใบเบิกจะถูกปิดเป็น `completed` อัตโนมัติทันที และจะไม่ไปแสดงค้างในตาราง "รอส่งคืนพัสดุ" ให้รกหน้าจอ
  - **หากใบเบิกเป็นแบบผสม (Mixed Items)**: มีทั้งเครื่องมือยืมและของสิ้นเปลือง รายการของสิ้นเปลืองจะปิดสมบูรณ์ทันที ส่วนเครื่องมือจะยังคงแสดงในหน้า "คืนพัสดุ" ให้ช่างนำมาคืนตามปกติ

### 3.3 ปรับปรุงหน้าต่างการคืนพัสดุ (ReturnStockModal UI)
- ปรับปรุงข้อความปุ่มให้สื่อความหมายชัดเจนและลดความสับสน:
  - ปุ่มเดิม *"ใช้ในงาน"* ➔ ปรับเป็น **"ใช้หมดแล้ว"** (สีเขียว สำหรับกรณีนำของไปใช้จนหมด)
  - ปุ่มเดิม *"คืนของ"* ➔ ปรับเป็น **"คืนทั้งหมด"** (สีคราม สำหรับการนำของที่ยืมมาคืนครบจำนวน)
- เพิ่ม Badge แสดงนโยบายการคืนของสินค้าแต่ละชิ้น (🟢 ของสิ้นเปลือง / 🟡 วัสดุใช้งาน / 🔴 เครื่องมือยืม)
- แสดงสัญลักษณ์ `✓ ครบถ้วนแล้ว (ไม่มีค้างส่งคืน)` ชัดเจนหากรายการนั้นคืนหรือใช้หมดแล้ว

---

## 4. ปรับปรุงหน้าจอเพิ่มสินค้า (Item Type & Return Policy UI) 🏷️⚙️

1. **เพิ่มตัวเลือกใน Modal "เพิ่มสินค้าใหม่" ([ProductsPage.tsx](file:///c:/Users/USER/Desktop/stock-system/frontend/src/pages/ProductsPage.tsx))**:
   - เพิ่มฟิลด์ **ชนิดพัสดุ (Item Type)**: อะไหล่/พัสดุ (`part`), สินค้า (`product`), เครื่องมือ/อุปกรณ์ (`tool`), บริการ (`service`)
   - เพิ่มฟิลด์ **นโยบายการคืนพัสดุ (Return Policy)**:
     - 🟢 ของสิ้นเปลือง (ใช้แล้วหมดไป / ไม่ต้องคืน) (`none`)
     - 🟡 คืนบางส่วนได้ (วัสดุตัดใช้ / มีเศษเหลือ) (`partial`)
     - 🔴 ต้องส่งคืน (เครื่องมือ / อุปกรณ์ยืมใช้งาน) (`full`)
2. **ระบบ Smart Default เชื่อมโยงอัตโนมัติ**:
   - เมื่อผู้ใช้เลือกชนิดเป็น **เครื่องมือ/อุปกรณ์ (`tool`)** ➔ ระบบจะสลับนโยบายการคืนเป็น **"ต้องส่งคืน"** ให้ทันที
   - เมื่อผู้ใช้เลือกชนิดเป็น **อะไหล่/พัสดุ (`part`)** ➔ ระบบจะสลับเป็น **"ของสิ้นเปลือง"** ให้อัตโนมัติ
   - ผู้ใช้งานยังคงสามารถคลิกปรับเปลี่ยนเองได้อย่างอิสระตามลักษณะการใช้งานจริง
3. **แสดง Badge ในตารางรายการสินค้าหลัก**:
   - แสดงป้ายกำกับขนาดกะทัดรัดข้างชื่อสินค้าในตาราง ช่วยให้ผู้ดูแลคลังมองเห็นสถานะการคืนของพัสดุแต่ละรายการได้ทันที

---

## 5. ปรับปรุงสมุดบัญชีสต็อก & หน้าปรับปรุงสต็อก 📜🎨

1. **ปรับปรุงตัวกรองสมุดบัญชีคุมสต็อก ([MovementsPage.tsx](file:///c:/Users/USER/Desktop/stock-system/frontend/src/pages/MovementsPage.tsx))**:
   - ปรับตัวกรองประเภทการเคลื่อนไหว "เบิกจ่าย (Issue)" ให้ค้นหาครอบคลุมทั้งประวัติประเภท `issue` และ `requisition` จากใบเบิก ทำให้แสดงผลประวัติการเบิกจ่ายได้ครบถ้วน
2. **จัดระเบียบหน้าใบปรับปรุงสต็อก ([AdjustmentsPage.tsx](file:///c:/Users/USER/Desktop/stock-system/frontend/src/pages/AdjustmentsPage.tsx))**:
   - ย้ายช่องค้นหาเลขที่เอกสารขึ้นไปรวมกับส่วนหัวของตาราง (Header Search Toolbar)
   - ลบการ์ดค้นหาด้านล่างที่ซ้ำซ้อนออก ทำให้หน้าจอสะอาด กระชับ และใช้งานสะดวกยิ่งขึ้น

---

## 6. การทดสอบอัตโนมัติและคุณภาพของระบบ (Verification) 🧪✅

1. **Automated Integration Tests ([requisition-return-sale.integration.test.ts](file:///c:/Users/USER/Desktop/stock-system/backend/tests/requisition-return-sale.integration.test.ts))**:
   - เพิ่ม Integration Test Case ที่ 7: *"Requisition with consumable items (return_policy = 'none') should auto-complete and not appear in pending list"*
   - ทดสอบสร้างสินค้าประเภทสิ้นเปลือง ทำการเบิกจ่าย และตรวจสอบว่า:
     - ยอดสต็อกในคลังถูกตัดออกจริงตาม Ledger
     - ตาราง `requisition_items` บันทึก `quantity_consumed` เต็มจำนวน และมีสถานะ `completed`
     - ใบเบิกไม่ปรากฏใน `getPendingRequisitions()`
2. **ผลการทดสอบทั้งหมด**:
   - **Backend Test Suite**: รันผ่านครบทั้ง **84/84 Tests (100% Pass, 0 Failures)**
   - **Frontend Build**: รันคำสั่ง `npm run build` (`tsc -b && vite build`) สำเร็จสมบูรณ์ ไร้ข้อผิดพลาดด้าน Type หรือ Syntax

---

## 7. สรุปรายการ Git Commits ประจำวันนี้ 📝

| Commit Hash | คำอธิบายการเปลี่ยนแปลง (Commit Message) |
| :--- | :--- |
| `fd33a5a` | `feat(products): add return_policy selection to Add Product modal with smart defaults and table badges` |
| `f8cb5a3` | `feat(stock): support return_policy in requisitions, auto-consume consumable items, and improve return UI` |
| `6633326` | `docs(schema): add section 5 production runbook and migration script examples` |
| `0e91ab9` | `docs(schema): update database migrations summary with mentor Q&A, data flow diagram, and architectural rationale` |
| `5919446` | `docs(schema): add database migrations summary documenting all migrations from 0000 to 0009 and schema evolution` |
| `c2f2556` | `fix(stock-movements): map issue filter to both issue and requisition movement types` |
| `2e2e5ae` | `refactor(adjustments): consolidate search bar into table header and remove redundant bottom lookup card` |

---

## 8. สถานะระบบปัจจุบัน (System Status) 📌

- **Database (`stockdb` @ PostgreSQL 18)**: ทำงานปกติ สมบูรณ์ทั้ง Schema 42, Triggers และ Return Policy Enums
- **Backend API Server**: Fastify + Drizzle ORM รันบน Port 3000 พร้อมใช้งาน
- **Frontend App**: React + Vite + Tailwind CSS รันบน Port 5173 พร้อมใช้งาน
- **Automated Tests**: ผ่านครบ **84/84 Tests (100% Pass)**
- **Git Repository**: บันทึกการเปลี่ยนแปลงเรียบร้อยในเครื่อง ไม่มีการ Push ขึ้น Remote
