# รายงานสรุปการอัปเดตและพัฒนาประจำวัน
**วันที่:** 3 ธันวาคม 2026  
**โปรเจกต์:** ระบบจัดการสต็อกและคลังสินค้า Cirrus Marine (CIRRUS MARINE Stock System)  
**ผู้พัฒนา:** Antigravity AI Assistant & Engineering Team  

---

## 📋 ภาพรวมสรุปผลงานในวันนี้

วันนี้เป็นวันสำคัญที่ **เชื่อมต่อฟีเจอร์ v231 (`isActive` + `reorderPoint` + Low Stock Dashboard) และกฎความปลอดภัย v229 (`stock_adjustments` RBAC + Self-Approval Protection) ของ Production Cloud API (`api.cirrusmarine.site`) ครบทุกหน้าจอ**, อุดรอยรั่ว Security ฝั่ง Frontend ครบทุกจุด, ปรับปรุง UI/UX (หน้าขาย, ตารางสินค้า, และอนิเมชั่นกระดิ่งแจ้งเตือน), **ยิงทดสอบจริงแบบ End-to-End ครบทุกกระบวนการบน Production Cloud API ผ่าน 25/25 (100%)**, พร้อมตั้งค่า **Private GitHub Repo องค์กร (`Cirrusmarinegroup/cirrus-stock-system`)** และรีเฟรช `README.md` ให้พร้อมนำเสนอ

```mermaid
flowchart TD
    Root["อัปเดตประจำวัน 3 ธ.ค. 2026<br/>(v231 Live, v229 RBAC, Security, Live E2E 25/25 & Org GitHub)"]
    Root --> M1["1. เปิดใช้งาน v231 (isActive & reorderPoint)"]
    Root --> M2["2. รองรับ v229 & Requests 24h Expiry"]
    Root --> M3["3. อุดรอยรั่ว Security ฝั่ง Frontend"]
    Root --> M4["4. ทดสอบ Live E2E (25/25 ผ่าน 100%)"]
    Root --> M5["5. UI กระดิ่งแจ้งเตือน, README & Org Repo"]

    M1 --> M1A["ปลดล็อกปุ่ม 🚫 ปิด/เปิดใช้งานสินค้า (Soft Delete) & สวิตช์ isActive"]
    M1 --> M1B["คำนวณ Low Stock บน Dashboard/ตาราง/กระดิ่งจาก reorderPoint จริง"]
    M1 --> M1C["ProductCombobox กรองเฉพาะสินค้า Active ในธุรกรรมใหม่"]

    M2 --> M2A["เช็กสิทธิ์ stock_adjustments.* + ปิดปุ่มอนุมัติใบตัวเอง"]
    M2 --> M2B["เช็กวันหมดอายุ 24 ชม. (expiresAt) ใน RequestsPage"]
    M2 --> M2C["ดึงใบเบิกค้างคืนทั้งหมดแบบแบ่ง Batch ทีละ 10 ไม่ตัดทิ้งที่ 25 ใบ"]

    M3 --> M3A["ตัด isAdmin wildcard ใน AuthContext & ล็อกสิทธิ์ RequestsPage"]
    M3 --> M3B["ลบ Hardcoded UUID, กัน Excel Formula Injection, เปิด Proxy TLS"]
    M3 --> M3C["ดัก 401 & กรอง path inventory/ ตอนโหลดรูปภาพ"]

    M4 --> M4A["ทดสอบจริงครบ: รับเข้า / เบิก / คืน / ขาย / ปรับยอด / v231"]
    M4 --> M4B["62-Case QA Suite ผ่าน 60/60 (100% ฝั่งเรา) + Live E2E ผ่าน 25/25"]

    M5 --> M5A["เพิ่มอนิเมชั่นกระดิ่งสั่นเด่นๆ + วงคลื่น Ping เมื่อมีแจ้งเตือน"]
    M5 --> M5B["ซิงก์ Private Repo องค์กร (cirrus-stock-system) + รีเฟรช README"]
```

---

## 1. เชื่อมต่อและเปิดใช้งาน v231 (`isActive` & `reorderPoint`) ครบทุกหน้าจอ 🎉

