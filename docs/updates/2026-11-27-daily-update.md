# รายงานสรุปการอัปเดตและพัฒนาประจำวัน
**วันที่:** 27 พฤศจิกายน 2026  
**โปรเจกต์:** ระบบจัดการสต็อกและคลังสินค้า Cirrus Marine (CIRRUS MARINE Stock System)  
**ผู้พัฒนา:** Antigravity AI Assistant & Engineering Team  

---

## 📋 ภาพรวมสรุปผลงานในวันนี้

ในวันนี้ทีมพัฒนาได้มุ่งเน้นการปรับปรุง **ระบบรับเข้าพัสดุ (Goods Receipt Workflow)**, **การจัดเก็บข้อมูลเลขที่ใบสั่งซื้อ (PO) และล็อต (Lot) ลงในตารางมาตรฐานของฐานข้อมูลอย่างถูกต้องสมบูรณ์**, การปรับปรุงประสบการณ์ผู้ใช้งานในการบันทึกรับเข้าพัสดุจำนวนมาก (Batch Receipt), และการปรับระบบตามข้อเสนอแนะหน้างานจริง (ถอดฟิลด์บาร์โค้ดออก):

```mermaid
flowchart TD
    Root["อัปเดตประจำวัน 27 พ.ย. 2026<br/>(ระบบรับเข้าพัสดุ & โครงสร้าง PO/Lot)"]
    Root --> M1["1. สถาปัตยกรรมรับเข้าพัสดุแบบผสม (Stock Receipt Hybrid Flow)"]
    Root --> M2["2. บันทึกเลข PO และ Lot ลงตารางจริง (inventory.lots & lot_lines)"]
    Root --> M3["3. แก้ไขและป้องกัน Trigger เบิ้ลสต็อก (Double-Posting Guard)"]
    Root --> M4["4. ปรับหน้าต่างรับพัสดุ (Receive Stock Modal UX)"]
    Root --> M5["5. ถอดระบบบาร์โค้ด (Barcode Removal) ตามข้อกำหนดจริง"]
    Root --> M6["6. ระบบส่งออกแดชบอร์ดเป็น PDF (Dashboard PDF Export)"]
    Root --> M7["7. การทดสอบอัตโนมัติและคุณภาพของระบบ (Verification)"]

    M1 --> M1A["วิเคราะห์และจัดทำเอกสาร stock-receipt-hybrid-flow.md"]
    M1 --> M1B["รองรับการรับพัสดุหลายรายการพร้อมกันใน PO เดียว (Batch Receipt)"]

    M2 --> M2A["inventory.lots: บันทึก PO No., Lot No., ผู้จำหน่าย, ผู้รับเข้า, วันที่"]
    M2 --> M2B["inventory.lot_lines: บันทึกรายการสินค้า, จำนวน, ราคาทุน, ราคาขาย snapshot"]
    M2 --> M2C["inventory.stock_ledger: ผูก lot_id ตรงกับล็อตจริงแทน DEFAULT lot"]

    M3 --> M3A["วิเคราะห์ trg_lot_lines_post_ledger ที่เดิมทำให้เกิดสต็อกเบิ้ล 2 เท่า"]
    M3 --> M3B["เพิ่ม Session Guard: skip_lot_lines_trigger ใน Migration 0010"]

    M4 --> M4A["ระบบสุ่มตัวอย่าง PO และ Lot อัตโนมัติสำหรับการทดสอบหน้างาน"]
    M4 --> M4B["แก้ไขอาการหน้าจอขาว (White screen) เมื่อกดเพิ่มแถวรายการพัสดุ"]

    M5 --> M5A["นำช่อง Barcode ออกจาก Modal เพิ่มสินค้าใหม่"]
    M5 --> M5B["นำ Badge Barcode ออกจากตารางแสดงรายการสินค้า"]

    M6 --> M6A["ปุ่ม 'ส่งออก PDF' บนหน้าจอหลัก จัดหน้าแบบ A4 แนวนอน (Landscape)"]
    M6 --> M6B["มี Header โลโก้บริษัท วันที่ออกรายงาน ผู้ออกรายงาน และ Footer กำกับ"]

    M7 --> M7A["ทดสอบ Integration Test ผ่านครบ 86/86 ชุด (100% Pass)"]
    M7 --> M7B["ทดสอบบันทึกข้อมูลจริง ตรวจสอบความถูกต้องครบทั้ง 3 ตารางใน DB"]
```

