# รายงานสรุปการอัปเดตและพัฒนาประจำวัน
**วันที่:** 7 ธันวาคม 2026  
**โปรเจกต์:** ระบบจัดการสต็อกและคลังสินค้า Cirrus Marine (CIRRUS MARINE Stock System)  
**ผู้พัฒนา:** Antigravity AI Assistant & Engineering Team  

---

## 📋 ภาพรวมสรุปผลงานในวันนี้

วันนี้พัฒนาและเชื่อมต่อฟีเจอร์ครบชุดตามเอกสารส่งมอบ **`v232-R7` (Damaged Items Quarantine Lifecycle & Return Condition Remarks)**, ปรับปรุง **UX/UI รอบใหญ่ทั้งระบบ** (Confirm Modal หน้าปรับยอด, Fullscreen Lightbox, Sort ตารางสินค้า 3 รอบ, Header หน้าสินค้า 2 ชั้น + การ์ดปฏิบัติการด่วน 4 ช่อง, ดีไซน์เรือหน้าล็อกอิน, ไอคอนหัวข้อเรียบ 6 หน้า, ตารางตัดคำ `...` + ป้ายนโยบายการคืนเรียงตรงกัน, และข้อความ Error 502/เน็ตหลุดแบบสลับภาษา TH↔EN เรียลไทม์), รัน **Live QA Smoke Test** ครบ 7 หมวด (18 เคส) พร้อมส่งออกรายงาน Excel, และตรวจสอบความคืบหน้า API ฝั่ง Backend (`container_only`)