หลังจากฝั่ง Backend กลาง (`cirrus_backend-main`) deploy **v231** ขึ้น Production (`tableCount: 104`) ฝั่งหน้าเว็บได้เปิดใช้งานทันที:
- **`api.ts`**: อ่าน/ส่งฟิลด์ `isActive` และ `reorderPoint` จริงใน `searchProducts`, `getProductById`, `createProduct`, `updateProduct`, และเปิดใช้งาน `updateProductStatus` (`PATCH /inventory/items/:id`)
- **Dashboard & กระดิ่งแจ้งเตือน**: เปลี่ยนจากการใช้เกณฑ์คงที่ `≤ 5` มาคำนวณ **Low Stock จาก `available` (หักยอดจองแล้ว) `<= reorderPoint` รายสินค้าจริง** และตัดสินค้าที่ปิดใช้งาน (`isActive: false`) ออกจากการแจ้งเตือน
- **`ProductsPage.tsx` & `EditProductModal.tsx`**: ปลดล็อกปุ่ม 🚫 ปิด/เปิดใช้งานสินค้าและสวิตช์ `isActive`, แสดงค่าจุดสั่งซื้อจริงในตาราง, และเพิ่มบรรทัดย่อย **`พร้อมใช้ X · จอง Y`** ใต้ยอดคงเหลือรวมเมื่อสินค้ามียอดจองค้างอยู่
- **`ProductCombobox.tsx`**: กรองเฉพาะสินค้า `status: 'active'` ในหน้าทำธุรกรรมใหม่ (เบิก / รับเข้า / ขาย) และเปลี่ยนป้ายปุ่มจาก **"รีเฟรช"** เป็น **"เปลี่ยน"**

---

## 2. รองรับกฎความปลอดภัย v229 และปรับปรุง Workflow สำคัญ (`939ef72`) 🛡️

- **Stock Adjustments (`AdjustmentsPage.tsx`)**: อัปเดตให้ใช้สิทธิ์จริง `stock_adjustments.create` / `stock_adjustments.approve` และเพิ่ม **Self-Approval Protection** (ปิดปุ่มอนุมัติพร้อมแถบแจ้งเตือนนโยบายแยกหน้าที่หากผู้ใช้เป็นผู้สร้างใบนั้นเอง แต่ยังอนุญาตให้กดปฏิเสธ/ยกเลิกใบของตัวเองได้)
- **Requests Approval Center (`RequestsPage.tsx`)**: เพิ่มตัวเช็กวันหมดอายุ 24 ชม. (`expiresAt`) แสดงป้ายหมดอายุและซ่อนปุ่มอนุมัติ/ปฏิเสธเมื่อเลยกำหนด
- **Return Stock Lookup (`api.ts`)**: ยกเลิกการตัดข้อมูล `slice(0, 25)` ใน `getPendingRequisitions()` เปลี่ยนมาดึงรายละเอียดแบบ **Batch ทีละ 10 รายการ** เพื่อให้ใบเบิกเก่าที่ยังไม่คืนของไม่ตกหล่น
- **Sale Modal UI (`SaleStockModal.tsx`)**: จัดแถวรายการสินค้าใหม่เป็น 2 ชั้นสมดุลกัน (แถวบนเลือกสินค้า, แถวล่างเรียง `สต็อกพร้อมขาย / จำนวน / ราคาขาย / รวมเงิน` สูงเท่ากันทุกช่อง) พร้อมบล็อกคีย์ `-`/`+`/`e`/`E`

---

## 3. อุดรอยรั่ว Security ฝั่ง Frontend ครบทุกจุด 🔒

- **`AuthContext.tsx`**: ลบ `isAdmin` wildcard ออกจาก `hasPermission()` ให้เช็กสิทธิ์ตรงตาม `PermissionsService` ของ Backend กลาง 100%
- **`RequestsPage.tsx`**: เพิ่ม `useAuth()` เพื่อล็อกปุ่ม **อนุมัติ / ปฏิเสธ** เฉพาะผู้มีสิทธิ์อนุมัติเท่านั้น
- **`api.ts`**: ลบ Hardcoded fallback User UUID ใน `createProduct()`, เพิ่มการดัก `401` (หมดอายุเซสชัน) และจำกัดเฉพาะ path `inventory/` หรือ origin ที่เชื่อถือได้ใน `fetchInventoryImageUrl()`
- **`xlsxExport.ts`**: เพิ่ม `sanitizeExcelText()` ป้องกัน **Excel Formula Injection** (`=`, `+`, `-`, `@`) ในทุกเซลล์ข้อความ
- **`vite.config.ts`, `ErrorBoundary.tsx`, `ImageUploadField.tsx`**: เปิด `secure: true` ตรวจใบรับรอง HTTPS (โดยคง `host: '0.0.0.0'` สำหรับเทสผ่าน LAN), ซ่อน `error.message` ดิบใน production, และดักขนาดไฟล์รูปต้นฉบับเกิน 20 MB ก่อนเข้า canvas

---

## 4. ผลการทดสอบระบบ (Automated QA + Live Production Cloud E2E) ✅📊

