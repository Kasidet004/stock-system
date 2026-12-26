# รายงานสรุปการอัปเดตและพัฒนาประจำวัน
**วันที่:** 25 ธันวาคม 2026  
**โปรเจกต์:** ระบบจัดการสต็อกและคลังสินค้า Cirrus Marine (CIRRUS MARINE Stock System)  
**ผู้พัฒนา:** Antigravity AI Assistant & Engineering Team  

---

## 📋 ภาพรวมสรุปผลงานในวันนี้

วันนี้ดำเนินงานครบ **4 เรื่องหลัก**: (1) **Deploy ชุดฟีเจอร์ใหญ่ขึ้น Production สำเร็จ (`daa7857`)** ครบทั้งระบบขาย `/inventory/sales`, PDF `ORIGINAL/COPY`, CRM Auto-fill, `CustomSelect` ครบ 18 จุดทั้งระบบ และ Favicon โลโก้ใหม่, (2) **ปล่อย Hotfix แก้บั๊ก Auto-fill ข้อมูลลูกค้าค้าง & Dropdown ค้นหา (`1c0ed9c`)** ขึ้น Production ทันทีหลังพบระหว่างทดสอบ, (3) **สร้างต้นแบบ PDF ใบรับเงินมัดจำแยกตามรอบ (`DEPOSIT RECEIPT`)** พร้อมปรับยอดตั้งต้นเป็น `netTotal` กันคิดค่าบัตร `+3%` ซ้ำซ้อนบนเครื่อง Local, และ (4) **อัปเดตและส่งเอกสารสเปก Deposit ฉบับสมบูรณ์ (`sales-deposit-installment-workflow.md`)** ให้ทีม Backend พร้อมตรวจสถานะ Route `/payments` บนเครื่องพัฒนา

```mermaid
flowchart TD
    Root["อัปเดตประจำวัน 25 ธ.ค. 2026<br/>(Prod Deploy, CRM Hotfix, Deposit Receipt PDF & Backend Spec)"]
    Root --> M1["1. CustomSelect ครบ 18 จุด & Deploy Production<br/>(commit daa7857 → origin + cirrus + Vercel)"]
    Root --> M2["2. Hotfix Auto-fill ลูกค้า & AutocompleteInput<br/>(commit 1c0ed9c → origin + cirrus + Vercel)"]
    Root --> M3["3. ต้นแบบ PDF ใบรับเงินมัดจำรายงวด (Local)<br/>(invoicePdf.ts, RecordPaymentModal.tsx, RequestsPage.tsx)"]
    Root --> M4["4. อัปเดตสเปก Deposit & ตรวจสถานะ Backend<br/>(sales-deposit-installment-workflow.md)"]

    M1 --> M1A["ปล่อยระบบขาย IJ, PDF 2 ชุด, CRM, Favicon ขึ้น Prod (ซ่อนปุ่ม Dev อัตโนมัติ)"]
    M2 --> M2A["ล้างค่าเก่าเมื่อเปลี่ยนลูกค้า + เปิด Dropdown แสดงรายชื่อครบพร้อมเครื่องหมาย ✓"]
    M3 --> M3A["DEPOSIT RECEIPT (ORIGINAL + COPY) + ปุ่ม PDF รายรอบ + ยึด netTotal กัน 3% ซ้ำ"]
    M4 --> M4A["ส่งสเปกให้ทีม Backend แล้ว + ตรวจพบ Route /payments เริ่มขึ้นบนเครื่อง Dev"]
```

---

## 1. อัปเกรด Dropdown ทั้งระบบเป็น `CustomSelect` & Deploy Production (`daa7857`) 🚀

