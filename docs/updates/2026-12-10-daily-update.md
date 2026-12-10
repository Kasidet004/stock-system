# รายงานสรุปการอัปเดตและพัฒนาประจำวัน
**วันที่:** 10 ธันวาคม 2026  
**โปรเจกต์:** ระบบจัดการสต็อกและคลังสินค้า Cirrus Marine (CIRRUS MARINE Stock System)  
**ผู้พัฒนา:** Antigravity AI Assistant & Engineering Team  

---

## 📋 ภาพรวมสรุปผลงานในวันนี้

วันนี้ปิดงานสำคัญครบ **4 เรื่องหลัก**: (1) **Deploy ระบบ Frontend ขึ้น Vercel ใช้งานจริงสำเร็จ**, (2) **ออกแบบและร่างสเปก Database/API สำหรับ Supplier Master Data**, (3) **เชื่อมต่อฟิลด์ชื่อเล่น (`Nickname`) จากอัปเดตฝั่ง Backend** แก้ปัญหาผู้ทำรายการขึ้น `-`, และ (4) **พัฒนาแท็บ CRUD ซัพพลายเออร์ในหน้าจัดการข้อมูลหลัก (`MasterDataModal`)** เชื่อมครบทุก Endpoint ที่มีบน Production โดยผ่าน `tsc && vite build` แบบ 0 error และซิงก์ขึ้นทั้ง 2 repository (`origin` + `cirrus`) เรียบร้อยแล้ว

```mermaid
flowchart TD
    Root["อัปเดตประจำวัน 10 ธ.ค. 2026<br/>(Vercel Deploy, Supplier Spec & CRUD, User Nickname Fallback)"]
    Root --> M1["1. เตรียมความพร้อม & Deploy ขึ้น Vercel (b32d8a3, 8b912f1)"]
    Root --> M2["2. ร่างสเปก Supplier DB & API ส่งทีม Backend (b32d8a3)"]
    Root --> M3["3. เชื่อมฟิลด์ชื่อเล่น Nickname แทน '-' (f375727)"]
    Root --> M4["4. สร้างแท็บ CRUD ซัพพลายเออร์ใน MasterDataModal (3b3ce05)"]

    M1 --> M1A["เพิ่ม frontend/vercel.json (Proxy /api/* -> api.cirrusmarine.site + SPA fallback)"]
    M1 --> M1B["แก้ vite.config.ts เป็น ESM-safe '@': '/src' และ Deploy ขึ้น Vercel สำเร็จ"]

    M2 --> M2A["เช็ก /procurement/suppliers (19 คอลัมน์ + 6 สิทธิ์ procurement.*)"]
    M2 --> M2B["จัดทำ docs/supplier-crud-backend-spec.md (ธนาคาร + companyId + supplier_brands)"]

    M3 --> M3A["ตรวจพบฟิลด์ใหม่ requestedByNickname / returnedByNickname / reviewedByNickname"]
    M3 --> M3B["เพิ่ม formatUserDisplayName() แสดง Chokun / James / Owen ครบทุกหน้า"]

    M4 --> M4A["เชื่อมครบ GET / POST / PATCH / DELETE /procurement/suppliers"]
    M4 --> M4B["ล็อกสิทธิ์ RBAC + ค้นหา/กรองสถานะ + พร้อมแสดงธนาคาร/บริษัท/แบรนด์เมื่อ Backend พร้อม"]
```

---

## 1. Deploy ขึ้น Vercel ใช้งานจริงสำเร็จ (`b32d8a3`, `8b912f1`) 🚀

- **สร้าง `frontend/vercel.json`:** ตั้งค่า Rewrite Proxy `/api/:path*` → `https://api.cirrusmarine.site/api/:path*` และ SPA fallback `/(.*)` → `/index.html` ทำให้ใช้งานบน Vercel ได้โดยไม่ติดปัญหา CORS และรองรับการดึงรูปภาพ/รีเฟรชหน้าเว็บได้ครบถ้วน
- **ปรับ `frontend/vite.config.ts`:** เปลี่ยน path alias จาก `path.resolve(__dirname, './src')` เป็น `'@': '/src'` (ESM-safe, ไม่ต้องพึ่ง `@types/node` และไม่มีขีดแดงใน IDE)
- **Deploy ขึ้น Vercel สำเร็จ** (Single Project, `Root Directory = frontend`, `Framework = Vite`) พร้อมเชื่อม Auto-Deploy จาก GitHub `main`

---

## 2. ออกแบบและจัดทำสเปก Supplier Master Data (`b32d8a3`) 📄

