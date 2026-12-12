# รายงานสรุปการอัปเดตและพัฒนาประจำวัน
**วันที่:** 12 ธันวาคม 2026  
**โปรเจกต์:** ระบบจัดการสต็อกและคลังสินค้า Cirrus Marine (CIRRUS MARINE Stock System)  
**ผู้พัฒนา:** Antigravity AI Assistant & Engineering Team  

---

## 📋 ภาพรวมสรุปผลงานในวันนี้

วันนี้เป็นวัน **อบรมและสอนการใช้งานระบบจริงให้พนักงาน** ควบคู่กับการปรับปรุงระบบตามฟีดแบ็กจากผู้ใช้งานจริงทันทีในวันเดียวกัน ได้แก่: (1) **จัดทำคู่มือการใช้งานฉบับสมบูรณ์เป็นไฟล์ Microsoft Word (`.docx`) 12 บท**, (2) **คุมมาตรฐานตัวย่อใน Master Data (`UPPERCASE` + แบรนด์ 3 ตัวอักษร `A–Z`)**, (3) **ปรับตัวย่อบริษัทเป็นตัวอักษรเดียว `A / M / S`**, (4) **แก้การแสดงชื่อผู้ทำรายการในตารางประวัติเคลื่อนไหวหน้า Dashboard**, และ (5) **ขยายตัวกรองหน้าสินค้าและสต็อกเป็น 6 มิติละเอียด** โดยทุกการแก้ไขผ่าน `tsc && vite build` แบบ 0 error และซิงก์ขึ้นทั้ง 2 repository (`origin` + `cirrus`) + Vercel Auto-Deploy เรียบร้อยแล้ว

```mermaid
flowchart TD
    Root["อัปเดตประจำวัน 12 ธ.ค. 2026<br/>(User Manual .docx, Master Data Rules, Company A/M/S & 6-Dimension Filters)"]
    Root --> M1["1. จัดทำคู่มือการใช้งาน Word (.docx) 12 บท"]
    Root --> M2["2. มาตรฐานตัวย่อ Master Data (6f04d96)"]
    Root --> M3["3. ตัวย่อบริษัทตัวอักษรเดียว A / M / S (b97360e)"]
    Root --> M4["4. ชื่อผู้ทำรายการ Dashboard & ตัวกรองสินค้า 6 มิติ (096e933)"]

    M1 --> M1A["สร้าง Cirrus_Marine_Stock_System_User_Manual_TH.docx พร้อมหน้าปก สารบัญ ตาราง และ FAQ"]

    M2 --> M2A["Auto-Uppercase ตัวย่อครบทุกแท็บ (แบรนด์/หมวดหมู่/หน่วยนับ/ซัพพลายเออร์)"]
    M2 --> M2B["ล็อกตัวย่อแบรนด์เป็นตัวอักษรอังกฤษ A-Z 3 ตัวเท่านั้น (ห้ามตัวเลข)"]

    M3 --> M3A["แปลง CA -> A, CM -> M, CS -> S ตรงกับสูตรสร้าง stockCode ของ DB Trigger"]

    M4 --> M4A["เพิ่ม fallback ชื่อผู้ทำรายการ (actorNickname / lot receiver / current user)"]
    M4 --> M4B["ขยาย FilterToolbar หน้าสินค้าเป็น 6 มิติ (+ หมวดหมู่, แบรนด์, นโยบายการคืน) เชื่อม Excel"]
```

---

## 1. จัดทำคู่มือการใช้งานระบบฉบับ Word (`.docx`) สำหรับอบรมพนักงาน 📘

- สร้างเอกสาร **`docs/manual/Cirrus_Marine_Stock_System_User_Manual_TH.docx`** ครบทั้ง **12 บท** (ตรวจสอบโครงสร้าง OpenXML สมบูรณ์ 100% เปิดได้ทั้ง Microsoft Word และ Google Docs)
- ครอบคลุมเนื้อหาตั้งแต่การ Login, สิทธิ์ RBAC, Dashboard + Export Excel/PDF, คลังสินค้า, Master Data (รวม Suppliers CRUD), รับเข้า, เบิกจ่าย, นโยบายการคืน 4 ประเภท + สภาพ 3 แบบ + กฎ Maker-Checker, ขายสินค้า, ศูนย์อนุมัติคำขอฯ, ของชำรุด, ปรับยอด/ประวัติเคลื่อนไหว, แจ้งเตือนสต็อกต่ำ และตาราง FAQ แก้ปัญหาเบื้องต้น

---

## 2. มาตรฐานตัวย่อในหน้าจัดการข้อมูลหลัก (`6f04d96`) 🔠