- **ไฟล์หลักที่เกี่ยวข้อง:** `AddProductModal.tsx`, `EditProductModal.tsx`, `ReceiveStockModal.tsx`, `IssueStockModal.tsx`, `ReturnStockModal.tsx`, `MasterDataModal.tsx`, `SaleStockModal.tsx`, `RequestsPage.tsx`, `invoicePdf.ts`, `favicon.svg`
- **รายละเอียด:**
  - เปลี่ยน `<select>` มาตรฐานทั้ง **18 จุดใน 6 Modal** เป็น `CustomSelect` แบบ Portal พร้อมช่องค้นหาอัตโนมัติ (เมื่อตัวเลือกมากกว่า 8 รายการ) ให้หน้าตาสวยงามสม่ำเสมอทั้งระบบ
  - ผ่านการตรวจสอบ `npx tsc --noEmit` (0 errors) และ `npm run build` สำเร็จ แล้ว Commit & Push ขึ้นทั้ง **`origin/main`** และ **`cirrus/main`** พร้อม Auto-Deploy บน **Vercel (`https://stock-system-pi.vercel.app`)** เรียบร้อย
  - ยืนยันหน้า Production จริงแสดงผลถูกต้อง และตัดปุ่ม **`รับชำระ (Dev)`** ออกอัตโนมัติใน Production Build

---

## 2. Hotfix บั๊ก CRM Auto-fill ข้อมูลลูกค้าค้าง & Dropdown ค้นหา (`1c0ed9c`) 🔧

- **ไฟล์ที่แก้ไข:** `frontend/src/components/SaleStockModal.tsx`, `frontend/src/components/ui/AutocompleteInput.tsx`
- **รายละเอียด:**
  - **ล้างข้อมูลลูกค้าเก่าเมื่อสลับรายชื่อ:** แก้ไข `SaleStockModal.tsx` ให้เคลียร์ค่า `เบอร์โทร`, `ที่อยู่`, และ `Tax ID` เป็นค่าว่างเสมอเมื่อสลับไปเลือกลูกค้าที่ไม่มีข้อมูลฟิลด์นั้น ป้องกันข้อมูลลูกค้าคนก่อนค้างอยู่ในฟอร์ม
  - **เปิด Dropdown ซ้ำแล้วเห็นรายชื่อครบ:** เพิ่มสถานะ `isFiltering` ใน `AutocompleteInput.tsx` เพื่อให้การเปิด Dropdown ซ้ำแสดงรายชื่อลูกค้า/เรือทั้งหมด (พร้อมเครื่องหมาย `✓` หน้าชื่อที่เลือกอยู่) แทนการกรองเหลือแค่ชื่อที่เลือกไว้ และเริ่มกรองเฉพาะตอนที่ผู้ใช้พิมพ์ค้นหาจริง
  - Deploy Hotfix ขึ้นทั้ง `origin/main`, `cirrus/main` และ Production Vercel เรียบร้อยแล้ว

---

## 3. สร้างต้นแบบ PDF ใบรับเงินมัดจำแยกตามรอบ (`DEPOSIT RECEIPT`) บนเครื่อง Local 🧾

- **ไฟล์ที่แก้ไข (Local — ยังไม่ Commit):** `frontend/src/lib/invoicePdf.ts`, `frontend/src/components/RecordPaymentModal.tsx`, `frontend/src/pages/RequestsPage.tsx`, `frontend/src/types.ts`
- **รายละเอียด:**
  - **ฟอร์ม A4 `DEPOSIT RECEIPT` (`openDepositReceiptPdfPreview`):**
    - ออกแบบให้เข้าชุดกับใบ `TAX INVOICE / DELIVERY ORDER` (หัวโลโก้ Cirrus, โทน `#85B4BC`, สลับโหมดพิมพ์ **`ORIGINAL` + `COPY`** 2 หน้าในคำสั่งเดียว)
    - แสดงเลขใบรับเงินมัดจำ (`receiptNo` หรือสำรองเป็น `<invoiceNo>-DP<รอบที่>`), เลขใบแจ้งหนี้อ้างอิง, รอบที่ชำระ (`Deposit #N`), ช่องทางชำระเงิน, สรุปยอดบิล / มัดจำก่อนหน้า / มัดจำรอบนี้ / ค่าบัตร 3% (ถ้ามี) / ยอดคงเหลือ, ตัวอักษรภาษาอังกฤษ (`... BAHT`), บัญชีธนาคารทั้ง 3 บริษัท (`M` / `A` / `S`) และกรอบลายเซ็น 4 ช่อง
  - **ปุ่ม `PDF` รายงวด:** เพิ่มฟิลด์ `receiptNo` ใน `SalePaymentRecord` และเพิ่มปุ่ม `PDF` ท้ายทุกแถวในตารางประวัติการรับชำระของ `RecordPaymentModal.tsx`
  - **ป้องกันคิดค่าบัตร `+3%` ซ้ำ 2 รอบ:** ปรับยอดบิลตั้งต้นของ `RecordPaymentModal`, ปุ่มสถานะชำระครบ, และ `DEPOSIT RECEIPT` PDF ให้ยึด **`netTotal` (ยอดก่อนค่าบัตร)** แทน `grandTotal` เพื่อรองรับการแบ่งจ่ายผสมหลายช่องทาง (โอนเงิน + บัตรเครดิต + เงินสด) อย่างถูกต้อง

