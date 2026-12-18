# รายงานสรุปการอัปเดตและพัฒนาประจำวัน
**วันที่:** 18 ธันวาคม 2026  
**โปรเจกต์:** ระบบจัดการสต็อกและคลังสินค้า Cirrus Marine (CIRRUS MARINE Stock System)  
**ผู้พัฒนา:** Antigravity AI Assistant & Engineering Team  

---

## 📋 ภาพรวมสรุปผลงานในวันนี้

วันนี้ดำเนินงานครบ **4 เรื่องหลัก** และปล่อยอัปเดตขึ้น Production (**GitHub `origin` + `cirrus` & Vercel**) รวม **2 Commits**: (1) **ตัด Auto-Approve ออกจากระบบทั้งหมด 100%** ให้ทุกคำขอ (`เบิก / คืน / ขาย / ปรับยอด`) ต้องผ่านการอนุมัติจากเจ้าหน้าที่คลัง, (2) **อัปเกรดหน้าบันทึกการขายสินค้าตาม Workflow ใบแจ้งหนี้ (Invoice)** ครบทั้งเลือก 3 บริษัท, เลข `IJ...`, เครดิตวันจ่าย, ส่วนลด `%` และค่าธรรมเนียมบัตรเครดิต `+3%`, (3) **ปรับ `vite.config.ts` รองรับทั้ง `VITE_API_BASE_URL` และ `VITE_API_PROXY_TARGET`**, และ (4) **ตรวจวิเคราะห์ Database Schema 65 พบ Schema ใหม่ `stock_invoices` + ตรวจสอบความพร้อม API ฝั่ง Backend** โดยทุกส่วนผ่าน `tsc && vite build` แบบ 0 errors

```mermaid
flowchart TD
    Root["อัปเดตประจำวัน 18 ธ.ค. 2026<br/>(Zero Auto-Approve, Sales Invoice Workflow UI & Schema 65 stock_invoices Audit)"]
    Root --> M1["1. ตัด Auto-Approve ทั้งระบบ 100%<br/>(eb5c7da)"]
    Root --> M2["2. อัปเกรดหน้าขายสินค้าตาม Invoice Workflow<br/>(b339034)"]
    Root --> M3["3. รองรับ VITE_API_BASE_URL ใน Vite Proxy<br/>(b339034)"]
    Root --> M4["4. ตรวจวิเคราะห์ Schema 65 (stock_invoices) & Lot"]

    M1 --> M1A["เบิก / คืน / ขาย / ปรับยอด เข้าศูนย์อนุมัติทุกใบก่อนตัดสต็อกจริง"]
    M2 --> M2A["3 บริษัท A/M/S + เลข IJ + เครดิตวันจ่าย + ส่วนลด % + บัตรเครดิต +3%"]
    M3 --> M3A["สลับเชื่อมเครื่อง Local Backend (192.168.1.13:3000) ได้ทันที"]
    M4 --> M4A["พบตาราง stock_invoices ครบชุดใน DB (รอฝั่ง Backend เปิด API Route)"]
```

---

## 1. ตัด Auto-Approve ออกจากระบบทั้งหมด 100% (`eb5c7da`) 🛡️

- **ไฟล์ที่อัปเดต:** `frontend/src/lib/api.ts`, `frontend/src/components/SaleStockModal.tsx`, `frontend/src/components/ReturnStockModal.tsx`
- **รายละเอียด:**
  - ลบการยิง `POST /inventory/sales/:id/approve` และ `POST /inventory/returns/:id/approve` แบบอัตโนมัติออกจาก `recordSale()` และ `recordReturn()`
  - ตอนนี้ **ทุกคำขอในระบบ (`ใบเบิก`, `ใบรับคืน`, `ใบขายสินค้า`, `ใบปรับยอดสต็อก`)** จะเข้าสู่สถานะ **`รออนุมัติ (Pending)`** ทั้งหมด ไม่มีส่วนใดตัด/บวกสต็อกอัตโนมัติจนกว่าเจ้าหน้าที่คลังที่มีสิทธิ์จะกดอนุมัติในหน้าศูนย์อนุมัติคำขอฯ
  - ปรับปุ่มยืนยัน, แถบแจ้งเตือน และหน้าจอสำเร็จใน `SaleStockModal` และ `ReturnStockModal` ให้สื่อสารสถานะรออนุมัติอย่างชัดเจน

---

## 2. อัปเกรดหน้าขายสินค้าตาม Workflow การออกใบแจ้งหนี้ (`b339034`) 🧾

