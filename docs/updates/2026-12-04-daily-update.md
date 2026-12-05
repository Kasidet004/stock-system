# รายงานสรุปการอัปเดตและพัฒนาประจำวัน
**วันที่:** 4 ธันวาคม 2026  
**โปรเจกต์:** ระบบจัดการสต็อกและคลังสินค้า Cirrus Marine (CIRRUS MARINE Stock System)  
**ผู้พัฒนา:** Antigravity AI Assistant & Engineering Team  

---

## 📋 ภาพรวมสรุปผลงานในวันนี้

วันนี้เชื่อมต่อ API ใหม่จาก Production Cloud API (`api.cirrusmarine.site`) ครบทั้ง **3 เวอร์ชันรวด (`v232` `expectedReturnDate`, `v233` Notification Read State, และ `v234` Low-Stock Email Alerts)** ทำให้ API ทุกตัวตามแผนออนไลน์และเชื่อมต่อครบ **100%**, แก้บั๊ก Timezone `UTC+7` / สถานะคืนครบ-บางส่วน / การกรองสินค้าปิดใช้งาน, ต่อยอด **Smart Alert ของยืมเกินกำหนดบนกระดิ่งและ Dashboard (`print:hidden`)**, ปรับหน้าคำขอเป็น **Modal กลางจอ + ขยายรูป Lightbox**, แก้ไขการส่งฟิลด์ `vesselName` ในหน้าขายตามรีวิวทีม Backend, สร้าง **Hero Banner SVG ขององค์กรใน `README.md`**, และแยก repo **`stock_backend`** ส่งให้ทีม Backend เรียบร้อย

```mermaid
flowchart TD
    Root["อัปเดตประจำวัน 4 ธ.ค. 2026<br/>(v232 + v233 + v234 Live ครบ 100%, Request Modal + Lightbox & Sales vesselName Fix)"]
    Root --> M1["1. เชื่อมต่อ v232 (expectedReturnDate) & Smart Alert ของยืมเกินกำหนด"]
    Root --> M2["2. ซ่อนสินค้าปิดใช้งานครบทุก Modal และ Ctrl+K"]
    Root --> M3["3. อัปเกรด RequestsPage Modal + คลิกขยายรูป Lightbox"]
    Root --> M4["4. เชื่อมต่อ v233 (Notification Read) & v234 (Low-Stock Email Alerts)"]
    Root --> M5["5. แก้ Sales vesselName, README Banner & แยก Repo stock_backend"]

    M1 --> M1A["ส่ง/อ่าน expectedReturnDate จริง + แก้บั๊ก Timezone UTC+7 และสถานะคืนครบ/บางส่วน"]
    M1 --> M1B["Smart Alert กระดิ่ง + แถบเตือนบน Dashboard (print:hidden) พร้อมปุ่มรับคืนทันที"]

    M2 --> M2A["กรอง isActive !== false ใน Issue / Sale / Receive Modal"]
    M2 --> M2B["ProductCombobox ดึงเฉพาะ Active อัตโนมัติ + Ctrl+K กรอง Active"]

    M3 --> M3A["เปลี่ยนรายละเอียดคำขอจากท้ายหน้าเป็น Modal กลางจอ + กด Esc ปิดได้"]
    M3 --> M3B["เพิ่ม Lightbox ขยายรูปเต็มจอใน AuthImage (previewable)"]

    M4 --> M4A["v233: PATCH /overview/notifications/:id/read & read-all ลง DB จริง"]
    M4 --> M4B["v234: ต่อครบ 6 เส้น /inventory/low-stock-alerts/* + เช็กสิทธิ์ inventory.alerts.manage"]

    M5 --> M5A["แก้ recordSale เลิกส่ง notes ทับ vesselName + เพิ่มช่องชื่อเรือแยกใน SaleStockModal"]
    M5 --> M5B["เพิ่ม SVG Hero Banner ธีม Cirrus Marine Group + แยก repo stock_backend"]
```

---

## 1. เชื่อมต่อ `v232` (`expectedReturnDate`) และแก้บั๊กวันที่/สถานะคืน (`e4a9f9e`) 📅

