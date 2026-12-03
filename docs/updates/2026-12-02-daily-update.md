# รายงานสรุปการอัปเดตและพัฒนาประจำวัน
**วันที่:** 2 ธันวาคม 2026  
**โปรเจกต์:** ระบบจัดการสต็อกและคลังสินค้า Cirrus Marine (CIRRUS MARINE Stock System)  
**ผู้พัฒนา:** Antigravity AI Assistant & Engineering Team  

---

## 📋 ภาพรวมสรุปผลงานในวันนี้

วันนี้เป็นวันสำคัญที่ **เชื่อมต่อระบบคลังสินค้า (`stock-system`) กับระบบแจกแจงงานซ่อมเรือของเพื่อน (`ship-repair-main`) ผ่าน Production Cloud API (`api.cirrusmarine.site`) ได้สำเร็จจริง** พร้อมเพิ่มศูนย์อนุมัติคำขอเบิก–คืน–ขาย (`RequestsPage`), ระบบแจ้งเตือนอัจฉริยะ, จัดการ Master Data, แก้ไข Lot รายล็อต, อัปโหลดรูปภาพ, Export Excel ประวัติเคลื่อนไหว, ปรับรายงาน PDF ลง 1 หน้า A4 แนวนอน และตรวจอุดบัคเชิงลึกครบทั้ง 19 ไฟล์

```mermaid
flowchart TD
    Root["อัปเดตประจำวัน 2 ธ.ค. 2026<br/>(2-System Sync, Requests Center, Master Data & Deep Bug Audit)"]
    Root --> M1["1. เชื่อม 2 ระบบ + ศูนย์อนุมัติคำขอ (RequestsPage)"]
    Root --> M2["2. แจ้งเตือน, Excel ประวัติ, PDF 1 หน้า & Login โฉมใหม่"]
    Root --> M3["3. Master Data CRUD, แก้ไข Lot & อัปโหลดรูปภาพ"]
    Root --> M4["4. ตรวจและอุดบัคเชิงลึก (19 ไฟล์) + สรุป API ที่รอ Backend"]

    M1 --> M1A["รับคำขอเบิกสดจากระบบเพื่อน (ship-repair-main) ผ่าน API กลาง"]
    M1 --> M1B["4 แท็บ: คำขอเบิก / คำขอคืน / คำขอขาย / การจองสต็อก FIFO"]
    M1 --> M1C["ดูรายละเอียด + รูปหลักฐาน + กดอนุมัติ/ปฏิเสธ ตัดสต็อกทันที"]

    M2 --> M2A["กระดิ่งแจ้งเตือนสด + Deep-link กรองหน้าปลายทางอัตโนมัติ"]
    M2 --> M2B["Export Excel (.xlsx) ประวัติการเคลื่อนไหวพร้อม SUBTOTAL"]
    M2 --> M2C["รายงาน PDF แดชบอร์ดพอดี 1 หน้า A4 แนวนอน + Login Maritime"]

    M3 --> M3A["เพิ่ม/แก้ไข ยี่ห้อ หมวดหมู่ หน่วยนับ จากหน้าสินค้า"]
    M3 --> M3B["แก้ไขซัพพลายเออร์และหมายเหตุของแต่ละ Lot"]
    M3 --> M3C["ย่อรูปฝั่ง Client + อัปโหลดและแสดงภาพผ่าน JWT"]

    M4 --> M4A["อุด Race Condition, Memory Leak, Float Drift, Null Crash"]
    M4 --> M4B["แก้ใบคืนสินค้าให้แสดงชื่อ/รหัสสินค้าจริงแทน UUID"]
    M4 --> M4C["สรุป 3+1 API ที่รอฝั่ง Backend เพิ่มเติม"]
```

---

## 1. เชื่อม 2 ระบบสำเร็จ + ศูนย์อนุมัติคำขอ (`RequestsPage`) (`fb07fe5`) 🔗✅

1. **ศูนย์อนุมัติคำขอเบิก–คืน–ขาย และรายการจองสต็อก (`frontend/src/pages/RequestsPage.tsx`)**:
   - รองรับ 4 แท็บหลัก: **คำขอเบิกอะไหล่ (`Requisitions`)**, **คำขอคืนพัสดุ (`Returns`)**, **คำขอขายสินค้า (`Sales`)**, และ **รายการจองสต็อก FIFO (`Stock Reservations`)**
   - มีตัวกรองสถานะ (`รออนุมัติ / อนุมัติแล้ว / ปฏิเสธ / หมดอายุ / ทั้งหมด`), ช่องค้นหา, หน้าต่างดูรายละเอียดรายการสินค้าพร้อมรูปหลักฐาน (`<AuthImage />`) และปุ่ม **อนุมัติ / ปฏิเสธ** ในหน้าเดียว
