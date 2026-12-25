# รายงานสรุปการอัปเดตและพัฒนาประจำวัน
**วันที่:** 23 ธันวาคม 2026  
**โปรเจกต์:** ระบบจัดการสต็อกและคลังสินค้า Cirrus Marine (CIRRUS MARINE Stock System)  
**ผู้พัฒนา:** Antigravity AI Assistant & Engineering Team  

---

## 📋 ภาพรวมสรุปผลงานในวันนี้

วันนี้ดำเนินงานครบ **4 เรื่องหลัก** บนเครื่อง Local (ผ่าน `tsc --noEmit` แบบ **0 errors**, สลับเชื่อมต่อ API กลาง `api.cirrusgroupworkspace.com` แล้ว และ **ยังไม่ push ขึ้น Production** รอยืนยันปล่อยรอบเดียว): (1) **แก้เส้นตารางแนวตั้งขาดช่วงในหน้าพิมพ์ A4 PDF (`invoicePdf.ts`)** พร้อมจัดแนวเส้นตารางด้านบน-ล่างให้ตรงกัน 100%, (2) **ตรวจสอบยืนยันการ Deploy Backend ชุดใหม่ขึ้น Production** พบ `/inventory/sales/:id/resubmit` และ `/deliver` พร้อมใช้งานบน API กลางแล้ว, (3) **พัฒนาระบบ Auto-fill ลูกค้าและชื่อเรือในฟอร์มขายสินค้า (`SaleStockModal.tsx`)** เชื่อมตรงกับ `/crm/clients` และ `/vessels` ผ่าน `AutocompleteInput` แบบ Portal, และ (4) **จัดทำรายงานประจำวันของวันที่ 22 ธ.ค. 2026**

```mermaid
flowchart TD
    Root["อัปเดตประจำวัน 23 ธ.ค. 2026<br/>(PDF Border Fix, Production API Verification & CRM Client/Vessel Auto-fill)"]
    Root --> M1["1. แก้เส้นตารางขาดใน A4 PDF<br/>(invoicePdf.ts)"]
    Root --> M2["2. ตรวจสถานะ Backend บน Production<br/>(api.cirrusgroupworkspace.com)"]
    Root --> M3["3. ทำ Auto-fill ลูกค้า & ชื่อเรือในฟอร์มขาย<br/>(AutocompleteInput.tsx, SaleStockModal.tsx)"]
    Root --> M4["4. สลับ .env.local กลับ API กลาง & ทำรายงานย้อนหลัง 22 ธ.ค."]

    M1 --> M1A["ย้าย flex ออกจาก <td> + จัดแนวตารางล่าง 66%/34% ตรงกับคอลัมน์บน"]
    M2 --> M2A["ยืนยัน /resubmit & /deliver ขึ้น Production แล้วตรงกับเครื่อง Local 100%"]
    M3 --> M3A["ดึง /crm/clients (17 ราย) + /vessels (12 ลำ) พร้อม fallback ฟรีเท็กซ์"]
    M4 --> M4A["เชื่อม API กลางพร้อมเทสข้อมูลจริงก่อน push ขึ้น Vercel"]
```

---

## 1. แก้เส้นตารางขาดช่วงในหน้าพิมพ์ A4 PDF (`invoicePdf.ts`) 🖨️

- **ไฟล์ที่อัปเดต:** `frontend/src/lib/invoicePdf.ts`
- **รายละเอียด:**
  - **แก้เส้นแนวตั้งขาด/เยื้อง 1px ระหว่างคอลัมน์ `Quantity` กับ `Price/Unit`:** พบสาเหตุจากการใส่ `display: flex` บน `<td class="c-qty">` โดยตรง จึงย้ายไปใช้ `<div class="c-qty-inner">` ข้างใน `<td>` แทน ทำให้ `table-cell` ทำงานสมบูรณ์ เส้นตารางต่อตรงสนิทไม่ขาดช่วง
  - **จัดแนวเส้นแนวตั้งต่อเนื่องทั้งตาราง:** ปรับ `.bottom-grid` (`Bank Details` / `Sub Total`) เป็น **`66% / 34%`** ให้ตรงกับผลรวมความกว้างคอลัมน์ด้านบน (`6% + 45% + 15% = 66%` และ `16% + 18% = 34%`) ทำให้เส้นแบ่งแนวตั้งวิ่งตรงลงมาเป็นเส้นเดียวกันอย่างเรียบร้อย

---

## 2. ตรวจสอบสถานะ Backend บน Production (`api.cirrusgroupworkspace.com`) ✅