- **ไฟล์ที่อัปเดต:** `frontend/src/components/SaleStockModal.tsx`
- **รายละเอียด (ทำงานร่วมกับ Backend `/inventory/sales` เดิมได้ทันทีโดยไม่ติด Error):**
  - **เลือกบริษัทผู้ออกใบแจ้งหนี้ (3 บริษัทเต็ม):**
    - `M` — `Cirrus Marine Co., Ltd.`
    - `A` — `Cirrus Air Conditioning & Refrigeration Co., Ltd.`
    - `S` — `Cirrus Services Co., Ltd.`
  - **สร้างเลขที่ใบแจ้งหนี้อัตโนมัติ:** รูปแบบ `IJ + ตัวย่อบริษัท (A/M/S) + DDMMYYYY` (ค.ศ. เช่น `IJM18122026`)
  - **เงื่อนไขการชำระเงิน:** เลือกระหว่าง **`ชำระเงินทันที`** (ใช้วันที่ปัจจุบัน) หรือ **`ขอเครดิต (ยืดวันจ่าย)`** ระบุจำนวนวันเครดิต → คำนวณ **วันครบกำหนดชำระ (`dueDate`)** อัตโนมัติ
  - **ส่วนลด `%` (ไม่คิด VAT):** กรอกได้ทั้งส่วนลดรายรายการ (%) หรือส่วนลดรวมท้ายบิล (%) โดย **ให้ความสำคัญกับส่วนลดรวมเป็นอันดับแรก** (หากกรอกส่วนลดรวม > 0% จะปิดช่องส่วนลดรายรายการอัตโนมัติ)
  - **ค่าธรรมเนียมบัตรเครดิต (`+3%`):** เมื่อเลือกวิธีจ่ายเงินเป็น **`บัตรเครดิต`** ระบบคำนวณบวกเพิ่ม **3%** จากยอดสุทธิหลังส่วนลด พร้อมแสดงแจกแจงยอดครบทุกบรรทัด
  - ส่งราคาขายสุทธิเข้า `lines[].soldPrice` และแนบสรุปข้อมูลใบแจ้งหนี้ลงฟิลด์ `note` ให้เจ้าหน้าที่คลังตรวจสอบครบในหน้าศูนย์อนุมัติ

---

## 3. ปรับ `vite.config.ts` รองรับ `VITE_API_BASE_URL` (`b339034`) 🔌

- ปรับ `frontend/vite.config.ts` ให้อ่านได้ทั้ง `VITE_API_PROXY_TARGET` และ `VITE_API_BASE_URL` จาก `frontend/.env.local` (ตัด `/api/v1/ems` ท้ายออกให้อัตโนมัติ) ทำให้สลับทดสอบกับเครื่อง Local Backend (`192.168.1.13:3000`) ได้สะดวกโดยไม่กระทบ `vercel.json` หรือเว็บ Production

---

## 4. ตรวจวิเคราะห์ Schema 65 (`stock_invoices`), Lot และ Cost Snapshot 🔍

- **ตรวจสอบ `docs/schema/schema_dump_65with_data.sql`:**
  - พบ Schema ใหม่ **`stock_invoices`** ประกอบด้วย `invoices`, `invoice_lines`, `payments` และ View `v_invoice_balances` ซึ่งรองรับ Workflow ใบแจ้งหนี้ครบทั้งหมด (สถานะ `draft` แก้ไขได้, กฎส่วนลดรวม/รายรายการระดับ DB, ค่าธรรมเนียมบัตรเครดิต `3%`, และรองรับการรับชำระหลายงวด/Deposit)
  - ทดสอบสแกน Endpoint ทั้งบน Production (`api.cirrusgroupworkspace.com`) และเครื่อง Local พี่ (`192.168.1.13:3000`) — ปัจจุบันยังไม่เปิด API Route ของ `stock_invoices` (`404` ทั้ง 9 Path) รอฝั่ง Backend พัฒนา API เสร็จแล้วพร้อมสลับหน้าบ้านมาเชื่อมต่อทันที
- **ตรวจสอบระบบ Lot:** ยืนยันจากตาราง `inventory.lots` ว่าฐานข้อมูลรันเลข **`LOT-000001`** อัตโนมัติผ่าน `inventory.lot_no_seq` และแสดงเลข Lot บนหน้าบ้านครบ 4 จุด (`รายละเอียดสินค้า`, `ความเคลื่อนไหวสต็อก`, `ปรับยอดสต็อก`, `สินค้าชำรุด`)

---

## ✅ ผลการตรวจสอบและงานที่วางแผนต่อ

| รายการตรวจสอบ | ผลลัพธ์ |
|---|---|
| `npx tsc --noEmit` (TypeScript Strict) | ✅ ผ่าน 0 errors |
| `npm run build` (Vite Production Build) | ✅ ผ่านสมบูรณ์ (`built in 9.01s`) |
| Vercel Production Deployment | ✅ Auto-Deploy อัปเดตครบทั้ง 2 Commits แล้ว |
| ซิงก์ Git (`origin/main` & `cirrus/main`) | ✅ อัปเดตครบทั้ง 2 repositories |

**งานที่วางแผนต่อ:**
1. เชื่อมต่อ API ของ **`stock_invoices`** ทันทีเมื่อฝั่ง Backend เปิด Endpoint (รวมถึงโหมดแก้ไข `draft`, ปุ่มบันทึกการชำระเงิน `payments`, และออกเอกสาร **Invoice PDF** ตามแบบฟอร์มตัวอย่างของบริษัท)
2. ติดป้ายแยก **`ใบงานช่าง (WO)`** vs **`เบิกตรงคลัง`** ในหน้าศูนย์อนุมัติคำขอฯ (`RequestsPage.tsx`) และทำ Code-Splitting (`React.lazy`)
3. ติดตามการตั้งค่า `SMTP_PASSWORD` ฝั่ง Backend สำหรับระบบแจ้งเตือนสต็อกต่ำทางอีเมล