2. **ทดสอบเชื่อมจริงกับระบบแจกแจงงานของเพื่อน (`ship-repair-main`) สำเร็จ**:
   - เมื่อเพื่อนกดส่งใบขอเบิกอะไหล่ (`POST /inventory/requisitions`) → ฝั่งคลังของเราจะขึ้น **Badge สีส้มที่เมนู "คำขอเบิก / อนุมัติ"** และ **แจ้งเตือนในกระดิ่งมุมขวาบน** ทันที
   - เมื่อคลังกดอนุมัติหรือปฏิเสธ → ยอดสต็อกและสถานะคำขออัปเดตตรงกันทั้ง 2 ระบบทันที

---

## 2. แจ้งเตือนอัจฉริยะ, Export Excel, รายงาน PDF 1 หน้า & หน้า Login โฉมใหม่ (`415bfe8`, `b4d149d`, `f567144`) 🔔📑

1. **ระบบแจ้งเตือนกระดิ่ง (`NotificationBell`)**:
   - เชื่อมต่อ `GET /overview/notifications` ร่วมกับแจ้งเตือนสด (Smart Inventory Alerts): สินค้าหมดสต็อก, สินค้าใกล้หมด (`≤ 5`), คำขอเบิก/คืน/ขายรออนุมัติ และใบปรับยอดรออนุมัติ
   - กดที่รายการแจ้งเตือนแล้วเด้งไปหน้าปลายทางพร้อมตั้งตัวกรองให้อัตโนมัติ (Deep-link)
2. **Export Excel (`.xlsx`) สำหรับหน้าประวัติการเคลื่อนไหว (`MovementsPage`)**:
   - เพิ่ม `exportMovementsToXlsx` ใน `xlsxExport.ts` พร้อมจัดรูปแบบตาราง, AutoFilter, สูตร `SUBTOTAL`, และกรองอักขระควบคุมที่ผิดกฎ XML
3. **รายงาน PDF หน้าแดชบอร์ด (`DashboardPage`)**:
   - ปรับระยะห่างและขนาดกราฟสำหรับโหมดพิมพ์ (`@media print`) ให้ข้อมูลครบทั้งหน้าและส่วนลงนามพอดีใน **1 หน้า A4 แนวนอน** ไม่ล้นไปหน้า 2
4. **หน้าเข้าสู่ระบบ (`LoginPage`)**:
   - นำกล่องรหัสผ่านบัญชี demo ที่ hardcode ออกเพื่อความปลอดภัย และออกแบบพื้นหลังใหม่สไตล์ **Maritime Blueprint** พร้อมระบบเด้งออกหน้า Login อัตโนมัติเมื่อ Token หมดอายุ (`401`)

---

## 3. จัดการ Master Data, แก้ไข Lot รายล็อต และระบบอัปโหลดรูปภาพ (`f567144`, `9747aef`) 🧩🖼️

1. **จัดการข้อมูลหลัก (`MasterDataModal`)**:
   - เพิ่มและแก้ไข **ยี่ห้อ / แบรนด์**, **หมวดหมู่สินค้า**, และ **หน่วยนับ** ได้โดยตรงจากหน้าสินค้า เชื่อมตรงกับ `/inventory/brands`, `/inventory/item-categories`, `/inventory/units`
2. **แก้ไขข้อมูล Lot รายล็อต (`ProductsPage`)**:
   - เพิ่มปุ่มแก้ไข Lot ในหน้าต่างรายละเอียดสต็อก (`PATCH /inventory/item-lots/:id`) สำหรับแก้ไขซัพพลายเออร์และหมายเหตุของแต่ละ Lot (จำกัดสิทธิ์เฉพาะผู้มี `inventory.update`)
3. **อัปโหลดและแสดงรูปภาพ (`ImageUploadField` & `<AuthImage />`)**:
   - บีบอัดขนาดรูปภาพอัตโนมัติบนเบราว์เซอร์ก่อนส่งขึ้น `POST /inventory/uploads` และแสดงผลผ่าน JWT Bearer Authentication ในหน้าเพิ่ม/แก้ไขสินค้า, เบิก, คืน, รายการสินค้า และหน้าอนุมัติคำขอ
4. **ควบคุมฟีเจอร์ที่รอ API กลาง**:
   - ปิดการใช้งานปุ่ม 🚫 (`ProductsPage`) และสวิตช์เปิด/ปิดใช้งาน (`EditProductModal`) ชั่วคราวพร้อม Tooltip แจ้งชัดเจนจนกว่า API กลางจะรองรับฟิลด์ `is_active`

