# รายงานสรุปการอัปเดตและพัฒนาประจำวัน
**วันที่:** 8 ธันวาคม 2026  
**โปรเจกต์:** ระบบจัดการสต็อกและคลังสินค้า Cirrus Marine (CIRRUS MARINE Stock System)  
**ผู้พัฒนา:** Antigravity AI Assistant & Engineering Team  

---

## 📋 ภาพรวมสรุปผลงานในวันนี้

วันนี้ปิดงานสำคัญครบหลายด้านทั้งด้าน **Performance**, **ฟีเจอร์นโยบายการคืน `container_only`**, **ศูนย์จัดการแจ้งเตือนสต็อกต่ำทางอีเมล (`v234`)**, **การแปลภาษา TH ↔ EN ครบ 100%**, **Print Layout 1 หน้า A4**, และ **Micro-Animation** โดยผ่านการทดสอบจริงกับ Production Cloud API (`api.cirrusmarine.site`) และซิงก์โค้ดขึ้นทั้ง 2 repository (`origin` + `cirrus`) เรียบร้อยแล้ว

```mermaid
flowchart TD
    Root["อัปเดตประจำวัน 8 ธ.ค. 2026<br/>(Performance, container_only, Low-Stock Email UI, 100% i18n & Print/UI Polish)"]
    Root --> M1["1. แก้ปัญหา N+1 Polling & แปล Error DB Trigger (20998df)"]
    Root --> M2["2. จัด Print Dashboard พอดี 1 หน้า A4 แนวนอน (a2a21b6)"]
    Root --> M3["3. เชื่อม container_only & อัปเกรด AlertsPage v234 (0af9889)"]
    Root --> M4["4. แปลภาษา TH/EN 100% & Micro-Animation 4 จุด (0af9889)"]

    M1 --> M1A["Immutable Cache เอกสารที่อนุมัติแล้ว + 45s TTL + หยุด poll ตอนพับแท็บ (ลดโหลด ~98%)"]
    M1 --> M1B["แปล Error 400 จาก DB Trigger + รองรับสิทธิ์ inventory.update + Login a11y"]

    M2 --> M2A["กระชับระยะ print + print-avoid-break + ช่องเซ็นปากกาลงพอดี 1 หน้า"]

    M3 --> M3A["container_only: คืนส่วนที่เหลือครั้งเดียวปิดใบเบิก + บวกสต็อกกลับ + auto-reject cleanup"]
    M3 --> M3B["AlertsPage: ตั้งค่ารอบส่ง + เพิ่ม/ลบ/เปิด-ปิดอีเมลผู้รับ + ดูสินค้าสต็อกต่ำ + Log แสดงสินค้าจริง"]

    M4 --> M4A["แปล Smart Alerts กระดิ่งแจ้งเตือน, label Company, และ Lot Error ครบ TH/EN"]
    M4 --> M4B["Toast Progress Bar + การ์ด 4 ช่อง hover/press + Bell pop-open + กราฟแท่ง rise"]
```

---

## 1. ปรับปรุง Performance & Error Handling (`20998df`) ⚡

- **แก้ปัญหา Background Polling ยิงถี่เกินไป (`ISS-02`):**
  - **`api.ts`**: เพิ่ม **Immutable Detail Cache** (`approvedRequisitionDetailCache`, `approvedReturnDetailCache`) สำหรับเอกสารที่อนุมัติแล้ว (ไม่ต้องยิง N+1 ดึงซ้ำทุก 30 วินาที), เพิ่ม **45-second TTL + In-Flight Deduplication** ใน `getPendingRequisitions()`, และ invalidate cache ทันทีหลังเบิก/คืน/อนุมัติ/ปฏิเสธ + ล้างแคชตอน Logout
  - **`NotificationBell.tsx`**: ปรับรอบ polling เป็น 60 วินาที, หยุด poll เมื่อแท็บถูกพับ (`document.hidden`), และรีเฟรชอัตโนมัติเมื่อสลับกลับมาเปิดแท็บ → **ลดปริมาณ API Request ลง ~98%** (จาก ~996 ครั้ง/3 นาที เหลือ < 15 ครั้ง)
