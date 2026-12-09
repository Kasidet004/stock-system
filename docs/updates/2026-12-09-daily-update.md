# รายงานสรุปการอัปเดตและพัฒนาประจำวัน
**วันที่:** 9 ธันวาคม 2026  
**โปรเจกต์:** ระบบจัดการสต็อกและคลังสินค้า Cirrus Marine (CIRRUS MARINE Stock System)  
**ผู้พัฒนา:** Antigravity AI Assistant & Engineering Team  

---

## 📋 ภาพรวมสรุปผลงานในวันนี้

วันนี้โฟกัสที่การยกระดับ **UX / Quality of Life (QoL)**, **ความถูกต้องของรายงาน Excel**, และการ **ตรวจสอบ + รองรับอัปเดตฝั่ง Production Backend รอบใหม่** (Migration `1796193000000` เรื่องเงื่อนไขสภาพสินค้าคืนของ `container_only`, ฟิลด์ `workOrderId` บน `requisitions`, และกฎ Maker-Checker ห้ามอนุมัติใบคืนตัวเอง) โดยผ่าน `tsc` + `vite build` แบบ 0 error และซิงก์ขึ้นทั้ง 2 repository (`origin` + `cirrus`) เรียบร้อยแล้ว

```mermaid
flowchart TD
    Root["อัปเดตประจำวัน 9 ธ.ค. 2026<br/>(Unsaved Guard, FilterToolbar, Excel Polish & Return Maker-Checker)"]
    Root --> M1["1. Unsaved Changes Guard ครบ 6 Modal (14ebde0)"]
    Root --> M2["2. Animated FilterToolbar & UI Polish (14ebde0)"]
    Root --> M3["3. Excel Export Fix & Auto-Fit Layout (14ebde0)"]
    Root --> M4["4. ตรวจสอบ Migration ใหม่ & รองรับ Return Maker-Checker"]

    M1 --> M1A["สร้าง UnsavedChangesDialog (Portal, Esc Guard, TH/EN)"]
    M1 --> M1B["ติดตั้งครบทั้ง Issue, Receive, Return, Sale, AddProduct, EditProduct"]

    M2 --> M2A["ติดตั้ง motion + @/ alias + Design Tokens + FilterToolbar 3 หน้าหลัก"]
    M2 --> M2B["แก้จัดกึ่งกลางแนวตั้งข้อความสถานะเริ่มต้น & ไอคอน Dashboard Header"]

    M3 --> M3A["กรองเฉพาะสินค้าที่เปิดใช้งาน (active) ไม่ให้สินค้าปิดใช้งานหลุดเข้า Excel"]
    M3 --> M3B["Auto-Fit คอลัมน์ภาษาไทย + แปลนโยบายการคืน TH/EN + จัดแถวและทศนิยม 2 ตำแหน่ง"]

    M4 --> M4A["ยืนยัน Migration 1796193000000 (container_only good/damaged/lost) & workOrderId"]
    M4 --> M4B["รองรับ Maker-Checker: ส่งใบคืนเป็น Pending เมื่อห้ามอนุมัติตัวเอง + สรุปเอกสารวิเคราะห์"]
```

---

## 1. ระบบป้องกันการเผลอปิดหน้าต่างเมื่อกรอกฟอร์มค้างไว้ (Unsaved Changes Guard) 🛡️

- สร้าง Component กลาง **`UnsavedChangesDialog.tsx`** (ใช้ `createPortal`, รองรับทั้ง TH/EN, จับ `Esc` ใน capture phase เพื่อปิดเฉพาะตัวเตือนโดยไม่ปิดฟอร์มหลัก)
- ติดตั้งครบทั้ง **6 Form Modals**:
  - `IssueStockModal.tsx`, `ReceiveStockModal.tsx`, `ReturnStockModal.tsx`, `SaleStockModal.tsx`
  - `AddProductModal.tsx`, `EditProductModal.tsx` (เทียบค่าจริงกับข้อมูลตั้งต้น — หากแก้แล้วเปลี่ยนกลับเป็นค่าเดิมจะไม่ขึ้นเตือน)
- ถ้ายังไม่ได้แก้ไขฟอร์ม หรือบันทึกสำเร็จแล้ว จะปิดได้ทันทีไม่มีขั้นตอนเพิ่ม

---

## 2. อัปเกรดตัวกรองเป็น Animated `FilterToolbar` & ปรับแต่ง UI ✨

- ติดตั้งแพ็กเกจ **`motion`** และตั้งค่า Path Alias **`@/*`** ใน `vite.config.ts`, `tsconfig.json`, `vite-env.d.ts` พร้อมเพิ่ม Design Tokens ใน `index.css`
- สร้าง **`components/ui/filter-toolbar.tsx`**, `motion-tokens.ts`, และ `filter-toolbar.module.css` (ปุ่มขยายร่างเป็นเมนู 2 สเต็ป, ไฮไลต์ไหลตามเมาส์/คีย์บอร์ด, ชิป MorphText, รองรับ 2 ภาษา TH/EN)
- นำไปติดตั้งใน **3 หน้าหลัก**:
  - **`ProductsPage.tsx`**: รวมตัวกรองสถานะสต็อก + สถานะสินค้า (เปิด/ปิดใช้งาน) + บริษัท ไว้ในแถบเดียว
  - **`MovementsPage.tsx`**: ตัวกรองประเภทรายการ + คลังสินค้า คู่กับช่องค้นหาและช่วงวันที่
  - **`RequestsPage.tsx`**: ตัวกรองสถานะคำขอ / สถานะการจอง (ปลด `overflow-hidden` บนการ์ดแม่ไม่ให้เมนูโดนตัด)
