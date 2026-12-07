# รายงานสรุปการอัปเดตและพัฒนาประจำวัน
**วันที่:** 7 ธันวาคม 2026  
**โปรเจกต์:** ระบบจัดการสต็อกและคลังสินค้า Cirrus Marine (CIRRUS MARINE Stock System)  
**ผู้พัฒนา:** Antigravity AI Assistant & Engineering Team  

---

## 📋 ภาพรวมสรุปผลงานในวันนี้

วันนี้พัฒนาและเชื่อมต่อฟีเจอร์ครบชุดตามเอกสารส่งมอบ **`v232-R7` (Damaged Items Quarantine Lifecycle & Return Condition Remarks)** สร้างหน้าจอใหม่ **`สินค้าชำรุด / กักกัน` (`DamagedItemsPage.tsx`)**, เพิ่มช่องบังคับกรอกอาการชำรุด (`remark`) ตอนรับคืนและป้ายเตือน **`[AUTO-WITHHELD]`**, แก้ไขบั๊กที่พบจากการทดสอบใช้งานจริง 3 จุด (`isActive` ในหน้าต่างรายละเอียดสินค้า, เลขล็อตจริง `lotNo`, และ `401` Race Condition), พร้อมทดสอบการใช้งานทศนิยมกับสินค้าประเภทของเหลวและบันทึกข้อเสนอแนะสำหรับรอบถัดไป

```mermaid
flowchart TD
    Root["อัปเดตประจำวัน 7 ธ.ค. 2026<br/>(v232-R7 Damaged Items, Return Remarks, Live UAT Fixes & Decimal/Consumed Design)"]
    Root --> M1["1. สร้างหน้าจัดการสินค้าชำรุด / กักกัน (DamagedItemsPage)"]
    Root --> M2["2. อัปเกรด ReturnStockModal & RequestsPage ตาม v232-R7"]
    Root --> M3["3. แก้บั๊กจากการทดสอบใช้งานจริง (Live UAT)"]
    Root --> M4["4. หารือและบันทึกแนวทางเบิก-คืนทศนิยม & สถานะ consumed"]

    M1 --> M1A["ตารางสินค้าชำรุด + Badge Sidebar + ค้นหา/กรองสถานะ"]
    M1 --> M1B["Modal รายละเอียด + ประวัติสถานะ (history) + Mark Good / Deactivate (damaged_items.manage)"]

    M2 --> M2A["ReturnStockModal: บังคับกรอก remark เมื่อเลือกสภาพชำรุด (damaged)"]
    M2 --> M2B["RequestsPage: แสดง remark รายแถว + กล่องเตือน [AUTO-WITHHELD]"]

    M3 --> M3A["ProductsPage: ซ่อนปุ่มเบิก/รับเข้าในหน้าต่างรายละเอียดสินค้าที่ปิดใช้งาน"]
    M3 --> M3B["api.ts: แก้ lotNo แสดงเลขล็อตจริง (lot.lotNo) + กัน 401 Race Condition"]

    M4 --> M4A["รองรับเบิก-คืนทศนิยม 0.001 (L/GLN/M) + เสนอเพิ่มหน่วย KG/G"]
    M4 --> M4B["บันทึกข้อเสนอ Backend: เพิ่ม condition 'consumed' ปิดยอดวัสดุเหลือคืน (partial)"]
```

---

## 1. เชื่อมต่อโมดูลใหม่ `v232-R7` — จัดการสินค้าชำรุด / กักกัน (`/inventory/damaged-items`) 🛡️

- **`DamagedItemsPage.tsx` (หน้าใหม่) + `Navbar.tsx` + `App.tsx`**:
  - เพิ่มเมนู **`สินค้าชำรุด / กักกัน`** บน Sidebar พร้อมตัวเลข Badge แสดงจำนวนรายการที่รอตรวจสอบ (`status === 'damaged'`)
  - การ์ดสรุป 4 สถานะ (ทั้งหมด / รอตรวจสอบ / คืนเข้าสต็อกแล้ว / ตัดจำหน่ายถาวร) พร้อมค้นหาและกรองสถานะ
  - หน้าต่าง Modal ดูรายละเอียดพร้อม **Timeline ประวัติการเปลี่ยนสถานะ (`history[]`)**, กล่องยืนยันก่อนดำเนินการ, และปุ่ม **`คืนเข้าสต็อก (Mark Good)`** / **`ตัดจำหน่ายถาวร (Deactivate)`** ล็อกตามสิทธิ์จริง **`damaged_items.manage`**
