# รายงานสรุปการอัปเดตและพัฒนาประจำวัน
**วันที่:** 21 ธันวาคม 2026  
**โปรเจกต์:** ระบบจัดการสต็อกและคลังสินค้า Cirrus Marine (CIRRUS MARINE Stock System)  
**ผู้พัฒนา:** Antigravity AI Assistant & Engineering Team  

---

## 📋 ภาพรวมสรุปผลงานในวันนี้

วันนี้ดำเนินงานครบ **4 เรื่องหลัก** บนเครื่อง Local (พร้อมทดสอบกับ Backend เวอร์ชันใหม่ของทีมที่ `192.168.1.13:3000` และ **ยังไม่ push ขึ้น Production** รอตามลำดับ `migration → backend → frontend`): (1) **ตรวจสอบและประสานงาน Contract API ของระบบใบแจ้งหนี้** ทั้งรอบแรก (`/inventory/invoices`) และรอบสรุปที่ฝั่ง Backend ยุบรวมมาไว้บน **`/inventory/sales`** ตัวเดียว, (2) **ปรับโครงสร้าง API Layer, ฟอร์มขาย (`SaleStockModal`), และหน้าศูนย์อนุมัติ (`RequestsPage`)** ให้รองรับสเปกใหม่ของ `/inventory/sales` ครบทั้งข้อ 1–6 (สร้าง, ปฏิเสธพร้อมเหตุผล `remark`, แก้ไขส่งใหม่ `resubmit`, ยืนยันนำส่ง `deliver`, และใช้เลข `IJ...` จาก Backend), (3) **สร้างระบบออกใบแจ้งหนี้ A4 PDF (`TAX INVOICE / DELIVERY ORDER`)** ให้ตรงตามแบบฟอร์มกระดาษจริงของบริษัท Cirrus ครบทั้ง 3 บริษัทพร้อมข้อมูลธนาคารจากฐานข้อมูล, และ (4) **ตรวจสอบโครงสร้าง Supplier Master Data** ยืนยันคอลัมน์ชื่ออังกฤษใน `procurement.suppliers` โดยทุกส่วนผ่าน `tsc --noEmit` และ `vite build` แบบ **0 errors**

```mermaid
flowchart TD
    Root["อัปเดตประจำวัน 21 ธ.ค. 2026<br/>(Unified /inventory/sales Invoice Workflow & Official A4 PDF)"]
    Root --> M1["1. ปรับ API Layer & Types ตรงสเปกใหม่<br/>(types.ts, api.ts)"]
    Root --> M2["2. อัปเกรดฟอร์มขาย + โหมดแก้ไขส่งใหม่<br/>(SaleStockModal.tsx)"]
    Root --> M3["3. อัปเกรดศูนย์อนุมัติคำขอขาย<br/>(RequestsPage.tsx)"]
    Root --> M4["4. สร้าง A4 PDF ตามแบบฟอร์มจริงของบริษัท<br/>(invoicePdf.ts)"]

    M1 --> M1A["ส่งฟิลด์แยก + resubmit + deliver + reject remark + /companies info"]
    M2 --> M2A["เชื่อม creditDays ↔ ปฏิทิน dueAt + ล็อกบริษัทตอน resubmit + แสดงชื่อผู้ออกใบ"]
    M3 --> M3A["เลข IJ จาก Backend + Dialog กรอกเหตุผลปฏิเสธ + ปุ่มแก้ไขส่งใหม่ + ปุ่มยืนยันนำส่ง"]
    M4 --> M4A["TAX INVOICE / DELIVERY ORDER สีฟ้าอมเขียว #85B4BC + บัญชีธนาคารครบ 3 บริษัท"]
```

---

## 1. ปรับ API Layer & Types ให้ตรงกับ `/inventory/sales` เวอร์ชันใหม่ 🔌