- ทดสอบยิงเช็ค Route เทียบระหว่าง **Production (`https://api.cirrusgroupworkspace.com`)** และ **Local (`http://192.168.1.13:3000`)** ยืนยันผลตรงกัน 100%:
  - `POST /api/v1/ems/inventory/sales/:id/resubmit` → เปิดใช้งานบน Production แล้ว (`401`)
  - `POST /api/v1/ems/inventory/sales/:id/deliver` → เปิดใช้งานบน Production แล้ว (`401`)
  - `GET /api/v1/ems/inventory/invoices` → ลบออกแล้ว (`404`) ยุบรวมมาที่ `/inventory/sales` เต็มตัว
- สลับ `frontend/.env.local` กลับมาชี้ **API กลาง (`https://api.cirrusgroupworkspace.com`)** เพื่อทดสอบร่วมกับข้อมูลจริงบน Production (เช่น ชื่อย่อเรือ `S/Y Ohana`)

---

## 3. พัฒนาระบบ Auto-fill ลูกค้าและชื่อเรือในฟอร์มขายสินค้า ✨

- **ไฟล์ที่สร้าง/อัปเดต:** `frontend/src/types.ts`, `frontend/src/lib/api.ts`, `frontend/src/components/ui/AutocompleteInput.tsx`, `frontend/src/components/SaleStockModal.tsx`
- **รายละเอียด:**
  - ตรวจสอบพบว่า `GET /api/v1/ems/crm/clients` (`200`, ลูกค้า 17 ราย) และ `GET /api/v1/ems/vessels` (`200`, เรือ 12 ลำ) พร้อมใช้งานได้ทันที
  - เพิ่ม `listClientsLookup()` และ `listVesselsLookup()` ใน `api.ts` พร้อมจับ error แบบเงียบ (fallback เป็นพิมพ์เองอัตโนมัติหากผู้ใช้ไม่มีสิทธิ์ `crm.read` ไม่แสดงกล่อง error กวนใจ)
  - สร้าง Component **`AutocompleteInput.tsx`** แบบ Portal (`z-[90]`, ไม่โดนขอบ Modal ตัด, ค้นหาได้ทั้งชื่อ/บริษัท/เบอร์/ตัวย่อ และพิมพ์ชื่อลูกค้าขาจรเองได้อิสระ)
  - เชื่อมเข้าฟอร์มขายใน `SaleStockModal.tsx`:
    - **ช่องชื่อลูกค้า / บริษัท:** คลิกเลือกจากฐานข้อมูล CRM → เติม **`เบอร์โทร`**, **`ที่อยู่`**, และ **`Tax ID`** (ถ้ามี) ให้อัตโนมัติทันที
    - **ช่องชื่อเรือ (Vessel Name):** คลิกเลือกจากฐานข้อมูลเรือ พร้อมป้ายตัวย่อเรือ (`vesselAbbreviation`)

---

## ✅ ผลการตรวจสอบและสถานะการ Deploy

| รายการตรวจสอบ | ผลลัพธ์ |
|---|---|
| `npx tsc --noEmit` (TypeScript Strict) | ✅ ผ่าน 0 errors |
| Backend Production (`api.cirrusgroupworkspace.com`) | ✅ พร้อมรับ Frontend ชุดใหม่แล้ว (`/resubmit` + `/deliver` ออนไลน์) |
| Frontend Production (`origin/main`, `cirrus/main`, Vercel) | ⏳ ยังอยู่ที่ `1db07b1` (รอยืนยันทดสอบรอบสุดท้ายแล้วค่อย push ขึ้น Vercel) |
| Local Dev (`frontend/.env.local`) | ✅ สลับกลับมาชี้ `https://api.cirrusgroupworkspace.com` แล้ว |

**งานที่วางแผนต่อในวันถัดไป:**
1. รัน `npm run build` ตรวจรอบสุดท้าย แล้ว **Commit & Push** ฟีเจอร์ทั้งหมดของสัปดาห์นี้ (Unified `/inventory/sales` Workflow + Official A4 PDF `ORIGINAL`/`COPY` + `CustomSelect` + CRM Client/Vessel Auto-fill + รายงานประจำวัน 21–23 ธ.ค.) ขึ้นทั้ง `origin/main` และ `cirrus/main` (Auto-Deploy Vercel)
2. ติดตามผลหารือทีม Backend เรื่องสูตรรันนิ่งนัมเบอร์ใหม่ (`ปีเดือนวัน + running`), การเติม `Tax ID` ของบริษัท `CA`, และระยะที่ 2 ของการผูก `client_id` / `vessel_id` / `customer_email` ลง `inventory.sales`
3. ต่อยอดป้ายแยก **`ใบงานช่าง (WO)`** vs **`เบิกตรงคลัง`** ใน `RequestsPage.tsx` และทำ Code-Splitting (`React.lazy`)
