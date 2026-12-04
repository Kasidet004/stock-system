# รายงานสรุปการอัปเดตและพัฒนาประจำวัน
**วันที่:** 4 ธันวาคม 2026  
**โปรเจกต์:** ระบบจัดการสต็อกและคลังสินค้า Cirrus Marine (CIRRUS MARINE Stock System)  
**ผู้พัฒนา:** Antigravity AI Assistant & Engineering Team  

---

## 📋 ภาพรวมสรุปผลงานในวันนี้

วันนี้เชื่อมต่อฟีเจอร์ **`v232` (`expectedReturnDate` บน `inventory.requisitions`)** จาก Production Cloud API (`api.cirrusmarine.site`) ครบทุกหน้าจอพร้อมแก้ปัญหา Timezone `UTC+7` และสถานะคืนครบ/คืนบางส่วน, ต่อยอดเป็น **Smart Alert ติดตามพัสดุยืมเกินกำหนดและครบกำหนดคืนวันนี้** ทั้งบนกระดิ่งแจ้งเตือนและแถบเตือนบน Dashboard (`print:hidden`), ปรับหน้าดูรายละเอียดคำขอให้เด้งเป็น **Modal กลางจอ + คลิกขยายดูรูปหลักฐานเต็มจอ (Lightbox)**, และปิดช่องโหว่การแสดงสินค้าที่ปิดใช้งาน (`isActive: false`) ในทุกหน้าต่างธุรกรรมและการค้นหา

```mermaid
flowchart TD
    Root["อัปเดตประจำวัน 4 ธ.ค. 2026<br/>(v232 Live, Overdue Alerts, Request Modal + Lightbox & Active Filters)"]
    Root --> M1["1. เชื่อมต่อ v232 (expectedReturnDate) & แก้บั๊กวันที่/สถานะคืน"]
    Root --> M2["2. ซ่อนสินค้าปิดใช้งานครบทุก Modal และ Ctrl+K"]
    Root --> M3["3. อัปเกรด RequestsPage Modal + คลิกขยายรูป Lightbox"]
    Root --> M4["4. Smart Alert ของยืมเกินกำหนดบนกระดิ่ง + Dashboard"]

    M1 --> M1A["ส่ง/อ่าน expectedReturnDate จริงในใบเบิก, หน้าคืน และหน้าคำขอ"]
    M1 --> M1B["แก้บั๊ก Timezone UTC+7 ทำให้วันที่ไม่ถอยหลัง 1 วัน"]
    M1 --> M1C["คำนวณสถานะคืนครบ / คืนบางส่วน จากยอดคงเหลือจริง"]

    M2 --> M2A["กรอง isActive !== false ใน Issue / Sale / Receive Modal"]
    M2 --> M2B["ProductCombobox ดึงเฉพาะ Active อัตโนมัติ + Ctrl+K กรอง Active"]

    M3 --> M3A["เปลี่ยนรายละเอียดคำขอจากท้ายหน้าเป็น Modal กลางจอ + กด Esc ปิดได้"]
    M3 --> M3B["เพิ่ม Lightbox ขยายรูปเต็มจอใน AuthImage (previewable)"]

    M4 --> M4A["Smart Alert กระดิ่ง: เกินกำหนดคืน / ครบกำหนดวันนี้ (เฉพาะใบที่ยังค้างคืนจริง)"]
    M4 --> M4B["แถบแจ้งเตือนบน Dashboard (print:hidden) พร้อมปุ่มรับคืนพัสดุทันที"]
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

## 5. สถานะคิวฝั่ง Backend กลางล่าสุด (`cirrus_backend-main`) 📌

| คิว | รายการ | สถานะ |
|---|---|---|
| **`v232`** | `expectedReturnDate` ใน `inventory.requisitions` | ✅ **ขึ้น Production และเชื่อมต่อครบแล้ว** |
| **`v233`** | `PATCH /overview/notifications/:id/read` & `read-all` | ✅ **ขึ้น Production และเชื่อมต่อครบแล้ว** |
| **`v234`** | `Low-Stock Email Alerts` (`/inventory/low-stock-alerts/*`, `inventory.alerts.manage`) | ✅ **ขึ้น Production และเชื่อมต่อครบแล้ว** *(รอบัญชีได้รับสิทธิ์ `inventory.alerts.manage`)* |

---

## 6. รายการ Commit ที่อัปโหลดขึ้น GitHub วันนี้ (`main` — ซิงก์ทั้ง `origin` และ `cirrus`) 🚀

1. `24dfe8d` — `feat(frontend): add prominent bell-ring animation for unread notifications and update 2026-12-03 daily report`
2. `e4a9f9e` — `feat(frontend): integrate v232 expectedReturnDate, fix UTC+7 date shift, and show accurate return completion status`
3. `35e7b3f` — `feat(frontend): hide inactive items across modals/search, convert request detail to modal popup, and add click-to-zoom image lightbox`
4. `f028ae6` — `feat(frontend): add v232 overdue/due-today return alerts on bell and dashboard (print-hidden), refresh README to v232 Live, and add 2026-12-04 daily report`
5. `d1d6751` — `docs: add Cirrus Marine Group hero SVG banner to README`
6. `66c6c12` — `feat(frontend): integrate v233 notification read endpoints, polish UI, and update docs/banner to v233 Live`
7. *(Commit ล่าสุด)* — แก้ข้อ 1 (`recordSale` แยก `vesselName` ออกจาก `notes`), เชื่อมต่อ **`v234` (`/inventory/low-stock-alerts/*`)** ใน `api.ts` + `AlertsPage.tsx` พร้อมตรวจสิทธิ์ `inventory.alerts.manage`, และอัปเดตป้าย `README`/Banner เป็น **`EMS API v234 Live`**