- **ไฟล์ที่อัปเดต:** `frontend/src/types.ts`, `frontend/src/lib/api.ts`
- **รายละเอียด:**
  - ตรวจสอบและปรับรับสเปกล่าสุดจากฝั่ง Backend ที่ยุบรวมระบบใบแจ้งหนี้ทั้งหมดมาไว้ที่ **`/api/v1/ems/inventory/sales`** ตัวเดียว (ไม่แยกแท็บซ้ำซ้อน)
  - ปรับ `recordSale()` ให้ส่งฟิลด์แยกตาม DTO เป๊ะ (`companyId`, `customerName`, `vesselName`, `customerPhone`, `customerTaxId`, `customerAddress`, `paymentMethod`, `note`, `creditDays`, `dueAt`, `discountPercent`, `lines[{ partId, quantity, soldPrice, discountPercent }]`) — ไม่ยัดข้อมูลลง `note` และไม่ส่งฟิลด์นอกรายการ
  - เพิ่ม Endpoint ใหม่:
    - `resubmitSale(id, payload)` → `POST /inventory/sales/:id/resubmit` (แก้ไขใบที่ถูกปฏิเสธและส่งขออนุมัติใหม่)
    - `deliverSale(id)` → `POST /inventory/sales/:id/deliver` (ยืนยันนำส่งสินค้าและบันทึก `deliveredAt`)
    - อัปเกรด `rejectInventoryRequest(kind, id, remark)` ให้ส่ง `{ remark }` เมื่อปฏิเสธใบขาย
  - ปรับ Parser ให้รองรับ Response ทั้ง 2 รูปทรง (`{ sale, lines }` ตอนสร้าง และอ็อบเจ็กต์เดียวตอน `resubmit` / `GET /:id`), ใช้ `invoiceNo` (`IJ...`) เป็น `docNo` หลัก (ใบเก่าที่ไม่มี fallback เป็น `SAL-...`), และดึงข้อมูลบริษัท (`taxId`, `address`, `tel`, `email`, `logoUrl`) จาก `/companies?activeOnly=true`

---

## 2. อัปเกรดฟอร์มขายและโหมดแก้ไขส่งใหม่ (`SaleStockModal.tsx`) 🧾

- **ไฟล์ที่อัปเดต:** `frontend/src/components/SaleStockModal.tsx`
- **รายละเอียด:**
  - **เลขที่ใบแจ้งหนี้จาก Backend:** ยกเลิกการสร้างเลข `IJ...` ฝั่งเบราว์เซอร์ แสดงป้าย `ออกอัตโนมัติ (IJ...)` ตอนสร้าง และแสดงเลขจริงจาก Backend หลังบันทึก
  - **เชื่อมเงื่อนไขการชำระเงิน:** ช่อง **จำนวนวันเครดิต (`creditDays`)** เชื่อมกับ **ปฏิทินวันครบกำหนด (`dueDate`, ห้ามเลือกย้อนหลัง)** และ **เวลา (`dueTime`, ไม่บังคับ)** ให้อัตโนมัติ (ถ้าเลือกชำระทันทีจะไม่ส่งทั้ง `creditDays` และ `dueAt`)
  - **โหมดแก้ไขและส่งใหม่ (`resubmit`):** เปิดใบที่ถูก `rejected` เข้ามาแก้ไขในฟอร์มเดิม โดยเติมข้อมูลเดิมทั้งหมด, ล็อกช่องบริษัท, แสดงแถบ **เหตุผลที่ถูกปฏิเสธครั้งล่าสุด (`rejections[0].remark`)**, และส่งผ่าน `/resubmit`
  - แสดง **ชื่อผู้ออกใบ** จากผู้ใช้ที่ล็อกอิน และดึงรายชื่อบริษัททั้งหมดจาก `/companies?activeOnly=true`

---

## 3. อัปเกรดแท็บคำขอขาย / ใบแจ้งหนี้ ในศูนย์อนุมัติฯ (`RequestsPage.tsx`) 📋

- **ไฟล์ที่อัปเดต:** `frontend/src/pages/RequestsPage.tsx`
- **รายละเอียด:**
  - แสดงเลข **`invoiceNo` (`IJ...`)** พร้อมรหัสบริษัท (`M`/`A`/`S`), ยอดสุทธิ (`totals.grandTotal`), เครดิตวันจ่าย, และป้ายสถานะ **`นำส่งแล้ว`**
  - **ปฏิเสธพร้อมเหตุผล:** เด้ง Dialog บังคับกรอกเหตุผล (`remark`) เมื่อปฏิเสธใบขาย และแสดงประวัติ **`rejections[]`** ในหน้าต่างดูรายละเอียด
  - **ปุ่ม `แก้ไขส่งใหม่`:** แสดงบนใบที่ `rejected` (เช็คสิทธิ์ `requisitions.create`)
  - **ปุ่ม `ยืนยันนำส่ง`:** แสดงบนใบที่ `approved` ที่ยังไม่นำส่ง (เช็คสิทธิ์ `requisitions.approve`) พร้อมแสดงเวลา `deliveredAt`
  - **สรุปยอดจาก Backend `totals`:** แสดง `ยอดรวมสินค้า`, `หักส่วนลด`, `ค่าธรรมเนียมบัตรเครดิต (+3%)`, และ `ยอดรวมสุทธิทั้งสิ้น` ครบในหน้ารายละเอียด + ปุ่ม **`PDF`** บนทุกแถวและในหน้ารายละเอียด

