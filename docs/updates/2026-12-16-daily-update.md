# รายงานสรุปการอัปเดตและพัฒนาประจำวัน
**วันที่:** 16 ธันวาคม 2026  
**โปรเจกต์:** ระบบจัดการสต็อกและคลังสินค้า Cirrus Marine (CIRRUS MARINE Stock System)  
**ผู้พัฒนา:** Antigravity AI Assistant & Engineering Team  

---

## 📋 ภาพรวมสรุปผลงานในวันนี้

วันนี้ปล่อยอัปเดตขึ้น Production (**GitHub `origin` + `cirrus` & Vercel**) รวมทั้งหมด **7 Commits** ครอบคลุม **6 เรื่องหลัก**: (1) **ปล่อยระบบซัพพลายเออร์หลายบัญชีธนาคาร + ผูกแบรนด์ + กดแบรนด์ดูสินค้าขึ้น Production**, (2) **ปล่อยเลย์เอาต์ Dashboard Hero Bento ใหม่**, (3) **ย้ายโดเมน Production API เป็น `api.cirrusgroupworkspace.com`**, (4) **แก้ช่องเบิกพัสดุรองรับจุดทศนิยมลื่นไหล + เปลี่ยนหน้าปรับยอดสต็อกเป็น Searchable Portal Combobox**, (5) **ปรับขั้นตอนเบิกพัสดุทุกใบต้องผ่านการอนุมัติจากเจ้าหน้าที่คลัง (ตัด Auto-Approve)**, และ (6) **อัปเกรดหน้าปรับยอดสต็อกรองรับทั้งปรับเพิ่ม (+) / ปรับลด (−) แบบคำนวณผลต่างอัตโนมัติจากยอดนับจริง** โดยทุกการเปลี่ยนแปลงผ่าน `tsc && vite build` แบบ 0 errors

```mermaid
flowchart TD
    Root["อัปเดตประจำวัน 16 ธ.ค. 2026<br/>(7 Production Commits: Suppliers, Bento Dashboard, API Domain, Decimal Issue, Mandatory Approval & Auto-Diff Adjustments)"]
    Root --> M1["1. Suppliers + Dashboard Bento Go-Live<br/>(97a2a22, f9289c8)"]
    Root --> M2["2. ย้าย API เป็น api.cirrusgroupworkspace.com<br/>(10c17db)"]
    Root --> M3["3. เบิกทศนิยม + Searchable Portal Combobox<br/>(48c64f4)"]
    Root --> M4["4. บังคับอนุมัติใบเบิกทุกใบโดยเจ้าหน้าที่คลัง<br/>(199ce32)"]
    Root --> M5["5. ปรับยอดสต็อกเพิ่ม/ลด + คำนวณผลต่างอัตโนมัติ<br/>(9900fc9, 61c8650)"]

    M1 --> M1A["bankAccounts + brandIds + Brand Drill-down ขึ้น Vercel จริงแล้ว"]
    M2 --> M2A["อัปเดต vite.config.ts, vercel.json และ Image URL allowlist"]
    M3 --> M3A["inputMode=decimal 3 ตำแหน่ง + Dropdown ลอยเหนือ Modal Footer"]
    M4 --> M4A["ตัด auto-approve ทุกใบเบิกเข้าศูนย์อนุมัติก่อนตัดสต็อกจริง"]
    M5 --> M5A["กรอกยอดคงเหลือใหม่ (นับจริง) → แยกใบปรับเพิ่ม/ปรับลดอัตโนมัติ"]
```

---

## 1. ปล่อยระบบซัพพลายเออร์ใหม่ & Dashboard Hero Bento ขึ้น Production (`97a2a22`, `f9289c8`) 🚀

- **ตรวจสอบ Production Backend ช่วงเช้า:** ยืนยัน `GET /procurement/suppliers` ขึ้นครบ **21 ฟิลด์ (`bankAccounts`, `brandIds`)** บน Production เรียบร้อยแล้ว
- สลับ `frontend/.env.local` กลับจากเครื่อง Dev (`192.168.1.13:3000`) มาเชื่อม Production และปล่อย 2 ฟีเจอร์หลักขึ้น Vercel:
  - **Suppliers (`97a2a22`):** บัญชีธนาคารหลายบัญชี (`1:N`), ผูกหลายแบรนด์ (`M:N`), และกดป้ายแบรนด์บนการ์ดซัพพลายเออร์เพื่อกรองดูสินค้าของแบรนด์นั้นในคลังได้ทันที
  - **Dashboard Bento (`f9289c8`):** เลย์เอาต์ Asymmetric Hero Bento (กราฟรับเข้า–เบิกจ่าย 2/3 + การ์ด Navy Stock Health & Urgent Returns 1/3 + Compact KPI Row) พร้อมเพิ่มรายงานประจำวันที่ `2026-12-15`

---

## 2. ย้ายโดเมน Production API เป็น `api.cirrusgroupworkspace.com` (`10c17db`) 🌐

- ทดสอบการเชื่อมต่อ HTTPS กับ `https://api.cirrusgroupworkspace.com/api/v1/ems` ผ่านปกติ
- อัปเดตครบทั้ง 3 จุดในหน้าบ้าน:
  - `frontend/vite.config.ts` — Proxy ปลายทางเริ่มต้น
  - `frontend/vercel.json` — Vercel API Rewrite
  - `frontend/src/lib/api.ts` — เพิ่ม `https://api.cirrusgroupworkspace.com/` ใน allowlist สำหรับโหลดรูปภาพ (ยังคงรองรับ `api.cirrusmarine.site` สำหรับรูปเดิม)

---

## 3. แก้เบิกออกเป็นจุดทศนิยม & Searchable Combobox หน้าปรับยอดสต็อก (`48c64f4`) 🔍