- **แก้บั๊กจัดตำแหน่ง:**
  - แก้ข้อความสถานะเริ่มต้นใน `FilterToolbar` ที่เคยโดน Motion ทับ `translateY(-50%)` ให้จัดกึ่งกลางแนวตั้งตรงเป๊ะด้วย Flexbox (`top: 0; bottom: 0`)
  - ปรับไอคอนสมอเรือในหัวข้อ **`DashboardPage.tsx`** เป็น `items-center` ให้สมดุลกับข้อความ 3 บรรทัด

---

## 3. ปรับปรุงรายงาน Excel & แก้บั๊กสินค้าปิดใช้งานหลุดเข้าไฟล์ 📊

- **แก้บั๊กสินค้าที่ปิดใช้งาน (`isActive = false`) โผล่ใน Excel:**
  - ปรับ `downloadStockExcel()` ใน **`api.ts`** ให้ส่ง `status: params?.activeStatus ?? 'active'` เป็นค่าเริ่มต้น (และส่งค่า `activeStatus` ตามตัวกรองจาก `ProductsPage.tsx`) ทำให้รายงานสต็อกจากหน้า Dashboard และหน้าคลังแสดงเฉพาะสินค้าที่เปิดใช้งานจริง
- **ปรับโฉมตาราง Excel (`xlsxExport.ts`):**
  - คำนวณความกว้างคอลัมน์แบบ **Auto-Fit** รองรับอักษรไทยและเว้นเผื่อลูกศร AutoFilter หัวตาราง ไม่ให้หัวข้อหรือชื่อสินค้าโดนตัด
  - แปลคอลัมน์ **นโยบายการคืน** เป็นภาษาไทย/อังกฤษ (`คืนเฉพาะภาชนะ`, `คืนบางส่วน`, `ของสิ้นเปลือง`, `คืนเต็มจำนวน`) แทนค่า enum ดิบ
  - เพิ่มความสูงแถว + เว้นขอบซ้าย (`indent="1"`) และปรับทศนิยมจำนวนสต็อกเป็น 2 ตำแหน่ง (`#,##0.00`) อ่านสะอาดตาขึ้น

---

## 4. ตรวจสอบ Migration ฝั่ง Backend & รองรับกฎ Maker-Checker ของใบคืน 🔄

- **ตรวจสอบ Production DB & `migrations.zip`:**
  - **`1796193000000-ContainerOnlyConditionHandlingFix.ts`**: ยืนยันแล้วว่า Trigger `inventory.returns_on_status_change()` แยกผลต่อสต็อกของ `container_only` ตามสภาพจริงแล้ว (`good` = บวกสต็อกตามยอดคืนจริง, `damaged` = ไม่บวกสต็อกและส่งเข้า `damaged_items`, `lost` = ไม่บวกสต็อกและไม่เข้าของชำรุด) — ทดสอบจริงข้ามระบบผ่านใบคืนจากงานช่าง (`Bom V.2`, `WO-000018`, `RET-E2340641`) สำเร็จเรียบร้อย
  - **คอลัมน์ใหม่ `workOrderId` บน `inventory.requisitions`**: เป็น Optional UUID รองรับการผูกใบงานซ่อมจากระบบเพื่อนโดยไม่กระทบการเบิกตรงจากคลัง
- **รองรับกฎห้ามอนุมัติใบคืนตัวเอง (Maker-Checker):**
  - เพิ่มเอกสารวิเคราะห์ประเด็น **`docs/return-self-approval-error-analysis.md`** สำหรับประสานงานทีม Backend
  - ปรับ `recordReturn()` ใน **`api.ts`** และ **`ReturnStockModal.tsx`** ให้แปลข้อความ `cannot be approved by the same user` เป็นภาษาไทย และหาก Backend บล็อกการ auto-approve ด้วยบัญชีเดิม จะ **ไม่สั่ง reject ทิ้ง** แต่ปล่อยใบคืนไว้เป็นสถานะ **`Pending` (รออนุมัติ)** พร้อมแสดงการ์ดยืนยันเลขเอกสารเพื่อให้ผู้ดูแลอีกบัญชีเข้าไปกดอนุมัติในหน้า **ศูนย์อนุมัติคำขอฯ** ได้ตามขั้นตอนจริง

---

## ✅ ผลการตรวจสอบและสถานะงานคงเหลือ

| รายการตรวจสอบ | ผลลัพธ์ |
|---|---|
| `npx tsc --noEmit` (TypeScript Strict) | ✅ ผ่าน 0 errors |
| `npm run build` (Vite Production Build) | ✅ ผ่านสมบูรณ์ |
| ซิงก์ Git (`origin/main` & `cirrus/main`) | ✅ อัปเดตครบทั้ง 2 repositories |

**งานที่รอฝั่ง Backend / ทีมดำเนินการต่อ:**
1. ตั้งค่า `SMTP_PASSWORD` ใน Production `.env` เพื่อทดสอบส่งอีเมลแจ้งเตือนสต็อกต่ำจริง
2. สรุปร่วมกันเรื่อง Persistent Storage สำหรับไฟล์รูปภาพอัปโหลดเมื่อ redeploy
3. *(ตัวเลือกเสริม)* เพิ่มป้ายแสดง `WO` / `เบิกตรง` จาก `workOrderId` ในหน้าศูนย์อนุมัติคำขอฯ