- **`api.ts`**:
  - ส่ง `expectedReturnDate` จริงเข้า `POST /inventory/requisitions`
  - เพิ่ม `parseCalendarDate()` และ `computeReturnDateStatus()` คำนวณ `isOverdue` / `daysDiff` จากวันที่ปฏิทินตามเวลาเครื่องโดยตรง
  - คำนวณข้อความสรุปหลังรับคืน (**"คืนตรงตามกำหนด"** / **"คืนล่าช้า X วัน"**)
- **`IssueStockModal.tsx` & `ReturnStockModal.tsx`**:
  - แก้บั๊ก **Timezone (`UTC+7`)** ที่เดิมแปลง `YYYY-MM-DD` ด้วย `.toISOString()` จนวันที่ถอยหลังไป 1 วัน เปลี่ยนมาส่งรูปแบบ `YYYY-MM-DD` ตรงๆ
  - แก้ป้ายแสดงวันในหน้าคืนให้ชัดเจน: **`(ครบกำหนดวันนี้)`** / **`(เหลือ X วัน)`** / **`(เกินกำหนด X วัน)`**
  - แก้สถานะสรุปหลังรับคืนให้คำนวณจากยอดคงเหลือจริงของทุกรายการในใบเบิก (**`คืนครบถ้วนแล้ว`** vs **`คืนบางส่วน (ยังค้างอยู่)`**)
- **`RequestsPage.tsx` & `types.ts`**: แสดงวันที่ **`กำหนดคืน`** ทั้งในตารางใบเบิกและรายละเอียดคำขอ

---

## 2. กรองสินค้าที่ปิดใช้งาน (`isActive: false`) ออกจากการทำธุรกรรมและการค้นหา (`35e7b3f`) 🚫

- **`IssueStockModal.tsx`, `SaleStockModal.tsx`, `ReceiveStockModal.tsx`**: กรองเฉพาะสินค้า `isActive !== false` ทั้งตอนเลือกสินค้าเริ่มต้นและตอนส่ง `fallbackProducts` (แม้เปิดจากแท็บ **ปิดใช้งาน** บนหน้าสินค้าก็จะไม่หยิบสินค้าปิดใช้งานมาใส่)
- **`ProductCombobox.tsx`**: หาก `fallbackProducts` หลังกรองแล้วว่าง ให้ดึงรายการ `status: 'active'` จาก API อัตโนมัติ
- **`CommandPalette.tsx` (`Ctrl + K`)**: ส่ง `status: 'active'` เพื่อไม่ให้สินค้าปิดใช้งานโผล่ในการค้นหาด่วน

---

## 3. ยกระดับ UX ศูนย์อนุมัติคำขอ + ขยายรูปหลักฐานเต็มจอ (`35e7b3f`) 🖼️

- **`RequestsPage.tsx`**: เปลี่ยนกล่องรายละเอียดคำขอจากด้านล่างตารางมาเป็น **หน้าต่าง Modal กลางจอ (`createPortal`)** พร้อมหัว/ท้ายแบบ `sticky`, เนื้อหาเลื่อนได้ (`max-h-[88vh]`), และปิดได้ด้วย `Esc` หรือคลิกพื้นหลัง
- **`ImageUploadField.tsx` (`AuthImage`)**: เพิ่ม prop `previewable` สำหรับคลิกขยายดูรูปภาพที่โหลดผ่าน JWT แบบ **Fullscreen Lightbox** (กด `Esc` ปิดเฉพาะรูปขยายโดยไม่ปิด Modal ข้างล่าง)

---

## 4. ต่อยอด `v232` — Smart Alert ติดตามพัสดุยืมเกินกำหนดคืน ⏰🔔

- **กระดิ่งแจ้งเตือน (`api.ts`)**: เพิ่ม Smart Alert แยก 2 ระดับ — **พัสดุยืมเกินกำหนดคืน** (`error`) และ **พัสดุยืมครบกำหนดคืนวันนี้** (`warning`) โดยตรวจยืนยันจาก `getPendingRequisitions()` เฉพาะใบที่ยังมีของค้างคืนจริง (`remainingQuantity > 0`) ไม่แจ้งเตือนหลอกสำหรับใบที่คืนครบแล้ว
- **Dashboard (`DashboardPage.tsx`)**: เพิ่มแถบแจ้งเตือนติดตามพัสดุยืมคืนพร้อมปุ่ม **`รับคืนพัสดุทันที`** (เปิด `ReturnStockModal` ได้ตรงจาก Dashboard) และ **`ดูใบเบิกทั้งหมด`** โดยใส่ **`print:hidden`** ครอบไว้ไม่ให้กระทบเลย์เอาต์รายงาน **PDF 1 หน้า A4 แนวนอน**