1. **Frontend TypeScript & Production Build**: `npx tsc --noEmit` ผ่าน `0 error`, `vite build` สำเร็จ (2,162 modules)
2. **ชุดทดสอบระบบแบบละเอียด 62 Test Cases**: ผ่าน **60 / 60 (100% ของเคสฝั่งเรา, `0 FAIL`)**, เหลือ 2 กลุ่ม `PENDING API` (`docs/test-reports/stock-system-detailed-test-report-2026-12-03-final.xlsx`)
3. **ยิงทดสอบจริงบน Production Cloud API (`https://api.cirrusmarine.site/api/v1/ems`)**:
   - สร้างสินค้าทดสอบแยกเฉพาะกิจ 1 ตัว (`QALIVE955282`) เพื่อไม่กระทบสินค้าเดิม → ทดสอบครบ **25 Live E2E Cases** (Login, เพิ่ม/แก้สินค้า, ตั้ง `reorderPoint`, อัปโหลด/ดึงรูปด้วย JWT, รับเข้า Lot + แก้ Lot, เบิก + ดักเบิกเกิน, คืนบางส่วน + เช็กชื่อสินค้า, ขายราคาพิเศษ, จำลองคำขอ pending + ปฏิเสธคืนยอดจอง, ปรับยอด v229 + ยืนยัน 403 ห้ามอนุมัติเอง + ปฏิเสธคืนยอดจอง, Dashboard Low Stock v231, และปิด/เปิดใช้งาน) → **ผ่าน 25 / 25 (100%, `0 FAIL`)** และปิดใช้งานสินค้าทดสอบเก็บงานเรียบร้อย (`docs/test-reports/stock-system-LIVE-cloud-test-report-2026-12-03.xlsx`)

---

## 5. ปรับปรุง UI กระดิ่งแจ้งเตือน, GitHub องค์กร และเอกสาร `README.md` 🔔📚

- **อนิเมชั่นกระดิ่งแจ้งเตือน (`NotificationBell.tsx` & `index.css`)**:
  - เพิ่ม `@keyframes bell-ring` และคลาส `.animate-bell-ring` (สั่นสลับซ้าย-ขวาพร้อมขยายเล็กน้อยเป็นจังหวะทุก `1.8s` เมื่อมีแจ้งเตือนที่ยังไม่ได้อ่านและยังไม่เปิดเมนู) พร้อมรองรับ `prefers-reduced-motion: reduce`
  - ไฮไลต์ปุ่มกระดิ่งสีแดงอ่อน (`bg-rose-50/90 text-rose-600`) และเพิ่มวงคลื่นกระเพื่อม (`motion-safe:animate-ping`) รอบตัวเลข badge และหยุดอัตโนมัติทันทีเมื่อกดเปิดดูหรืออ่านครบ
- **ตั้งค่า Repository องค์กรบน GitHub**:
  - เชื่อมต่อ remote `cirrus` (`https://github.com/Cirrusmarinegroup/cirrus-stock-system.git` — **Private**) แยกคู่กับ `origin` (`Kasidet004/stock-system`) และ push ซิงก์โค้ด `main` ครบทั้ง 2 ที่
- **ปรับปรุง `README.md` ให้พร้อมแสดงบน GitHub (`e56e667`)**:
  - เพิ่ม Tech Stack Badges (`React 19`, `TypeScript Strict`, `Vite 6`, `Tailwind CSS 3`, `Cirrus EMS API v231 Live`), แผนภาพสถาปัตยกรรม Mermaid, ตารางฟีเจอร์ครบทุกโมดูล, คิว API ที่รอ (`v232`–`v234`), คู่มือ Quick Start ที่ปลอดภัย (ลบรหัสผ่านทดสอบเก่าออก), และลิงก์เอกสารแบบ relative ที่ใช้งานได้จริงบน GitHub

---

## 6. รายการที่ยังรอฝั่ง Backend กลาง (`cirrus_backend-main`) ตามแผนพี่ 📌

| คิว | รายการ | สถานะ |
|---|---|---|
| **`v232`** | `expectedReturnDate` ใน `inventory.requisitions` *(แนะนำขอพ่วง `borrowerName` + `note` กรณีคลังคีย์แทนช่าง)* | รอเริ่มดำเนินการ |
| **`v233`** | `PATCH /overview/notifications/:id/read` & `read-all` | รอเริ่มดำเนินการ |
| **`v234`** | `Low-Stock Email Alerts` (`GET / POST`) | รอเริ่มดำเนินการ |

---

## 7. รายการ Commit ที่อัปโหลดขึ้น GitHub วันนี้ (`main` — ซิงก์ทั้ง `origin` และ `cirrus`) 🚀

1. `9963798` — `fix(frontend): resolve return line part names from approved requisitions and add 2026-12-02 daily update`
2. `939ef72` — `fix(frontend): polish SaleStockModal/ProductCombobox, align v229 adjustment permissions, add 24h request expiry guard, and batch return lookup`
3. `6499efc` — `feat(frontend): enable v231 isActive/reorderPoint, harden frontend security, and add 2026-12-03 daily update`
4. `e56e667` — `docs: refresh README with current EMS Cloud API v231 architecture, features, and GitHub-ready links`
5. *(กำลังจะ Commit)* — เพิ่มอนิเมชั่นกระดิ่งแจ้งเตือน (`NotificationBell.tsx` + `index.css`) และอัปเดตรายงานประจำวันฉบับสมบูรณ์