- ตรวจสอบโครงสร้างตาราง `procurement.suppliers` และ `inventory.brands` บน Production API พบว่า `/procurement/suppliers` มี Endpoint CRUD และสิทธิ์ `procurement.*` ครบแล้ว แต่ยังขาด 3 ส่วนตามที่ประชุมกับผู้บริหาร
- จัดทำเอกสาร **`docs/supplier-crud-backend-spec.md`** ส่งต่อทีม Backend ประกอบด้วย:
  - แผนภาพ ER เชื่อมโยงทั้งห่วงโซ่: **`Company (1:N) → Supplier (M:N) → Brand (1:N) → Items`**
  - SQL Migration ตัวอย่างแบบ Additive: เพิ่ม `company_id`, `bank_name`, `bank_account_name`, `bank_account_number` ใน `procurement.suppliers` และสร้างตารางเชื่อมกลาง `procurement.supplier_brands`
  - API Contract ครบทุกเมธอด (`GET / POST / PATCH / DELETE`)

---

## 3. เชื่อมฟิลด์ชื่อเล่น (`Nickname`) จากอัปเดต Backend รอบใหม่ (`f375727`) 👤

- จากการตรวจสอบ Production API รอบบ่าย พบว่า Backend เพิ่มฟิลด์ `requestedByNickname`, `returnedByNickname`, `reviewedByNickname` ในใบเบิกและใบคืน (แก้ปัญหาบัญชีที่ยังไม่ได้กรอกชื่อเต็ม เช่น `Chokun`, `James` แสดงเป็น `-`)
- เพิ่มฟังก์ชัน **`formatUserDisplayName(name, nickname)`** ใน **`frontend/src/lib/api.ts`** เชื่อมครบทุกจุด:
  - ตารางและหน้าต่างดูรายละเอียดใน **ศูนย์อนุมัติคำขอฯ (`RequestsPage`)**
  - ข้อความแจ้งเตือนใน **กระดิ่ง Smart Alerts (`NotificationBell`)**
  - Dropdown ใบเบิกค้างคืนใน **หน้าต่างรับคืนพัสดุ (`ReturnStockModal`)** และผู้อนุมัติใน **ใบปรับยอดสต็อก**

---

## 4. สร้างแท็บ CRUD ซัพพลายเออร์ในหน้าจัดการข้อมูลหลัก (`3b3ce05`) 🚚

- **API & Types (`types.ts`, `api.ts`):** เพิ่ม `getSuppliers()`, `createSupplier()`, `updateSupplier()`, `deleteSupplier()` เชื่อมครบทั้ง 5 Route ของ `/procurement/suppliers` (ยืนยันแล้วว่า `GET`, `GET /:id`, `POST`, `PATCH /:id`, `DELETE /:id` เปิดครบทุก Route บน Production)
- **UI แท็บ "ซัพพลายเออร์" ใน `MasterDataModal.tsx`:**
  - ล็อกสิทธิ์ RBAC ตาม `procurement.read`, `procurement.create`, `procurement.update`, `procurement.delete`
  - มีช่องค้นหา + ตัวกรองสถานะ (`เปิดใช้งาน` / `ปิดใช้งาน` / `ทั้งหมด`)
  - ฟอร์มเพิ่มและแก้ไขครบทุกฟิลด์ปัจจุบัน (`ชื่อ`, `ชื่อย่อ`, `ผู้ติดต่อ`, `อีเมล`, `เบอร์โทร`, `เลขผู้เสียภาษี`, `เงื่อนไขชำระเงิน`, `ที่อยู่`, `หมายเหตุ`, `สถานะ`) พร้อมปุ่มสลับเปิด-ปิดใช้งาน และปุ่มลบแบบยืนยัน 2 ขั้น
  - รองรับการแสดงผล **บัญชีธนาคาร, สังกัดบริษัท, และแบรนด์ที่ดูแล** ล่วงหน้าทันทีที่ฝั่ง Backend migrate เสร็จ

---

## ✅ ผลการตรวจสอบและงานที่รอดำเนินการต่อ

| รายการตรวจสอบ | ผลลัพธ์ |
|---|---|
| `npx tsc --noEmit` (TypeScript Strict) | ✅ ผ่าน 0 errors |
| `npm run build` (Vite Production Build) | ✅ ผ่านสมบูรณ์ |
| Vercel Production Deployment | ✅ Deploy สำเร็จและเชื่อม Auto-Deploy แล้ว |
| ซิงก์ Git (`origin/main` & `cirrus/main`) | ✅ อัปเดตครบทั้ง 2 repositories |

**งานที่รอฝั่ง Backend ดำเนินการต่อ:**
1. รัน Migration เพิ่มฟิลด์ **บัญชีธนาคาร + `company_id` + ตาราง `supplier_brands`** ตาม `docs/supplier-crud-backend-spec.md` → จากนั้นฝั่งหน้าบ้านจะเปิดช่องกรอก 3 ส่วนนี้และทำหน้า Drill-down (`บริษัท → ซัพพลายเออร์ → แบรนด์ → สินค้า`) ต่อทันที
2. ตั้งค่า `SMTP_PASSWORD` ใน Production `.env` เพื่อทดสอบส่งอีเมลแจ้งเตือนสต็อกต่ำจริง
3. สรุปแนวทาง Persistent Storage สำหรับไฟล์รูปภาพอัปโหลดเมื่อ redeploy