- **แปลข้อความ Error 400 จาก DB Trigger (`api.ts`):** เพิ่ม `translateBackendError()` แปลข้อความปฏิเสธจาก PostgreSQL Trigger (หมดอายุ 24 ชม., คืนได้เฉพาะใบเบิกตนเอง, คืนเกินยอดเบิก, ปิดภาระคืนเฉพาะภาชนะแล้ว) เป็นภาษาไทยที่อ่านเข้าใจง่าย
- **ปรับสิทธิ์ & Accessibility:**
  - **`ProductsPage.tsx`**: ปรับปุ่ม `+ เพิ่มสินค้าใหม่` ให้รองรับ `inventory.update` ตรงตามสเปก Backend (`POST /inventory/items`)
  - **`LoginPage.tsx`**: เพิ่ม `id`, `name`, `htmlFor`, `autoComplete="username"` และ `autoComplete="current-password"` (`ISS-04`)

---

## 2. ปรับ Dashboard Print Layout ให้ลงพอดี 1 หน้า A4 แนวนอน (`a2a21b6`) 🖨️

- **`DashboardPage.tsx`**: ปรับระยะ `print:` ของ Header, ความสูงกราฟแท่ง (`print:h-28`), และเพิ่ม `print-avoid-break` + ช่องว่างเหนือเส้นเซ็น (`w-36 h-5 mt-4 pt-3`) เพื่อให้รายงานสรุปภาพรวมพร้อมลายเซ็นลงพอดี **1 หน้า A4 แนวนอน** ไม่ล้นไปหน้า 2
- **`index.css`**: เพิ่ม `animation: none !important; transition: none !important;` ใน `@media print` ป้องกันกราฟแท่งค้างกลางอนิเมชั่นตอนกด Print ทันที

---

## 3. เชื่อมต่อนโยบายการคืน `container_only` รุ่นล่าสุด (`0af9889`) 🟣

จากการทดสอบจริงกับ Production API ยืนยันพฤติกรรม Trigger ใหม่ของฝั่ง Backend แล้ว:
- **กติกาการทำงานจริง (`container_only`):** เบิกสินค้า (เช่น `3 L`) → ใช้จริงบางส่วน (`1 L`) → คืนส่วนที่เหลือ (`2 L`, สภาพดี) → **บวกสต็อกกลับ `+2 L` และปิดใบเบิกจบในครั้งเดียว (`settled`)** ไม่ค้างยอดและไม่ยอมให้คืนซ้ำรอบ 2
- **ไฟล์ที่อัปเดต:** `types.ts`, `translations.ts`, `AddProductModal.tsx`, `EditProductModal.tsx`, `ProductsPage.tsx`, `IssueStockModal.tsx`, `ReturnStockModal.tsx`, `api.ts`
  - เพิ่มตัวเลือก **`🟣 คืนเฉพาะภาชนะ (Container Only)`** และป้ายสีม่วงครบทุกหน้า
  - ปรับ `getPendingRequisitions()` และ `ReturnStockModal` ให้ถือว่า `container_only` ที่คืนและอนุมัติแล้ว (`returned > 0`) ปิดยอดเรียบร้อย (`remaining = 0`)
  - เพิ่ม **Auto-Reject Cleanup** ใน `recordReturn()` หากการอนุมัติใบคืนไม่ผ่าน จะสั่ง `reject` ใบคืนที่เพิ่งสร้างทิ้งอัตโนมัติ ไม่ทิ้งใบ `pending` ค้างในหน้าคำขอ

---

## 4. อัปเกรดศูนย์จัดการแจ้งเตือนสต็อกต่ำทางอีเมล `v234` (`0af9889`) 📧