```mermaid
flowchart TD
    Root["อัปเดตประจำวัน 7 ธ.ค. 2026<br/>(v232-R7, UX/UI Polish, Live QA Smoke Test & API Check)"]
    Root --> M1["1. โมดูลสินค้าชำรุด v232-R7 & Live UAT Fixes"]
    Root --> M2["2. ยกเครื่อง UX/UI หน้าเว็บ & ตารางสินค้า"]
    Root --> M3["3. Live QA Smoke Test (18 เคส) & Error UX"]
    Root --> M4["4. ตรวจสอบ API ฝั่ง Backend & งานต่อรอบหน้า"]

    M1 --> M1A["DamagedItemsPage + Remark ชำรุด + [AUTO-WITHHELD]"]
    M1 --> M1B["แก้ isActive ใน Modal, เลขล็อตจริง lotNo, 401 Race Condition"]

    M2 --> M2A["Confirm Modal ปรับยอด + Lightbox + Ctrl+K ชำรุด + หน่วยจริงใบเบิก"]
    M2 --> M2B["เรือหน้าล็อกอินใหม่ + Header สินค้า 2 ชั้น (การ์ด 4 ช่อง) + Sort 3 รอบ + ป้ายตรงกัน"]

    M3 --> M3A["ทดสอบ 7 หมวด 18 เคส (PASS 15) + ส่งออกรายงาน Excel"]
    M3 --> M3B["แปลข้อความ Error 502/503/504/Network + สลับ TH↔EN เรียลไทม์หน้า Login"]

    M4 --> M4A["ยืนยัน Production API: POST/PATCH /items รองรับ container_only แล้ว"]
    M4 --> M4B["รอบหน้า: ต่อโฟลว์คืน container_only/consumed, สิทธิ์ alerts.manage, ลด Polling"]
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

## 5. ปรับปรุง UX/UI รอบบ่าย (ไม่กระทบ API / Business Logic) ✨

- **Confirm Modal & Error UX (`ca55b6c`, ล่าสุด):**
  - **`AdjustmentsPage.tsx`**: แทนที่ `window.confirm` ตอนอนุมัติ/ปฏิเสธใบปรับยอด ด้วย Confirm Modal กลางจอ (`createPortal`) รองรับ `Esc`, คลิกพื้นหลัง, และสถานะ loading กันกดซ้ำ
  - **`RequestsPage.tsx`**: แสดงแถบ Error ภายในหน้าต่าง Detail Modal ทันทีหากอนุมัติ/ปฏิเสธไม่สำเร็จ (ไม่ซ่อนหลังฉากมืด)
  - **`CommandPalette.tsx`**: เพิ่มทางลัดไปหน้า **สินค้าชำรุด / กักกัน (`damaged-items`)** ค้นได้ทั้ง `ชำรุด`/`กักกัน`/`damaged` และกัน `e.isComposing` สำหรับการพิมพ์ภาษาไทย
  - **`IssueStockModal.tsx`**: ปรับแถบสรุปและข้อความหลังเบิกสำเร็จให้แสดงหน่วยจริง (`L`, `GLN`, `M`, `EA`) แทนคำว่า `ชิ้น` ตายตัว
  - **`api.ts` & `LoginPage.tsx`**: เพิ่ม `ApiError` + `ApiErrorCode` (`SERVER_UNAVAILABLE`, `NETWORK_ERROR`, `SERVER_ERROR`) แปลง `HTTP Error 502/503/504` และเน็ตหลุดเป็นข้อความภาษาไทย/อังกฤษที่อ่านเข้าใจง่าย และสลับภาษา `TH ↔ EN` บนแถบ error หน้าล็อกอินได้แบบเรียลไทม์
- **หน้าตาเว็บและตารางสินค้า (`50690fe`, ล่าสุด):**
  - **`LoginPage.tsx`**: อัปเกรดดีไซน์เรือที่แล่นด้านล่างเป็นทรง Modern Marine Yacht / Offshore Vessel พร้อมไล่เฉดสี, หน้าต่างห้องโดยสาร, ไฟนำร่อง, ฟองคลื่น และเงาสะท้อนน้ำ
  - **`ProductsPage.tsx` & `translations.ts`**: แยก Header เป็น 2 ชั้น (แถวบนจัดการระบบ + ปุ่มรีเฟรชไอคอนอย่างเดียว, แถวล่างการ์ดปฏิบัติการด่วน 4 ช่องเท่ากัน), เปิดซูมรูป Fullscreen Lightbox + กัน `Esc` ปิด Modal ซ้อน, ตัดคำชื่อสินค้าด้วย `...` ให้ทุกแถวสูงเท่ากัน, จัดป้ายนโยบายการคืนเรียงแนวตั้งตรงกัน, และปรับ Sort คอลัมน์ `คงเหลือรวม` ให้วนครบ 3 รอบ (`มาก→น้อย`, `น้อย→มาก`, `ค่าเริ่มต้น`)
  - **ทั้ง 6 หน้าหลัก** (`Products`, `Movements`, `Requests`, `Adjustments`, `DamagedItems`, `Alerts`): ถอดกล่องขาวคลุมไอคอนหัวข้อออกเหลือไอคอนสีเรียบๆ หน้าชื่อหน้าให้ดูสะอาดและเป็นธีมเดียวกัน

---

## 6. ผลทดสอบระบบจริง (Live QA Smoke Test) & สถานะ API ล่าสุด 🧪

- รันทดสอบหน้าจอจริงแบบ Non-destructive ครบ 7 หมวด (**18 เคส**) บน `http://localhost:5173/` เชื่อม Production API (`api.cirrusmarine.site`) และส่งออกรายงาน Excel ที่ `docs/test-reports/qa-smoke-test-2026-12-07.xlsx` *(ไม่อยู่ใน git)*:
  - **PASS 15 / 18 เคส** (Dashboard, Notification Bell, ตารางสินค้า+Sort, ใบเบิกหน่วยจริง+Nested `Esc`, หน้าคำขอ 4 แท็บ+Modal, ปรับยอด, สินค้าชำรุด+Timeline, `Ctrl+K`, Movements, Alerts RBAC)
  - **รูปสินค้า `OIL15W40TEST` ติด 404 (1 เคส):** ยืนยันแล้วว่าเกิดจากไฟล์เก่าหายบน storage ของ Backend — ทดสอบอัปโหลดรูปใหม่แล้วกลับมาแสดงผลและเปิด Lightbox ได้ปกติ 100%
  - **ข้อสังเกต Performance (`ISS-02`):** พบการยิง Background Polling N+1 (`requisitions/{id}`, `returns/{id}`) ถี่เกินไป (~996 requests / 3 นาที) — เตรียมปรับลดความถี่/แคชในรอบถัดไป
- **ตรวจสอบ Validation บน Production API ล่าสุด:**
  - `POST /inventory/items` และ `PATCH /inventory/items/:id` รองรับ **`container_only`** แล้ว (`full, partial, none, container_only`)
  - `POST /inventory/returns` (`lines[].condition`) ยังเป็น `good, damaged, lost` — รอสรุปสเปกโฟลว์การคืนจากฝั่ง Backend แล้วต่อฝั่งหน้าบ้าน
  - `inventory.alerts.manage` (`v234`) รอฝั่ง Backend เปิดสิทธิ์ให้ Role `Admin` บน Production DB

---

## 7. ผลการตรวจสอบ Build & TypeScript ✅
- `npx tsc --noEmit`: ผ่าน **`0 error`**
- `npm run build`: สำเร็จ **2,163 modules** (production bundle ผ่านเรียบร้อย)