---

## 1. สถาปัตยกรรมรับเข้าพัสดุแบบผสม (Stock Receipt Hybrid Flow Architecture) 📦🏗️

### 1.1 ที่มาและโจทย์ที่ต้องแก้ไข
ในการทำงานจริง พนักงานสโตร์ต้องรับพัสดุที่มาพร้อมกับใบสั่งซื้อ (PO) ซึ่งมักมีรายการสินค้าจำนวนมากในบิลเดียว หากต้องบันทึกรับเข้าทีละรายการจะเสียเวลาและมีโอกาสป้อนเลข PO หรือเลข Lot ผิดพลาดได้ง่าย

### 1.2 แนวทางการออกแบบ (เอกสาร `docs/stock-receipt-hybrid-flow.md`)
ทีมพัฒนาได้วิเคราะห์โครงสร้างฐานข้อมูลเดิม และออกแบบระบบการรับสินค้าแบบ Hybrid Flow ที่ผสมผสานข้อดีของ:
1. **การบันทึกเอกสารรับเข้าแบบกลุ่ม (Batch Receipt Header)**: บันทึกเลข PO เดียวกัน ผู้จำหน่ายเดียวกัน และวันที่ตรวจรับพร้อมกัน
2. **รายการพัสดุในบิล (Line Items)**: แต่ละรายการสามารถระบุจำนวน, ราคาทุน, ราคาขาย, และแยกเลข Lot ย่อยได้อิสระ
3. **การลงบัญชีคุมสต็อกอัตโนมัติ (Automated Ledger Movement)**: ตัดยอดเข้า `inventory.stock_ledger` และอัปเดตยอดคงเหลือในคลัง (`inventory.stock_balances`) ทันทีใน Transaction เดียวแบบ ACID

---

## 2. การจัดเก็บเลข PO และ Lot ลงตารางฐานข้อมูลที่ถูกต้อง (`inventory.lots` & `inventory.lot_lines`) 🗄️🎯

เดิมทีระบบบันทึกเลข PO และ Lot ไว้ในช่อง `notes` ของตาราง `stock_ledger` เท่านั้น ผู้ใช้ได้สอบถามและมอบหมายให้จัดเก็บลงในตารางมาตรฐานของฐานข้อมูล เพื่อให้สามารถเปิดดูผ่าน pgAdmin 4 หรือนำไปออกรายงานได้อย่างถูกต้อง

### 2.1 โครงสร้างตารางตามสถาปัตยกรรม Header – Detail:
- **`inventory.lots` (Header):**
  - `id`: รหัสอ้างอิงล็อต (UUID)
  - `lot_no`: เลขที่ล็อต (Unique)
  - `po_number`: เลขที่ใบสั่งซื้อ (Purchase Order Number)
  - `supplier_id`: รหัสผู้จำหน่าย (เชื่อมโยงกับ `procurement.suppliers`)
  - `received_by`: รหัสพนักงานผู้ตรวจรับ (เชื่อมโยงกับ `core.users`)
  - `received_at`: วันที่และเวลาที่ตรวจรับเข้า
  - `note`: หมายเหตุเพิ่มเติมของล็อต
- **`inventory.lot_lines` (Line Items):**
  - `id`: รหัสรายการแถวในล็อต (UUID)
  - `lot_id`: เชื่อมโยงกับหัวล็อต (`inventory.lots.id`)
  - `part_id`: รหัสสินค้า (`inventory.items.id`)
  - `quantity`: จำนวนที่รับเข้ามาในล็อตนี้ (`numeric(12,3)`)
  - `cost_per_unit`: ราคาทุนต่อหน่วย ณ ตอนรับเข้า (`numeric(14,2)`)
  - `selling_price_snapshot`: ราคาขายที่บันทึกไว้ ณ เวลานั้น (`numeric(14,2)`)

---

## 3. การแก้ไขปัญหา Trigger เบิ้ลสต็อก (Double-Posting Safeguard) 🛡️⚡