- **`api.ts` & `types.ts`**: เพิ่มครบ 4 เส้น (`listDamagedItems`, `getDamagedItemDetail`, `markDamagedItemGood`, `deactivateDamagedItem`) พร้อมจับคู่ชื่อสินค้าและเลขล็อตจริง

---

## 2. อัปเกรดการรับคืน (`remark`) และป้ายเตือน `[AUTO-WITHHELD]` 📝

- **`ReturnStockModal.tsx`**: เพิ่มช่อง **`ระบุอาการชำรุด * (บังคับ)`** รายแถวเมื่อเลือกสภาพ **`ชำรุด (damaged)`** พร้อม Client Validation ตรงกับกฎ 2 ชั้นของ Backend (`400 VALIDATION_FAILED`) และส่ง `remark` เข้า `POST /inventory/returns`
- **`RequestsPage.tsx`**: แสดง **`remark` รายแถว** ในหน้าต่างรายละเอียดคำขอคืนพัสดุ และเน้นกล่องเตือนสีเหลืองเมื่อมีข้อความระบบ **`[AUTO-WITHHELD]`** (งดคืนยอดเข้าสต็อกอัตโนมัติเนื่องจากสินค้าถูกปิดใช้งาน)

---

## 3. แก้ไขบั๊กที่พบจากการทดสอบใช้งานจริง (Live UAT) 🐞✅

1. **`ProductsPage.tsx`**: ซ่อนปุ่ม **เบิกสินค้านี้ / รับเข้าสินค้านี้** ภายในหน้าต่างรายละเอียดสินค้าเมื่อสินค้านั้นถูกปิดใช้งาน (`selectedProduct.isActive === false`)
2. **`api.ts` (Damaged Items `lotNo`)**: แก้การจับคู่เลขล็อตจาก `lot.lotCode` เป็น **`lot.lotNo || lot.lotNumber || lot.lotCode`** ทำให้แสดงเลขล็อตจริง (เช่น `LOT-000003`) แทน UUID ย่อ
3. **`api.ts` (`401` Race Condition & `getCurrentUser`)**:
   - ตรวจ `token === getAuthToken()` ก่อนล้าง Token ในตัวดัก `401` ป้องกัน request เก่าที่ตอบช้าเผลอลบ Token ใหม่ทิ้ง
   - ไม่ลบ Token ใน `getCurrentUser()` เมื่อเจอ error ชั่วคราว (เช่น 502 / เน็ตกระตุก) ลบเฉพาะกรณีได้ `401` จริง

---

## 4. ข้อสรุปจากการหารือ: การเบิก–คืนทศนิยม และประเด็นวัสดุสิ้นเปลือง (`partial`) 💬

จากการทดสอบเบิก–คืนสินค้าประเภทของเหลว (น้ำมันเครื่อง/น้ำกลั่น หน่วย `Liter (L)`):
- **ทศนิยม (`0.001`–`numeric(12,3)`):** ใช้งานได้จริงครบทั้ง DB, Backend และ Frontend (`L`, `GLN`, `M` และแนะนำเพิ่มหน่วยน้ำหนัก `KG`/`G` ใน Master Data) — รอบถัดไปเตรียมเก็บรายละเอียด UI แสดงหน่วยจริงแทนคำว่า "ชิ้น" และเพิ่ม Soft Warning สำหรับหน่วยจำนวนเต็ม (`EA`, `BOX`, `SET`, ฯลฯ)
- **ข้อเสนอฝั่ง Backend สำหรับวัสดุสิ้นเปลือง (`partial`):**
  - ปัจจุบันเมื่อเบิกน้ำมัน `4 L` → ใช้จริง `2 L` → คืนส่วนที่เหลือ `2 L` ระบบยังแสดงยอดค้างคืน `2 L` ไม่ปิดใบเบิก เพราะ `return_lines.condition` รองรับเฉพาะ `good` / `damaged` / `lost`
  - **แนวทางที่เสนอ:** พิจารณาเพิ่ม condition **`consumed` (ใช้หมดไปกับหน้างาน)** ใน `return_lines` (ไม่คืนเข้าสต็อกเหมือน `lost` แต่ระบุความหมายชัดเจนว่าใช้จริง) เพื่อให้ปิดยอดใบเบิกของสิ้นเปลืองได้สมบูรณ์โดยไม่ค้างแจ้งเตือนเกินกำหนดคืน

---

## 5. ผลการตรวจสอบ Build & TypeScript ✅
- `npx tsc --noEmit`: ผ่าน **`0 error`**
- `npm run build`: สำเร็จ **2,163 modules** (7.83s)