---

## 5. เชื่อมต่อ `v233` (Notification Read) และ `v234` (Low-Stock Email Alerts) (`66c6c12`, `0894f30`) 🔔📧

- **`v233` (`api.ts`)**: เชื่อมต่อ `PATCH /overview/notifications/:id/read` และ `PATCH /overview/notifications/read-all` เพื่อบันทึกสถานะการอ่านแจ้งเตือนลงฐานข้อมูลจริงข้ามเครื่องได้
- **`v234` (`api.ts` & `AlertsPage.tsx`)**:
  - เชื่อมต่อครบทั้ง 6 เส้นของ `/inventory/low-stock-alerts/*` (`status`, `items`, `logs`, `recipients`, `settings`, และ `POST /send`)
  - บังคับตรวจสิทธิ์จริง **`inventory.alerts.manage`** ตรงตาม Backend พร้อมแสดงข้อความแจ้งชัดเจนหากบัญชียังไม่ได้รับสิทธิ์

---

## 6. แก้ไขฟิลด์ `vesselName` หน้าขาย, สร้าง Hero Banner และแยก Repo `stock_backend` (`d1d6751`, `0894f30`) 🚢🎨

- **แก้ไขข้อ 1 ตามรีวิวทีม Backend (`api.ts`, `SaleStockModal.tsx`, `types.ts`)**: เลิกส่ง `payload.notes` ไปบันทึกใน `vesselName` และเพิ่มช่อง **`ชื่อเรือ (Vessel Name)`** แยกออกมาอย่างถูกต้อง (โดยไม่แก้ไขข้อมูลย้อนหลังใน Live DB)
- **ปรับโฉม `README.md` (`docs/assets/readme-banner.svg`)**: สร้าง Hero Banner SVG ธีม **Cirrus Marine Group** พร้อมอัปเดตป้ายสถานะเป็น **`EMS API v234 Live`**
- **แยก Repo เฉพาะ Backend**: ใช้ `git subtree split` แยกเฉพาะโฟลเดอร์ `backend/` ขึ้น `Kasidet004/stock_backend` (`40e77ce`) เพื่อให้ทีม Backend ดูโค้ดชุดส่งอีเมล SMTP + Excel ได้สะดวก

---

## 7. สถานะคิวฝั่ง Backend กลางล่าสุด (`cirrus_backend-main`) 📌

| คิว | รายการ | สถานะ |
|---|---|---|
| **`v232`** | `expectedReturnDate` ใน `inventory.requisitions` | ✅ **ขึ้น Production และเชื่อมต่อครบแล้ว** |
| **`v233`** | `PATCH /overview/notifications/:id/read` & `read-all` | ✅ **ขึ้น Production และเชื่อมต่อครบแล้ว** |
| **`v234`** | `Low-Stock Email Alerts` (`/inventory/low-stock-alerts/*`, `inventory.alerts.manage`) | ✅ **ขึ้น Production และเชื่อมต่อครบแล้ว** *(รอบัญชีได้รับสิทธิ์ `inventory.alerts.manage`)* |

---

## 8. รายการ Commit ที่อัปโหลดขึ้น GitHub วันนี้ (`main` — ซิงก์ทั้ง `origin` และ `cirrus`) 🚀

1. `24dfe8d` — `feat(frontend): add prominent bell-ring animation for unread notifications and update 2026-12-03 daily report`
2. `e4a9f9e` — `feat(frontend): integrate v232 expectedReturnDate, fix UTC+7 date shift, and show accurate return completion status`
3. `35e7b3f` — `feat(frontend): hide inactive items across modals/search, convert request detail to modal popup, and add click-to-zoom image lightbox`
4. `f028ae6` — `feat(frontend): add v232 overdue/due-today return alerts on bell and dashboard (print-hidden), refresh README to v232 Live, and add 2026-12-04 daily report`
5. `d1d6751` — `docs: add Cirrus Marine Group hero SVG banner to README`
6. `66c6c12` — `feat(frontend): integrate v233 notification read endpoints, polish UI, and update docs/banner to v233 Live`
7. `0894f30` — `feat(frontend): fix recordSale vesselName mapping, integrate v234 low-stock email alert APIs with inventory.alerts.manage guard, and update docs to v234 Live`