### 3.1 ปัญหาทางเทคนิคที่พบ
ตาราง `inventory.lot_lines` ในฐานข้อมูลดั้งเดิมมี Trigger ชื่อ `trg_lot_lines_post_ledger` ซึ่งคอยเรียกฟังก์ชัน `inventory.lot_lines_post_ledger()`:
- Trigger นี้จะสั่ง `INSERT INTO inventory.stock_ledger` อัตโนมัติทุกครั้งที่มีรายการใหม่ใน `lot_lines`
- ปัญหาคือ Trigger เดิมไม่ได้ระบุ `warehouse_id` และไม่มีช่อง `notes` ที่ครบถ้วน
- หากระบบใหม่บันทึกข้อมูลเข้าทั้ง `lot_lines` และเรียกฟังก์ชัน `stock_app.record_stock_movement` จะส่งผลให้ **สต็อกถูกเบิ้ลเป็น 2 เท่าทันที**

### 3.2 การแก้ไขใน Migration `0010_link-lots-and-po-in-receipt.sql`:
1. **เพิ่ม Session Guard ใน Trigger**:
   ```sql
   CREATE OR REPLACE FUNCTION inventory.lot_lines_post_ledger()
   RETURNS trigger LANGUAGE plpgsql AS $$
   BEGIN
     -- หาก Transaction มาจากการบันทึกผ่านแอปพลิเคชัน ให้ข้าม Trigger นี้เพื่อป้องกันสต็อกเบิ้ล
     IF current_setting('stock_app.skip_lot_lines_trigger', true) = 'on' THEN
       RETURN NEW;
     END IF;
     ...
   ```
2. **ปรับปรุงฟังก์ชัน `stock_app.record_stock_movement`**:
   - เพิ่ม Overload แบบ 11 พารามิเตอร์ เพื่อรับ `p_lot_id uuid` เข้าไปบันทึกลงคอลัมน์ `lot_id` ใน `inventory.stock_ledger` โดยตรง ไม่ต้องพึ่งพา `DEFAULT` lot อีกต่อไป
3. **กำหนดการทำงานใน Backend Transaction**:
   - ภายใน `PostgresStockRepository.recordStockReceiptBatch` มีการประกาศ `SET LOCAL stock_app.skip_lot_lines_trigger = 'on'` ใน Transaction ก่อนบันทึก `lot_lines`
   - ทำให้ข้อมูลถูกจัดเก็บลง `inventory.lots` และ `inventory.lot_lines` อย่างสมบูรณ์ โดยที่ `inventory.stock_ledger` ได้รับรายการเคลื่อนไหวเพียง 1 รายการที่ถูกต้องแม่นยำ

---

## 4. ปรับปรุงหน้าต่างรับเข้าพัสดุ (Receive Stock Modal UX) 💻✨