- **หน้าเบิกพัสดุ (`IssueStockModal.tsx`):**
  - เปลี่ยนช่องจำนวนเป็น `type="text" inputMode="decimal"` พร้อม `sanitizeDecimalInput` รองรับทศนิยมสูงสุด **3 ตำแหน่ง** (`0.5`, `1.25`, `0.125`) ตรงกับ PostgreSQL `numeric(12,3)` และป้องกันปัญหาปุ่มลูกศร/floating-point ของ `<input type="number">`
- **หน้าปรับยอดสต็อก (`AdjustmentsPage.tsx`):**
  - เปลี่ยน `<select>` ยาวๆ เป็น **Searchable Product & Lot Combobox** พิมพ์ค้นหาชื่อสินค้า, รหัสสต็อก (`stockCode`), หรือเลข Lot ได้ทันที
  - ย้ายรายการ Dropdown มาเรนเดอร์ผ่าน **`createPortal(..., document.body)`** (`position: fixed`, `z-[80]`) พร้อมคำนวณพื้นที่เปิดขึ้นบน/ลงล่างอัตโนมัติ แก้ปัญหา Dropdown จมใต้ Modal Footer

---

## 4. บังคับทุกใบเบิกต้องผ่านการอนุมัติจากเจ้าหน้าที่คลัง (`199ce32`) 🛡️

- **ไฟล์ที่อัปเดต:** `frontend/src/lib/api.ts`, `frontend/src/components/IssueStockModal.tsx`
- ตัดการเรียก `POST /inventory/requisitions/:id/approve` แบบอัตโนมัติออกจาก `createRequisition` (รวมถึง `issueStock` / `issueStockBatch`)
- ไม่ว่าใครจะเป็นคนสร้างใบเบิก ทุกใบจะเข้าสู่สถานะ **`รออนุมัติ (Pending)`** ใน **ศูนย์อนุมัติคำขอฯ → คำขอเบิกอะไหล่** และยังไม่ตัดสต็อกจริงจนกว่าเจ้าหน้าที่คลังที่มีสิทธิ์ (`requisitions.approve`) จะกดอนุมัติ
- ปรับข้อความปุ่มและแถบแจ้งเตือนใน `IssueStockModal.tsx` ให้สื่อสารขั้นตอนรออนุมัติอย่างชัดเจน

---

## 5. อัปเกรดหน้าปรับยอดสต็อก: ปรับเพิ่ม (+) / ปรับลด (−) แบบคำนวณผลต่างอัตโนมัติ (`9900fc9`, `61c8650`) 📊

- ตรวจพบว่าฝั่ง Backend เพิ่มฟิลด์ `direction: 'increase' | 'decrease'` ใน `POST /inventory/stock-adjustments` ขึ้น Production แล้ว
- อัปเดต `types.ts`, `api.ts` และ `AdjustmentsPage.tsx` ให้รองรับทั้ง **ปรับเพิ่ม (+)** และ **ปรับลด (−)** โดยปรับ UX เป็นแบบ **กรอกจำนวนคงเหลือใหม่ (นับจริง)**:
  - สูตร: `ผลต่าง = จำนวนคงเหลือใหม่ − จำนวนคงเหลือปัจจุบันในล็อต`
  - ผลต่าง **`+`** ➜ ป้ายสีเขียว **`ปรับเพิ่ม (+X.XXX)`** ส่ง `direction: 'increase'`
  - ผลต่าง **`−`** ➜ ป้ายสีแดง **`ปรับลด (-X.XXX)`** ส่ง `direction: 'decrease'`
  - หากในใบเดียวกันมีทั้งรายการปรับเพิ่มและปรับลดผสมกัน ระบบจะ **แยกส่งเป็น 2 เอกสารให้อัตโนมัติ** (1 ใบปรับเพิ่ม + 1 ใบปรับลด) ในคลิกเดียว
  - ตารางประวัติและรายละเอียดแสดงป้าย **`+ เพิ่ม`** / **`− ลด`** แยกสีเขียว–แดงชัดเจน

---

## ✅ ผลการตรวจสอบและงานที่วางแผนต่อในวันถัดไป

| รายการตรวจสอบ | ผลลัพธ์ |
|---|---|
| `npx tsc --noEmit` (TypeScript Strict) | ✅ ผ่าน 0 errors |
| `npm run build` (Vite Production Build) | ✅ ผ่านสมบูรณ์ (`built in 12.48s`) |
| Vercel Production Deployment | ✅ Auto-Deploy อัปเดตครบทั้ง 7 Commits แล้ว |
| ซิงก์ Git (`origin/main` & `cirrus/main`) | ✅ อัปเดตครบทั้ง 2 repositories |

**งานที่วางแผนต่อ (พรุ่งนี้):**
1. **ปรับธีมสี 4 ปุ่ม & 4 Modal (`เบิก / คืน / ขาย / รับเข้า`) เป็นโทนแบรนด์ Marine Navy + ฟ้า (`Sky`)** — ตัดสีแดงออกจากธีมเบิกพัสดุเพื่อให้สีแดงสงวนไว้เฉพาะ Error เท่านั้น (ตามที่ได้ข้อสรุปร่วมกันวันนี้)
2. ติดตามการตั้งค่า `SMTP_PASSWORD` ฝั่ง Backend สำหรับระบบแจ้งเตือนสต็อกต่ำทางอีเมล
3. ติดป้ายแยก **`ใบงานช่าง (WO)`** vs **`เบิกตรงคลัง`** ในหน้าศูนย์อนุมัติคำขอฯ และอัปเดตคู่มือ Word (`.docx`) ให้ตรงกับฟีเจอร์ล่าสุด
