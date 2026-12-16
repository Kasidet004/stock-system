# รายงานสรุปการอัปเดตและพัฒนาประจำวัน
**วันที่:** 15 ธันวาคม 2026  
**โปรเจกต์:** ระบบจัดการสต็อกและคลังสินค้า Cirrus Marine (CIRRUS MARINE Stock System)  
**ผู้พัฒนา:** Antigravity AI Assistant & Engineering Team  

---

## 📋 ภาพรวมสรุปผลงานในวันนี้

วันนี้ดำเนินงานครบ **4 เรื่องหลัก**: (1) **อัปโหลดงานขัดเกลา Accessibility, Design Tokens & i18n หน้า Dashboard ขึ้น Production (`9ca1212`)**, (2) **ตั้งค่า Vite Proxy เชื่อมเครื่อง Local Backend (`192.168.1.13:3000`) แบบปลอดภัยผ่าน `.env.local`**, (3) **ตรวจรับ SQL & API Contract ใหม่ของซัพพลายเออร์ (`supplier_bank_accounts` + `supplier_brands`)**, และ (4) **พัฒนาหน้าบ้านรองรับบัญชีธนาคารหลายบัญชี + ผูกหลายแบรนด์ + คลิกแบรนด์เพื่อดูสินค้าในคลัง (Drill-down) พร้อมปรับ Layout ช่องกรอกบัญชีตามฟีดแบ็ก** โดยทุกส่วนผ่าน `tsc && vite build` แบบ 0 error (รอฝั่ง Backend deploy ขึ้น Production ก่อน push ขึ้น Vercel)

```mermaid
flowchart TD
    Root["อัปเดตประจำวัน 15 ธ.ค. 2026<br/>(Dashboard Polish, Local Backend Switch & Supplier Bank/Brand Integration)"]
    Root --> M1["1. Dashboard Accessibility & i18n (9ca1212)"]
    Root --> M2["2. Local Backend Proxy Switch (192.168.1.13:3000)"]
    Root --> M3["3. ตรวจรับ SQL & API Contract ซัพพลายเออร์ใหม่"]
    Root --> M4["4. พัฒนา UI บัญชีธนาคารหลายบัญชี + ผูกแบรนด์ + Drill-down"]

    M1 --> M1A["Push ขึ้น origin + cirrus & Vercel Auto-Deploy เรียบร้อย"]
    M2 --> M2A["ใช้ VITE_API_PROXY_TARGET ใน .env.local ไม่กระทบ Vercel Production"]
    M3 --> M3A["ยืนยัน 2 ฟิลด์ใหม่บน /procurement/suppliers: bankAccounts & brandIds"]
    M4 --> M4A["ปรับ Layout ช่องชื่อบัญชีกว้างเต็ม 100% + ขยาย Modal max-w-2xl"]
    M4 --> M4B["คลิกป้ายแบรนด์บนการ์ดซัพ → กรองดูสินค้าของแบรนด์นั้นในคลังทันที"]
```

---

## 1. ขัดเกลาหน้า Dashboard & อัปโหลดขึ้น Production (`9ca1212`) 🚀

- **ไฟล์ที่อัปเดต:** `frontend/src/pages/DashboardPage.tsx`, `frontend/src/lib/translations.ts`
- **รายละเอียด:**
  - เพิ่มคีย์แปลภาษา TH/EN 10 ตัว (`dashUrgent*`, `dashPdfPreparedBy`, `dashPdfReviewedBy`) แทนข้อความเงื่อนไขแบบ hardcode
  - เปลี่ยนการ์ด KPI จาก `<div role="button">` เป็น `<button type="button">` แท้ พร้อม `focus-visible:ring-2` และ `motion-reduce:transition-none`
  - เปลี่ยนสี hardcode (`bg-[#0B192C]`) เป็น Design Token (`bg-marine-navy` / `hover:bg-marine-deep`), เพิ่ม `aria-label`, `role="alert"` และปรับ Skeleton ตารางประวัติให้ตรง 7 คอลัมน์
- **สถานะ:** ผ่าน `tsc && vite build` (0 errors) และ Push ขึ้นทั้ง `origin/main` + `cirrus/main` (`e8e02ab..9ca1212`) + Vercel Auto-Deploy เรียบร้อยแล้ว

---

## 2. ตั้งค่าสลับ Proxy เชื่อมเครื่อง Local Backend (`192.168.1.13:3000`) 🔌

- **ไฟล์ที่อัปเดต:** `frontend/vite.config.ts` และ `frontend/.env.local` (gitignored)
- **รายละเอียด:**
  - ปรับ `vite.config.ts` ให้อ่านค่า `VITE_API_PROXY_TARGET` จาก `.env.local` ก่อน (ค่าเริ่มต้นยังคงเป็น `https://api.cirrusmarine.site`) พร้อมพิมพ์ log แสดงปลายทางตอนรัน `npm run dev`
  - ตั้งค่า `VITE_API_PROXY_TARGET=http://192.168.1.13:3000` ใน `frontend/.env.local` เพื่อทดสอบ API ใหม่บนเครื่องทีม Backend โดยไม่กระทบ `vercel.json` หรือเว็บ Production
  - ทดสอบยืนยัน Response Header ตรงกันระหว่าง `localhost:5173` และ `192.168.1.13:3000` (100% ตรงเครื่อง Local Backend)

---

## 3. ตรวจรับโครงสร้าง DB & API Contract ใหม่ของซัพพลายเออร์ 🗄️