---

## 4. อัปเดตเอกสารสเปก Deposit & ตรวจสถานะระบบหลังบ้าน 📄

- **อัปเดตและส่งสเปกให้ทีม Backend (`docs/decisions/sales-deposit-installment-workflow.md`):**
  - บันทึกผลประชุมยืนยันการออก PDF Deposit แยกทุกรอบพร้อมเลข `receipt_no`
  - เพิ่มกฎป้องกันคิดค่าบัตร `+3%` ซ้ำซ้อน + ตารางตัวอย่างการจ่ายผสม 3 ช่องทาง และฟิลด์สรุป 4 ตัวบน `GET /inventory/sales` (`paymentStatus`, `paidTotal`, `balanceDue`, `paymentCount`)
- **ตรวจสถานะ Backend & นโยบายความปลอดภัย:**
  - ตรวจพบว่า Backend เครื่องพัฒนา (`192.168.1.13:3000`) เริ่มเปิด Route `/inventory/sales/:id/payments` และ `/reverse` แล้ว *(อยู่ระหว่างดำเนินการบนเครื่องพัฒนา ทำให้ `GET /inventory/sales` ตอบ 500 ชั่วคราว จึงสลับ `frontend/.env.local` กลับไปชี้ Production API เพื่อทดสอบหน้า Local ได้ตามปกติ)*
  - ตรวจสอบยืนยันว่าระบบปิด Auto-Approve ครบ 100% ทั้ง 4 โมดูล (`requisitions`, `returns`, `sales`, `stock_adjustments`) และสรุปสถานะ Maker–Checker แยกตามประเภทเอกสาร

---

## ✅ ผลการตรวจสอบและงานที่วางแผนต่อ

| รายการตรวจสอบ | ผลลัพธ์ |
|---|---|
| `npx tsc --noEmit` (TypeScript Strict) | ✅ ผ่าน 0 errors |
| Production Deploy (`origin/main`, `cirrus/main`, Vercel) | ✅ อัปเดตล่าสุดที่ `1c0ed9c` |
| ต้นแบบ `DEPOSIT RECEIPT` PDF + แก้ `netTotal` + เอกสารสเปก | ✅ เสร็จบน Local (รอ Commit พร้อมรอบหน้า) |

**งานที่รอและวางแผนต่อ:**
1. รอทีม Backend พัฒนา API `/inventory/sales/:id/payments` และ `/reverse` เสร็จสมบูรณ์ รวมถึงยืนยันรูปแบบเลข `receipt_no` และฟอร์ม Deposit จริงจากฝ่ายบัญชี
2. เชื่อม `RecordPaymentModal.tsx` และ `DEPOSIT RECEIPT` PDF เข้ากับ API จริง (แทนที่โหมดทดสอบ `localStorage`) พร้อมปรับรูปแบบการเลือกช่องทางชำระเงินใน `SaleStockModal.tsx` ให้ไม่ซ้ำซ้อน
3. Commit งาน `DEPOSIT RECEIPT` PDF + เอกสารอัปเดตขึ้นทั้ง 2 Repository เมื่อพร้อม