- **`MasterDataModal.tsx` & `api.ts`**:
  - ปรับช่องกรอกตัวย่อ (`Abbreviation`) ทุกแท็บ (**แบรนด์**, **หมวดหมู่ + รหัส**, **หน่วยนับ**, **ซัพพลายเออร์**) ให้แปลงเป็น **ตัวพิมพ์ใหญ่ (`UPPERCASE`)** อัตโนมัติทั้งขณะพิมพ์และตอนส่งเข้า API (ทั้งเพิ่มใหม่และแก้ไข)
  - ล็อกช่องตัวย่อของ **แบรนด์ (Brands)** ให้กรอกได้เฉพาะ **ตัวอักษรภาษาอังกฤษ `A–Z` 3 ตัวอักษรเท่านั้น ห้ามมีตัวเลข** (`maxLength={3}` + ตรวจ regex `/^[A-Z]{3}$/` ทั้งเพิ่มและแก้ไข) เพื่อให้ตรงกับสูตรสร้าง `stockCode` ของ PostgreSQL Trigger (`UPPER(brand_abbr) || category_code || UPPER(company_letter) || RIGHT(part_code, 5)`)

---

## 3. ปรับตัวย่อบริษัทเป็นตัวอักษรเดียว `A / M / S` (`b97360e`) 🏢

- ตามฟีดแบ็กจากการสอนใช้งานจริง เพิ่มฟังก์ชัน `toCompanyShortCode()` ใน **`api.ts`** และอัปเดต **`AddProductModal.tsx`** กับ **`ProductsPage.tsx`**
- แสดงรหัสย่อบริษัทเป็น **`A`** (Cirrus Air Conditioning), **`M`** (Cirrus Marine), และ **`S`** (Cirrus Marine Services) ตรงกับอักษรประจำบริษัทใน `stockCode` ครบทั้ง Dropdown เพิ่ม/แก้ไขสินค้า, ตัวกรองบริษัท, และป้ายบริษัทในตาราง

---

## 4. แก้ชื่อผู้ทำรายการหน้า Dashboard & ขยายตัวกรองหน้าสินค้าเป็น 6 มิติ (`096e933`) 🔍

- **แก้คอลัมน์ "ผู้ทำรายการ" ในประวัติเคลื่อนไหว (`api.ts` → `enrichLedgerEntries()`):**
  - เพิ่มลำดับ fallback: `actorName / actorNickname` → `lot.receiverName / receiverNickname` → ผู้ใช้ที่ล็อกอินอยู่ (`cachedCurrentUser`)
  - *(ฝากตามฝั่ง Backend เพิ่ม `actorNickname` ใน `GET /inventory/stock-ledger` เพื่อให้ชื่อบัญชีอื่นที่ไม่ใช่ผู้ใช้ปัจจุบันแสดงครบด้วย)*
- **ขยายตัวกรองหน้าสินค้าและสต็อก (`ProductsPage.tsx` + `api.ts`):**
  - เพิ่มตัวกรองใน `FilterToolbar` จาก 3 มิติ → **6 มิติละเอียด**: สถานะสต็อก, **นโยบายการคืน**, สถานะสินค้า, **หมวดหมู่สินค้า**, **ยี่ห้อ/แบรนด์**, และบริษัท
  - เชื่อมตัวกรองทั้ง 6 มิติเข้ากับปุ่ม **ส่งออก Excel (`downloadStockExcel`)** ให้ส่งออกเฉพาะรายการที่ตรงตามเงื่อนไขที่กรองอยู่

---

## ✅ ผลการตรวจสอบและงานที่รอดำเนินการต่อ

| รายการตรวจสอบ | ผลลัพธ์ |
|---|---|
| `npx tsc --noEmit` (TypeScript Strict) | ✅ ผ่าน 0 errors |
| `npm run build` (Vite Production Build) | ✅ ผ่านสมบูรณ์ |
| Vercel Production Deployment | ✅ Auto-Deploy อัปเดตเป็นเวอร์ชันล่าสุดแล้ว |
| ซิงก์ Git (`origin/main` & `cirrus/main`) | ✅ อัปเดตครบทั้ง 2 repositories |

**งานที่รอฝั่ง Backend / วางแผนต่อยอด:**
1. รัน Migration ซัพพลายเออร์ (บัญชีธนาคาร + `companyId` + `supplier_brands`) ตาม `docs/supplier-crud-backend-spec.md`
2. ตั้งค่า `SMTP_PASSWORD` ใน Production `.env` เพื่อทดสอบส่งอีเมลแจ้งเตือนสต็อกต่ำจริง
3. เพิ่ม `actorNickname` ใน `GET /inventory/stock-ledger`
4. *(ฝั่งหน้าบ้านต่อยอด)* ทำ Code-Splitting (`React.lazy`) ลดขนาด bundle JS บน Vercel และติดป้าย `WO` / คัดลอกเลขเอกสารในหน้าศูนย์อนุมัติคำขอฯ