- **ตารางใหม่ฝั่ง Database (ยืนยันจาก SQL ทีม Backend):**
  - `procurement.supplier_bank_accounts` (`1 : N`) — 1 ซัพพลายเออร์เก็บได้หลายบัญชีธนาคาร (`bank_name`, `bank_account_name NOT NULL`, `bank_account_number NOT NULL`)
  - `procurement.supplier_brands` (`M : N`) — เชื่อมซัพพลายเออร์กับแบรนด์ (`UNIQUE (supplier_id, brand_id)`)
  - ตัด `company_id` ออกจากซัพพลายเออร์ตามข้อสรุปล่าสุด (เนื่องจากซัพ 1 เจ้าขายให้ได้หลายบริษัทในเครือ `A / M / S`)
- **API Contract ที่ทดสอบยืนยันบน `192.168.1.13:3000`:**
  - `GET /procurement/suppliers` และ `GET /procurement/suppliers/:id` เพิ่มจาก 19 → **21 ฟิลด์** (`bankAccounts`, `brandIds`)
  - `POST / PATCH /procurement/suppliers` รองรับ `bankAccounts: [{ bankName?, bankAccountName, bankAccountNumber }]` และ `brandIds: uuid[]`
- **การตรวจสอบอื่นๆ:**
  - ยืนยันสูตร `stockCode` ฝั่ง PostgreSQL Trigger ใช้ตัวอักษรเดี่ยว `A / M / S` จาก `core.companies.barcode_letter` มาตั้งแต่ต้น ไม่ได้รับผลกระทบจากการปรับการแสดงผลฝั่งหน้าบ้าน

---

## 4. พัฒนา UI ซัพพลายเออร์: หลายบัญชีธนาคาร + ผูกแบรนด์ + Drill-down สินค้า 🚚

- **ไฟล์ที่พัฒนา (พร้อมทดสอบบนเครื่อง Local แล้ว — รอ Backend ขึ้น Production ก่อน Push):**
  - `frontend/src/types.ts` & `frontend/src/lib/api.ts`: เพิ่ม `SupplierBankAccount`, `mapSupplierRecord`, และ `serializeSupplierBankAccounts` (ตัดฟิลด์ส่วนเกินให้ผ่าน `forbidNonWhitelisted` ของ NestJS)
  - `frontend/src/components/MasterDataModal.tsx`:
    - **บัญชีธนาคาร (หลายบัญชี):** เพิ่ม/ลบแถวบัญชีธนาคารใน Sub-Modal ได้ไม่จำกัด พร้อม Validation ชื่อบัญชีและเลขบัญชี
    - **ปรับปรุง Layout ตามฟีดแบ็ก:** ขยาย Sub-Modal เป็น `max-w-2xl`, จัดช่อง `ชื่อบัญชี *` กว้างเต็ม 100% แถวบน (รองรับชื่อบริษัทยาวๆ), แถวล่างแบ่ง 2 คอลัมน์ 50/50 สำหรับ `ชื่อธนาคาร` + `เลขที่บัญชี *` และแสดงผลในการ์ดซัพพลายเออร์เป็นแถวเต็มตัดบรรทัดได้สวย
    - **แบรนด์ที่ดูแล (Multi-select):** ช่องค้นหาแบรนด์ + ติ๊กเลือกได้หลายแบรนด์ พร้อมป้าย Tag ที่กดลบได้ทันที
    - **ค้นหาซัพพลายเออร์ได้จากชื่อแบรนด์และเลขบัญชี**
  - `frontend/src/pages/ProductsPage.tsx`: เชื่อม `onFilterByBrand` ให้ **คลิกป้ายแบรนด์บนการ์ดซัพพลายเออร์แล้วปิดหน้าต่าง Master Data + กรองดูสินค้าของแบรนด์นั้นในคลังได้ทันที** (`ซัพพลายเออร์ → แบรนด์ → สินค้า`)

---

## ✅ ผลการตรวจสอบและงานที่รอดำเนินการต่อ

| รายการตรวจสอบ | ผลลัพธ์ |
|---|---|
| `npx tsc --noEmit` (TypeScript Strict) | ✅ ผ่าน 0 errors |
| `npm run build` (Vite Production Build) | ✅ ผ่านสมบูรณ์ (`built in 13.13s`) |
| Commit `9ca1212` (Dashboard Polish) บน GitHub + Vercel | ✅ อัปเดตครบทั้ง `origin` & `cirrus` |
| ฟีเจอร์ Supplier (`bankAccounts` + `brandIds` + Drill-down) | 🟡 พร้อมบนเครื่อง Local (รอทดสอบครบ + รอ Backend ขึ้น Production ก่อน Push) |

**งานที่รอดำเนินการต่อ:**
1. ทดสอบบันทึก/แก้ไข `bankAccounts` & `brandIds` และการคลิก Drill-down บนเครื่องพี่ (`192.168.1.13:3000`) ให้ครบเคส
2. เมื่อฝั่ง Backend deploy โค้ด Supplier ชุดนี้ขึ้น Production (`api.cirrusmarine.site`) แล้ว → commit & push ขึ้น GitHub (`origin` + `cirrus`) เพื่อขึ้น Vercel
3. ติดตามการตั้งค่า `SMTP_PASSWORD` ใน Production `.env` สำหรับระบบแจ้งเตือนสต็อกต่ำทางอีเมล