---

## 4. สร้างหน้าพิมพ์ A4 PDF ตามแบบฟอร์มจริงของบริษัท (`invoicePdf.ts`) 🖨️

- **ไฟล์ที่สร้างใหม่:** `frontend/src/lib/invoicePdf.ts`
- **รายละเอียด (จำลองจากแบบฟอร์มกระดาษ `TAX INVOICE / DELIVERY ORDER` ของบริษัท Cirrus):**
  - ใช้โทนสีแบรนด์ **`#85B4BC`** (ฟ้าอมเขียวตามโลโก้ `cirrus`) สำหรับหัวตาราง, กล่องเลขที่ `IJ...`, แถบจำนวนเงินตัวอักษรภาษาอังกฤษ (`... BAHT`), และแถบ `Grand Total` พร้อมป้าย **`ORIGINAL`** สีแดงและกรอบมุมโค้งตามต้นฉบับ
  - ดึงข้อมูลบริษัทและ **Bank Details** ครบทั้ง 3 บริษัท (ตรวจสอบและอ้างอิงจาก `core.companies` และ `core.company_bank_accounts` ใน Schema 65):
    - **`M` (Cirrus Marine Co., Ltd.):** Bangkok Bank Phuket Branch `264-4-50132-8` (`BKKBTHBK`), Tax ID `0835550008982`
    - **`A` (Cirrus Air Conditioning & Refrigeration Co., Ltd.):** Bangkok Bank Phuket Branch `264-4-50133-6` (`BKKBTHBK`)
    - **`S` (Cirrus Marine Services Co., Ltd.):** Siam Commercial Bank Phuket Boat Lagoon `886-217160-5` (`SICOTHBK`), Tax ID `0835560018123`
  - แปลงตัวเลขยอดสุทธิเป็น **ตัวอักษรภาษาอังกฤษอัตโนมัติ** (เช่น `(thirty thousand two hundred ninety-five BAHT and fifty SATANG).`)
  - ตาราง 5 คอลัมน์เต็มหน้ากระดาษ + สรุปยอด (`Sub Total`, `Special Discount`, `Credit Card Fee 3%`, `Deposit`, `Total`, `Vat 7%`, `Grand Total`) + **ช่องลงลายมือชื่อ 4 ช่องมุมโค้ง** (`Prepared by`, `Approved by`, `Delivered by`, `Received by`)
  - ไม่ติดตั้ง npm dependency เพิ่ม (ใช้หน้าต่าง Print-to-PDF ของเบราว์เซอร์ ฟอนต์ไทยคมชัด 100%)

---

## ✅ ผลการตรวจสอบและสถานะการ Deploy

| รายการตรวจสอบ | ผลลัพธ์ |
|---|---|
| `npx tsc --noEmit` (TypeScript Strict) | ✅ ผ่าน 0 errors |
| `npm run build` (Vite Production Build) | ✅ ผ่านสมบูรณ์ (`built in 34.96s`) |
| Production (`origin/main`, `cirrus/main`, Vercel) | ⏳ ยังอยู่ที่ `1db07b1` (รอ Backend deploy migration + `/inventory/sales` ใหม่ขึ้น API กลางก่อน เพื่อไม่ให้เกิด 400) |
| Local Dev (`frontend/.env.local`) | 🔧 ชี้ `http://192.168.1.13:3000/api/v1/ems` สำหรับทดสอบร่วมกับ Backend ใหม่ |

**งานที่วางแผนต่อในวันถัดไป:**
1. ทดสอบ End-to-End ครบทุกเคสบนเครื่อง Backend Local (`สร้าง → ปฏิเสธพร้อมเหตุผล → แก้ไขส่งใหม่ → อนุมัติ → ยืนยันนำส่ง → พิมพ์ A4 PDF`) และปรับระยะ/รายละเอียด PDF หากต้องการเพิ่มเติม
2. เมื่อฝั่ง Backend รัน migration และ deploy `/inventory/sales` เวอร์ชันใหม่ขึ้น `api.cirrusgroupworkspace.com` เรียบร้อย → สลับ `.env.local` กลับ API กลาง, Commit และ Push ขึ้นทั้ง `origin/main` และ `cirrus/main` (Auto-Deploy Vercel)
3. ต่อยอดป้ายแยก **`ใบงานช่าง (WO)`** vs **`เบิกตรงคลัง`** ใน `RequestsPage.tsx`, ทำ Code-Splitting (`React.lazy`), และติดตาม `SMTP_PASSWORD` + ชื่อ Supplier ภาษาอังกฤษ (`name_en`) หากต้องการเพิ่มฝั่ง Backend
