# รายงานสรุปการอัปเดตและพัฒนาประจำวัน
**วันที่:** 22 ธันวาคม 2026  
**โปรเจกต์:** ระบบจัดการสต็อกและคลังสินค้า Cirrus Marine (CIRRUS MARINE Stock System)  
**ผู้พัฒนา:** Antigravity AI Assistant & Engineering Team  

---

## 📋 ภาพรวมสรุปผลงานในวันนี้

วันนี้ดำเนินงานครบ **4 เรื่องหลัก** บนเครื่อง Local ต่อเนื่องจากระบบใบแจ้งหนี้ `/inventory/sales` (ผ่าน `tsc --noEmit` แบบ **0 errors**, ยังรอ Backend deploy ชุดใหม่ขึ้น Production ก่อน push): (1) **อัปเกรดหน้าพิมพ์ A4 PDF (`TAX INVOICE / DELIVERY ORDER`)** ตามฟีดแบ็กจากฝ่ายบัญชีและการทดสอบปริ้นกระดาษจริงครบทั้งโหมด **`ORIGINAL` + `COPY`**, ขยายโลโก้และตัวอักษรทั้งหน้า, และแก้ขอบขวาโดนตัดตอนปริ้น, (2) **สร้าง Component `CustomSelect` แบบ Portal** ยกระดับหน้าตา Dropdown ในฟอร์มขายสินค้าให้ทันสมัยและรองรับไอคอน/ป้ายสถานะ, (3) **จัดทำเอกสารข้อเสนอการเชื่อมข้อมูลลูกค้า/เรืออัตโนมัติ (`crm.clients` / `projects.vessels`)** สำหรับปรึกษาทีม Backend, และ (4) **ตรวจสอบความถูกต้องของข้อมูลบริษัททั้ง 3 แห่ง (`core.companies` + `core.company_bank_accounts`) และวิเคราะห์พฤติกรรมรันนิ่งนัมเบอร์ใบแจ้งหนี้**

```mermaid
flowchart TD
    Root["อัปเดตประจำวัน 22 ธ.ค. 2026<br/>(A4 PDF Polish & Print Fix, CustomSelect UI & CRM Auto-fill Proposal)"]
    Root --> M1["1. อัปเกรด A4 PDF ตามฟีดแบ็กบัญชี<br/>(invoicePdf.ts)"]
    Root --> M2["2. อัปเกรด Dropdown ในฟอร์มขาย<br/>(CustomSelect.tsx, SaleStockModal.tsx)"]
    Root --> M3["3. เอกสารข้อเสนอ Auto-fill ลูกค้า/เรือ<br/>(sales-crm-client-autofill-proposal.md)"]
    Root --> M4["4. ตรวจข้อมูล 3 บริษัท & รันนิ่งนัมเบอร์"]

    M1 --> M1A["ORIGINAL + COPY 2 หน้า + ขยายโลโก้/ฟอนต์ + แก้ขอบขวาขาดตอนปริ้น"]
    M2 --> M2A["Portal Dropdown ธีม Marine Navy/Sky พร้อมไอคอน & ป้าย +3% / M-A-S"]
    M3 --> M3A["สรุปคอลัมน์จริงใน Schema 65 + แผน 2 ระยะ + 5 ประเด็นตัดสินใจ"]
    M4 --> M4A["ยืนยันบัญชีธนาคารครบ 3 บริษัท + แจ้ง CA ยังขาด Tax ID ใน DB"]
```

---

## 1. อัปเกรดหน้าพิมพ์ A4 PDF ตามฟีดแบ็กฝ่ายบัญชีและการทดสอบปริ้นจริง (`invoicePdf.ts`) 🖨️

- **ไฟล์ที่อัปเดต:** `frontend/src/lib/invoicePdf.ts`
- **รายละเอียด:**
  - **รองรับเอกสาร 2 ชุด (`ORIGINAL` และ `COPY`):** แสดง 2 หน้าต่อกันอัตโนมัติ (หน้า 1 = `ORIGINAL`, หน้า 2 = `COPY`) พร้อมปุ่มสลับบน Toolbar เลือกพิมพ์ได้ **`ทั้งคู่ (ORIGINAL + COPY)` / `เฉพาะ ORIGINAL` / `เฉพาะ COPY`**
  - **ปรับสีและขนาดป้ายหัวเอกสาร:** ปรับ `ORIGINAL` / `COPY` เป็นโทนสีแดงนุ่ม **`#B05454`** ขนาด **`21px`** และขยายหัวข้อ **`TAX INVOICE / DELIVERY ORDER`** เป็น **`24px`** พร้อมขยายโลโก้บริษัทเป็น **`90px`**
  - **ขยายขนาดตัวอักษรรายละเอียดทั้งหน้า:** ปรับฟอนต์ข้อมูลบริษัท (`12.5px` / ชื่อบริษัท `15px`), กล่องลูกค้า & เอกสาร (`12.5px`), ตารางสินค้า & สรุปยอด (`13px`, `Grand Total 14px`), Bank Details (`11.8px`), และช่องลายเซ็น 4 ช่อง (`12px`) เพื่อให้อ่านชัดเมื่อพิมพ์ลงกระดาษ A4
  - **แก้ปัญหาขอบขวาโดนตัดเสี้ยวนึงตอนสั่งปริ้นจริง:** เปลี่ยนตารางเป็น `table-layout: fixed` ความกว้างแบบ `%` (`6% / 45% / 15% / 16% / 18%`), ใช้ `minmax(0, 1fr)` ทุก Grid, ตั้ง `@page { size: A4 portrait; margin: 10mm 13mm; }` และ `@media print` `overflow: visible` เพื่อให้เส้นกรอบครบทั้ง 4 ด้านทุกเครื่องปริ้น