หลังเปิดสิทธิ์ **`inventory.alerts.manage`** ให้ Role `Admin` บน Production และตรวจสอบ DTO จริงครบทุกเส้น:
- **`AlertsPage.tsx` + `api.ts` + `types.ts`:**
  - **แผงตั้งค่ารอบแจ้งเตือนอัตโนมัติ (`PATCH /settings`):** สวิตช์เปิด/ปิด (`isEnabled`), ตั้งรอบเวลา (`minute` / `hour` / `day`), แสดง `Asia/Bangkok` + `lastRunAt` / `nextRunAt`
  - **แผงจัดการอีเมลผู้รับ (`POST / PATCH / DELETE /recipients`):** เพิ่มอีเมลพนักงาน, กดเปิด/ปิดรับเมลรายคน, และลบรายชื่อได้จากหน้าเว็บ
  - **แผงดูรายการสินค้าเข้าเกณฑ์สต็อกต่ำตอนนี้ (`GET /items`)** และ **ตารางประวัติการส่ง (`GET /logs`)** ที่เชื่อม `itemId` กับ `/inventory/items` + `/inventory/stock-balances` แสดงรหัสสินค้า, ชื่อสินค้า, คงเหลือ, จุดสั่งซื้อ, ประเภทการส่ง (`ส่งด้วยมือ`/`อัตโนมัติ`), และ `lastError` ชัดเจน
- **ผลการทดสอบจริงบน Production:** ฝั่งหน้าบ้าน + API + การบันทึก Log ทำงานครบ 100% — เหลือเพียงฝั่ง Production Server ตั้งค่า **`SMTP_PASSWORD`** ใน `.env` (`Missing required SMTP configuration: SMTP_PASSWORD is not set.`) ก็จะส่งอีเมลออกได้ทันที

---

## 5. เก็บตกแปลภาษา TH ↔ EN ครบ 100% & Micro-Animation 4 จุด (`0af9889`) ✨

- **แปลภาษาครบ 100%:** แปล Smart Alerts ในกระดิ่งแจ้งเตือนครบทั้ง 8 แบบ (`api.ts`), label `Company` ใน `AddProductModal` / `EditProductModal`, และข้อความ Error แก้ไข Lot ใน `ProductsPage`
- **Micro-Animation 4 จุด (รองรับ `prefers-reduced-motion`):**
  1. **Toast แจ้งเตือน (`ToastContext.tsx`):** สไลด์เข้านุ่มๆ (`animate-toast-in`) + แถบ Progress Bar นับถอยหลังก่อนปิด
  2. **การ์ดปฏิบัติการด่วน 4 ช่อง (`ProductsPage.tsx`):** ยกตัวเบาๆ (`hover:-translate-y-0.5`), ไอคอนขยายนิดๆ, และยุบตัวตอนกด (`active:scale-[0.98]`)
  3. **Dropdown กระดิ่งแจ้งเตือน (`NotificationBell.tsx`):** ขยายตัวจากมุมขวาบน (`origin-top-right animate-scale-up`)
  4. **กราฟแท่ง Dashboard (`DashboardPage.tsx`):** แท่งกราฟยืดขึ้นไล่จังหวะจากฐาน (`animate-bar-rise`)

---

## 6. ผลการตรวจสอบ Build & สถานะงานถัดไป ✅

- **Build & TypeScript:** `npx tsc --noEmit` ผ่าน **`0 errors`**, `npm run build` สำเร็จ **2,163 modules**
- **GitHub Sync (`origin/main` + `cirrus/main`):** `20998df` → `a2a21b6` → `0af9889`
- **งานคงเหลือหลักก่อน Go-Live:**
  1. ให้ฝั่ง Backend เติม **`SMTP_PASSWORD`** บน Production แล้วทดสอบรับอีเมลแจ้งเตือนสต็อกต่ำจริง
  2. ฝากฝั่ง Backend ตรวจ **Persistent Storage รูปภาพ (`/inventory/uploads`)** และเพิ่ม **Permission Guard** ให้ปุ่ม Approve/Reject ใบเบิก–ใบคืน
  3. ทดสอบ UAT แยกตาม Role จริง (`Technician`, `Stock/Store`, `Manager`) และเคส Maker–Checker ใบปรับยอด 2 บัญชี