---

## 4. ตรวจสอบและอุดบัคเชิงลึก (Deep Audit & Hardening — 19 ไฟล์) (`20b3000`, `fb07fe5` + แก้ไข `api.ts`) 🛡️🔧

- **แก้รายละเอียดคำขอคืนและคำขอขาย (`api.ts`)**:
  - แก้ใบคืน (`Return Detail`) ให้ดึงข้อมูลจากใบเบิกที่อนุมัติแล้วมา map `requisitionLineId → partId` พร้อม cache ในหน่วยความจำ เพื่อให้แสดงชื่อสินค้า รหัสสินค้า และราคาต่อหน่วยจริงแทน UUID
  - แก้ใบขาย (`Sale Detail`) ให้อ่าน `soldPrice` / `originalPrice` ถูกต้อง
- **แก้ Race Condition & ป้องกันข้อมูลผิดพลาด**:
  - เพิ่ม Request-ID guard ใน `RequestsPage`, `ProductsPage`, `EditProductModal`, `MovementsPage` (พร้อม debounce 250ms)
  - แก้ลำดับคีย์บอร์ด `CommandPalette` (`Ctrl+K`) ให้ตรงกับลำดับที่แสดงผล และเพิ่มเมนู `คำขอเบิก / อนุมัติ`
  - แก้การลบรูปสินค้าใน `EditProductModal`, ถมพื้นหลังสีขาวให้ PNG/WebP โปร่งใสก่อนบีบอัด JPEG, และ `revokeObjectURL` ตอน Logout กัน Memory Leak
  - แก้ `IssueStockModal` / `ReturnStockModal` / `ReceiveStockModal` / `AdjustmentsPage` (ล้าง state ค้าง, กันกดส่งซ้ำ, ปัดทศนิยม 3 ตำแหน่งกัน float drift, แปลงวันที่ตาม Local Timezone, กัน `null`/`NaN` crash)
- **ตรวจสอบสาเหตุเซสชันหมดอายุ**:
  - ตรวจสอบ `auth.service.ts` บน API กลาง พบว่า Token ปกติมีอายุ 24 ชม. แต่มีระบบ `sessionsInvalidatedAt` ที่จะยกเลิก Token เก่าทั้งหมดทันทีหากมีผู้กด Logout จากบัญชีเดียวกันในอีกระบบ (แนะนำใช้คนละบัญชีตอนเทสร่วมกับเพื่อน)

---

## 5. รายการ API ที่ประสานงานรอฝั่ง Backend กลางเพิ่มเติม 📌

| ลำดับ | รายการที่ขอเพิ่มเติมฝั่ง API กลาง | ความจำเป็น |
|---|---|---|
| 1 | `isActive` + `reorderPoint` ใน `inventory/items` | **จำเป็นหลัก** (เปิดใช้ Soft Delete และจุดสั่งซื้อรายสินค้า) |
| 2 | `PATCH /overview/notifications/:id/read` & `read-all` | **จำเป็นหลัก** (ซิงก์สถานะอ่านแจ้งเตือนลง DB กลางข้ามเครื่อง) |
| 3 | `Low-Stock Email Alerts` (`GET / POST`) | **จำเป็นหลัก** (แจ้งเตือนสต็อกต่ำทางอีเมลพร้อมแนบ Excel) |
| 4 | `expectedReturnDate` ใน `inventory/requisitions` *(แนะนำพ่วง)* | **สำคัญสำหรับเชื่อม 2 ระบบ** (ให้หน้าเว็บเพื่อนและหน้าคลังเห็นวันกำหนดคืนตรงกัน) |

---

## 6. รายการ Commit ที่อัปโหลดขึ้น GitHub วันนี้ (`main`) 🚀

1. `20b3000` — `fix(frontend): harden stock modals, auth 401 redirect, local date filters, dashboard chart, and add 2026-12-01 daily update`
2. `415bfe8` — `feat(frontend): connect notification bell to EMS notifications and live stock alerts with deep-link auto-filters`
3. `b4d149d` — `feat(frontend): add Excel export for stock movements and animated maritime login background`
4. `9747aef` — `chore(frontend): disable product deactivate controls until central API supports is_active`
5. `f567144` — `feat(frontend): add Master Data CRUD modal, inline Lot edit, compressed image uploads, and polished 1-page PDF report`
6. `fb07fe5` — `feat(frontend): add RequestsPage approval center and harden frontend against race/edge-case bugs`