---

## 2. สร้าง `CustomSelect` และอัปเกรด Dropdown ในฟอร์มขายสินค้า ✨

- **ไฟล์ที่สร้าง/อัปเดต:** `frontend/src/components/ui/CustomSelect.tsx`, `frontend/src/components/SaleStockModal.tsx`
- **รายละเอียด:**
  - สร้าง reusable **`CustomSelect`** แบบ Portal (`z-[90]`, ไม่โดนขอบ Modal ตัด, พลิกขึ้นบนอัตโนมัติเมื่อใกล้ขอบล่าง, ปิดด้วย `Esc` / คลิกนอกกรอบ) แทน `<select>` ดั้งเดิมของเบราว์เซอร์
  - นำมาใช้กับทั้ง 2 ช่องใน `SaleStockModal.tsx`:
    - **ช่องทางชำระเงิน:** แสดงไอคอนแยกประเภท (`Banknote`, `Landmark`, `CreditCard`), คำอธิบายย่อย, และป้ายสีอำพัน **`+3%`** สำหรับบัตรเครดิต
    - **เลือกบริษัทผู้ออกใบแจ้งหนี้:** แสดงป้ายรหัสบริษัท **`M` / `A` / `S`** นำหน้าชื่อบริษัทชัดเจน

---

## 3. จัดทำเอกสารข้อเสนอ Auto-fill ข้อมูลลูกค้าและเรือ (`crm.clients` / `projects.vessels`) 📄

- **ไฟล์ที่สร้างใหม่:** `docs/decisions/sales-crm-client-autofill-proposal.md`
- **รายละเอียด:**
  - ตรวจสอบคอลัมน์จริงในฐานข้อมูล (Schema 65) ของ `crm.clients`, `projects.vessels`, และ `inventory.sales`
  - เสนอแนวทาง 2 ระยะสำหรับปรึกษาทีม Backend: **ระยะที่ 1** เปิด Read-only Lookup (`/inventory/client-lookup`, `/inventory/vessel-lookup`) เพื่อ Auto-fill ในฟอร์มขายโดยไม่ต้องแก้ตารางเดิม และ **ระยะที่ 2** เพิ่ม `client_id`, `vessel_id`, `customer_email`, `customer_code` ลง `inventory.sales` เพื่อแสดง `Customer ID` ตัวจริงและ `Email` บน PDF

---

## 4. ตรวจข้อมูลบริษัททั้ง 3 แห่ง & พฤติกรรมรันนิ่งนัมเบอร์ 🔍

- **ข้อมูล 3 บริษัท (`core.companies` + `core.company_bank_accounts`):** ยืนยันว่า Bank Details ของทั้ง 3 บริษัท (`M`, `A`, `S`) บน PDF ตรงกับฐานข้อมูล 100% — พบจุดที่ยังว่างใน DB คือ **`Tax ID` ของ `CA` (Cirrus Air)** และ `logo_url` ของทั้ง 3 บริษัท
- **พฤติกรรมรันนิ่งนัมเบอร์:** ยืนยันว่า Backend รันเลขแยกตามบริษัทแบบไม่รีเซ็ตรายวัน (`IJM...01 → 02 → 03`, `IJA...01`) เตรียมแจ้งทีม Backend และบัญชีสรุปรูปแบบใหม่ **`ปีเดือนวัน + รันนิ่งนัมเบอร์`** และรอบการรีเซ็ต (รายวัน / รายเดือน / รายปี)

---

## ✅ ผลการตรวจสอบและสถานะการ Deploy

| รายการตรวจสอบ | ผลลัพธ์ |
|---|---|
| `npx tsc --noEmit` (TypeScript Strict) | ✅ ผ่าน 0 errors |
| Production (`origin/main`, `cirrus/main`, Vercel) | ⏳ ยังอยู่ที่ `1db07b1` (รอ Backend deploy `/inventory/sales` ใหม่ขึ้น API กลางก่อน) |
| Local Dev (`frontend/.env.local`) | 🔧 ชี้ `http://192.168.1.13:3000/api/v1/ems` |

**งานที่วางแผนต่อ:**
1. ปรึกษาทีม Backend เรื่องรูปแบบรันนิ่งนัมเบอร์ (`ปีเดือนวัน + running`), ข้อเสนอ Auto-fill ลูกค้า/เรือ (`sales-crm-client-autofill-proposal.md`), และเติม Tax ID ของ `CA`
2. ทดสอบปริ้นกระดาษ A4 อีกรอบหลังแก้ขอบขวาและขยายฟอนต์
3. เมื่อ Backend deploy `/inventory/sales` เวอร์ชันใหม่ขึ้น `api.cirrusgroupworkspace.com` → สลับ `.env.local` กลับ API กลาง, build ตรวจสอบ, และ push ขึ้นทั้ง `origin/main` และ `cirrus/main` (Auto-Deploy Vercel)