ปรับปรุงหน้าต่างรับเข้าพัสดุ ([ReceiveStockModal.tsx](file:///c:/Users/USER/Desktop/stock-system/frontend/src/components/ReceiveStockModal.tsx)):
1. **ช่องกรอกเลข PO และผู้จำหน่าย (Header Level)**:
   - มีช่องกรอกเลข PO และเลือกผู้จำหน่ายที่ส่วนหัวของแบบฟอร์ม
   - เพิ่มปุ่มกด **"สุ่มเลข PO อัตโนมัติ"** สำหรับกรณีทดสอบการรับเข้าอย่างรวดเร็ว
2. **การจัดการรายการพัสดุ (Line Items)**:
   - เพิ่มปุ่มกด **"สุ่มเลข Lot อัตโนมัติ"** ประจำแต่ละแถว และปุ่ม **"สุ่มเลข Lot ทุกแถว"** พร้อมกัน
   - เพิ่มระบบ Quick Fill Data ดึงข้อมูลสินค้าตัวอย่างจากฐานข้อมูลมาลงแบบฟอร์มให้อัตโนมัติ
3. **แก้ไขข้อผิดพลาดหน้าจอขาว (Crash / White Screen Fix)**:
   - แก้ไขปัญหาหน้าจอขาวเมื่อกดเพิ่มแถวรายการพัสดุ โดยเพิ่มการตั้งค่าเริ่มต้น (Default Fallback) ให้ครบทุกฟิลด์
   - ติดตั้ง [ErrorBoundary.tsx](file:///c:/Users/USER/Desktop/stock-system/frontend/src/components/ErrorBoundary.tsx) ครอบคลุม Modal ทั้งหมด เพื่อแสดงข้อความแจ้งเตือนอย่างเป็นมิตรหากเกิดข้อผิดพลาดในการเรนเดอร์

---

## 5. ถอดระบบบาร์โค้ด (Barcode Removal) ตามข้อกำหนดจริง 🏷️🚫

ตามที่ผู้ใช้ได้รับคำแนะนำจากพี่เลี้ยงว่า **"ไม่ต้องมี barcode"** ทางทีมพัฒนาได้ดำเนินการถอดส่วนที่เกี่ยวข้องออกดังนี้:
1. **หน้าต่างเพิ่มสินค้าใหม่ ([AddProductModal.tsx](file:///c:/Users/USER/Desktop/stock-system/frontend/src/components/AddProductModal.tsx))**:
   - ลบช่องกรอก "บาร์โค้ด (Barcode)" ออกจากหน้าต่างแบบฟอร์ม
   - กำหนดให้ระบบส่งค่า `barcode: null` เข้าไปยัง Backend โดยอัตโนมัติ เพื่อไม่ให้กระทบต่อโครงสร้างฐานข้อมูลเดิม
2. **ตารางแสดงรายการสินค้า ([ProductsPage.tsx](file:///c:/Users/USER/Desktop/stock-system/frontend/src/pages/ProductsPage.tsx))**:
   - ลบ Badge แสดงข้อมูล `Barcode: ...` ออกจากรายการสินค้าในตาราง ทำให้แถวรายการพัสดุดูกระชับ สะอาดตา และเน้นเฉพาะข้อมูลสำคัญ เช่น รหัสพัสดุ (Part No.), หมวดหมู่, และยอดคงเหลือ

---

## 6. ระบบส่งออกแดชบอร์ดเป็น PDF (Executive Dashboard PDF Export) 📊📄

หน้าแดชบอร์ดมีปุ่ม **"ส่งออก PDF (Export PDF)"** (ไอคอนเอกสารสีแดง) อยู่ที่มุมขวาบนของหน้าจอหลัก ([DashboardPage.tsx](file:///c:/Users/USER/Desktop/stock-system/frontend/src/pages/DashboardPage.tsx)) เพื่อให้ผู้บริหารและหัวหน้างานพิมพ์หรือบันทึกรายงานสรุปสถานการณ์สต็อกได้อย่างรวดเร็ว:

1. **การจัดเลย์เอาต์เฉพาะสำหรับการพิมพ์ (Print Stylesheet - A4 Landscape)**:
   - กำหนดขนาดกระดาษมาตรฐาน A4 แนวนอน (`@page { size: A4 landscape; margin: 10mm 12mm; }`) ใน `frontend/src/index.css`
   - ปรับสีและคอนทราสต์ให้คมชัดสมบูรณ์ (`-webkit-print-color-adjust: exact`)
2. **ส่วนหัวเอกสารรายงานทางการ (Executive Report Header)**:
   - แสดงเฉพาะตอนพิมพ์ (`hidden print:flex`): มีโลโก้สมอเรือ CIRRUS MARINE, แบนเนอร์ Fleet Management, ชื่อรายงาน *"รายงานสรุปภาพรวมสต็อกสินค้า (Stock Overview Report)"*
   - วันที่และเวลาที่สร้างรายงาน (Timestamp), ชื่อและอีเมลของผู้จัดทำรายงาน, และช่วงเวลาของกราฟสถิติที่เลือกอยู่
3. **การเก็บกวาดองค์ประกอบที่ไม่จำเป็นออกในการพิมพ์**:
   - ซ่อนแถบเมนูนำทางด้านข้าง (Sidebar) และแถบด้านบน (Navbar) ด้วยคลาส `print:hidden`
   - ซ่อนปุ่ม Action ควบคุมหน้าเว็บ (เช่น ปุ่มรับเข้า, ปุ่มเบิกจ่าย, ช่องค้นหา SKU/Barcode)
4. **ความสมบูรณ์ของเนื้อหาในเล่มรายงาน**:
   - **การ์ดสรุป KPI 4 ใบ**: จำนวน SKU ทั้งหมด, สินค้าสต็อกต่ำ, สินค้าหมดสต็อก, และมูลค่าประเมินสต็อก
   - **กราฟสรุปความเคลื่อนไหวสต็อก**: แสดงยอดรับเข้า vs เบิกจ่าย (ตามรอบที่เลือก: รายวัน / 6 เดือน / 12 เดือน)
   - **ตารางประวัติความเคลื่อนไหวล่าสุด (Recent Movements)**: ปรับขนาดตัวอักษรและระยะตารางให้พอดีหน้ากระดาษ พร้อมคลาส `print-avoid-break` เพื่อป้องกันไม่ให้แถวตารางถูกตัดขาดระหว่างหน้า
   - **ส่วนท้ายเอกสาร (Executive Footer)**: แสดงข้อความกำกับความถูกต้องของข้อมูลระบบสต็อก
5. **การตั้งชื่อไฟล์อัตโนมัติ**:
   - เมื่อกดปุ่ม "ส่งออก PDF" ระบบจะกำหนดชื่อไฟล์ดาวน์โหลดให้อัตโนมัติในรูปแบบ `Cirrus_Marine_Dashboard_{period}_{YYYYMMDD}.pdf` ทันที

---

## 7. การทดสอบอัตโนมัติและคุณภาพของระบบ (Verification & Quality) 🧪✅

1. **การทดสอบ Integration Test ฝั่ง Backend**:
   - รันชุดทดสอบด้วยคำสั่ง `npm test` ในโฟลเดอร์ `backend`
   - ผลการทดสอบ: **ผ่านครบทั้ง 86/86 Tests (100% Pass)**
   - ครอบคลุมทั้งระบบสิทธิ์ (RBAC), การเบิกจ่าย, การตัดยอดของสิ้นเปลือง, การรับเข้า, และการแจ้งเตือนสต็อกต่ำ
2. **การทดสอบบันทึกข้อมูลจริงในฐานข้อมูล PostgreSQL**:
   - รันการทดสอบบันทึกรับเข้าพัสดุจริง พบผลลัพธ์ดังนี้:
     - ตาราง `inventory.lots`: มีข้อมูล Lot และ PO บันทึกถูกต้อง
     - ตาราง `inventory.lot_lines`: มีรายการสินค้า จำนวน ราคาทุน และ snapshot ราคาขายบันทึกเรียบร้อย
     - ตาราง `inventory.stock_ledger`: มีรายการรับเข้าตรง 1 รายการ ผูกกับ Lot ID ถูกต้อง โดยไม่มีการเบิ้ลซ้ำ
3. **การทดสอบ Frontend**:
   - รันคำสั่ง `npm run build` ในโฟลเดอร์ `frontend`: คอมไพล์ผ่านสมบูรณ์ 0 TypeScript error

---

## 📌 สรุปสถานะงานและขั้นตอนถัดไป

| รายการ | สถานะ | หมายเหตุ |
|---|:---:|---|
| ระบบรับเข้าพัสดุ (Goods Receipt Modal) | ✅ เรียบร้อย | รองรับ Batch Items, ราคาทุน, ผู้จำหน่าย, PO |
| จัดเก็บ PO และ Lot ลง `inventory.lots` | ✅ เรียบร้อย | บันทึก Header ถูกต้องตามมาตรฐาน Schema |
| จัดเก็บรายการแถวลง `inventory.lot_lines` | ✅ เรียบร้อย | บันทึก Line Items พร้อม snapshot ราคาทุน |
| ป้องกันสต็อกเบิ้ลจาก Trigger เดิม | ✅ เรียบร้อย | ติดตั้ง Session Guard ใน Migration 0010 |
| ถอดระบบบาร์โค้ดตามข้อกำหนด | ✅ เรียบร้อย | ลบออกจากหน้าเพิ่มสินค้าและตารางแสดงผล |
| ระบบส่งออกแดชบอร์ดเป็น PDF | ✅ เรียบร้อย | รองรับขนาด A4 Landscape พร้อม Executive Header/Footer |
| Backend Integration Tests (86 tests) | ✅ 100% Pass | รันผ่านครบทุกชุดทดสอบ |

**ขั้นตอนถัดไปที่แนะนำ:**
1. ทดลองใช้งานหน้าเว็บในการบันทึกรับเข้าพัสดุจริง และตรวจสอบผลลัพธ์ผ่านหน้าต่าง pgAdmin
2. สรุปความต้องการในส่วนของเอกสารใบรับของ หรือการออกรายงานสรุปยอดการรับเข้าตามเลขที่ PO (ถ้าต้องการ)
