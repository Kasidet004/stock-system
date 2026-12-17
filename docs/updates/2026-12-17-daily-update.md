# รายงานสรุปการอัปเดตและพัฒนาประจำวัน
**วันที่:** 17 ธันวาคม 2026  
**โปรเจกต์:** ระบบจัดการสต็อกและคลังสินค้า Cirrus Marine (CIRRUS MARINE Stock System)  
**ผู้พัฒนา:** Antigravity AI Assistant & Engineering Team  

---

## 📋 ภาพรวมสรุปผลงานในวันนี้

วันนี้เน้นยกระดับภาพลักษณ์ CI แบรนด์ ความสม่ำเสมอของสี และมาตรฐาน UX ทั้งระบบ ปล่อยขึ้น Production (**GitHub `origin` + `cirrus` & Vercel**) รวม **3 Commits** ครอบคลุม **4 งานหลัก**: (1) **ขยายหน้าต่างล็อกอิน + ใส่โลโก้บริษัท Cirrus Group จริงโดยไม่บังเรือ**, (2) **เพิ่มอนิเมชั่นต้อนรับหลังเข้าสู่ระบบ (`BrandWelcomeSplash`) พร้อมเอฟเฟกต์ม่านยกเปิดเข้าสู่ Dashboard**, (3) **รวมธีมสี 4 ปุ่มและ 4 Modal (`เบิก / คืน / ขาย / รับเข้า`) เป็นโทนแบรนด์ Marine Navy + ฟ้า (`Sky`) พร้อมปรับสี Hover เป็นฟ้าอ่อนนุ่มนวล**, และ (4) **ทำช่องกรอกทศนิยม (`inputMode="decimal"`) เป็นมาตรฐานเดียวกันครบทุก Modal ทั้งระบบ** โดยผ่าน `tsc && vite build` แบบ 0 errors

```mermaid
flowchart TD
    Root["อัปเดตประจำวัน 17 ธ.ค. 2026<br/>(Brand Login Redesign, Welcome Splash, Marine Navy & Sky Theme, Standardized Decimal Inputs)"]
    Root --> M1["1. ขยายหน้าล็อกอิน + โลโก้ Cirrus Group<br/>(9b3d509)"]
    Root --> M2["2. อนิเมชั่นต้อนรับหลังล็อกอิน<br/>(9b3d509)"]
    Root --> M3["3. รวมธีมสี Marine Navy + Sky & Soft Hover<br/>(f55fac1, 976c5df)"]
    Root --> M4["4. มาตรฐานช่องกรอกทศนิยมทุก Modal<br/>(976c5df)"]

    M1 --> M1A["max-w-5xl แบ่ง 50/50 + โลโก้จริง + เว้นระยะล่างไม่บังเรือ"]
    M2 --> M2A["Sonar Pulse + Self-Drawing Checkmark + Curtain-Lift Exit (~1.35s)"]
    M3 --> M3A["ตัดสีแดงออกจากเบิกพัสดุ สงวนแดงเฉพาะ Error + Hover ฟ้าอ่อนสบายตา"]
    M4 --> M4A["Receive / Return / Sale ใช้ inputMode=decimal ครบ 100% ทั้งระบบ"]
```

---

## 1. ขยายหน้าล็อกอิน + ใส่โลโก้บริษัท Cirrus Group (`9b3d509`) ⚓

- **ไฟล์ที่เพิ่ม/อัปเดต:** `frontend/public/cirrus-group-logo.png`, `frontend/src/pages/LoginPage.tsx`
- **รายละเอียด:**
  - ครอปขอบขาวส่วนเกินของโลโก้บริษัท Cirrus Group ให้คมชัด (`752×214`) และวางในกล่องขาวมุมบนซ้ายสไตล์เดียวกับโมดูล Quotations ของบริษัท
  - ขยายการ์ดล็อกอินเป็น **`max-w-5xl`** แบ่งสัดส่วนซ้าย–ขวา **50/50** พร้อมการ์ดจุดเด่นกระจกบาง 3 รายการ (`สินค้าและสต็อก`, `ความเคลื่อนไหวสต็อก`, `แจ้งเตือนสต็อกต่ำ`) และแถบ `Cirrus Marine Engineering · Internal Tool`
  - ปรับระยะขอบล่าง (`pb-28 sm:pb-36 pt-14`) เพื่อดันการ์ดล็อกอินขึ้นเหนือแนวคลื่นอย่างพอดี **ไม่บังเรือยอชต์ที่แล่นอยู่ด้านล่าง**

---

## 2. เพิ่มอนิเมชั่นต้อนรับหลังเข้าสู่ระบบ (`BrandWelcomeSplash`, `9b3d509`) ✨

- **ไฟล์ที่เพิ่ม/อัปเดต:** `frontend/src/components/BrandWelcomeSplash.tsx`, `frontend/src/context/AuthContext.tsx`, `frontend/src/App.tsx`
- **รายละเอียด:**
  - แสดงเฉพาะเมื่อกดเข้าสู่ระบบใหม่ (`justLoggedIn`) — **ไม่แสดงซ้ำเมื่อรีเฟรชหน้าเว็บ** และโหลดข้อมูล Dashboard รอไว้ด้านหลังควบคู่กัน
  - องค์ประกอบอนิเมชั่น (`motion/react`, `~1.35s`):
    - วงแหวนเข็มทิศหมุนช้าๆ + คลื่น **Sonar Pulse** 2 ชั้นแผ่จากหลังโลโก้
    - โลโก้ Cirrus Group ในกล่องขาว (`px-7 py-4`) เลื่อนคมชัดพร้อมแสง Sheen พาดผ่าน
    - เครื่องหมายถูก **SVG Self-Drawing Checkmark** (`ยืนยันตัวตนสำเร็จ`) + ข้อความ **`ยินดีต้อนรับ, [ชื่อผู้ใช้]`** แบบ Masked Reveal
    - จบฉากด้วย **Curtain-Lift Exit (`y: -100%`)** พร้อมขอบแสงสีฟ้าด้านล่าง เผยหน้า Dashboard อย่างลื่นไหล (รองรับ `prefers-reduced-motion`)

---

## 3. รวมธีมสีแบรนด์ Marine Navy + ฟ้า (`Sky`) และปรับสี Hover นุ่มนวล (`f55fac1`, `976c5df`) 🎨

- **ไฟล์ที่อัปเดต:** `ProductsPage.tsx`, `DashboardPage.tsx`, `IssueStockModal.tsx`, `ReturnStockModal.tsx`, `SaleStockModal.tsx`, `ReceiveStockModal.tsx`
- **รายละเอียด:**
  - **ลดความสับสนเรื่องสีแดง Error:** เปลี่ยนธีม Modal เบิกพัสดุ (เดิมสีแดง), รับคืน (ม่วง), ขาย (น้ำเงิน), รับเข้า (เขียวอมฟ้า) ให้เป็น **ธีมแบรนด์ Marine Navy (`#0B192C`) + ฟ้า (`Sky`)** เหมือนกันทั้งหมด — สงวน **สีแดง (`Rose`)** ไว้เฉพาะ Error / สต็อกไม่พอ / เครื่องหมาย `*` / ปุ่มลบ เท่านั้น
  - **แก้สี Hover มืดคล้ายสีดำ (10 จุด):** ปรับสี Hover ของ 4 การ์ดปุ่มใน `ProductsPage` และ 6 การ์ดเมนูลัดใน `DashboardPage` จาก `bg-marine-navy` (`#0B192C`) เป็น **ฟ้าอ่อนนุ่มนวล (`bg-sky-100 text-sky-700`)**

---

## 4. ทำช่องกรอกทศนิยมเป็นมาตรฐานเดียวกันครบทุก Modal (`976c5df`) 🔢

- **ไฟล์ที่อัปเดต:** `ReceiveStockModal.tsx`, `ReturnStockModal.tsx`, `SaleStockModal.tsx`
- **รายละเอียด:**
  - เปลี่ยนช่องกรอกจำนวนและราคาจาก `<input type="number">` เป็น **`type="text" inputMode="decimal"`** พร้อม `sanitizeDecimal` (จำนวนสต็อกสูงสุด **3 ตำแหน่ง** ตรงกับ PostgreSQL `numeric(12,3)`, ราคาสูงสุด **2 ตำแหน่ง**)
  - ครบ 100% ทุกหน้าปฏิบัติการสต็อก (`Issue`, `Receive`, `Return`, `Sale`, `Adjustments`)

---

## ✅ ผลการตรวจสอบและงานที่วางแผนต่อ

| รายการตรวจสอบ | ผลลัพธ์ |
|---|---|
| `npx tsc --noEmit` (TypeScript Strict) | ✅ ผ่าน 0 errors |
| `npm run build` (Vite Production Build) | ✅ ผ่านสมบูรณ์ (`built in 11.18s`) |
| Vercel Production Deployment | ✅ Auto-Deploy อัปเดตครบทั้ง 3 Commits แล้ว |
| ซิงก์ Git (`origin/main` & `cirrus/main`) | ✅ อัปเดตครบทั้ง 2 repositories |

**งานที่วางแผนต่อ (วันถัดไป):**
1. ติดป้ายแยก **`ใบงานช่าง (WO)`** vs **`เบิกตรงคลัง`** + ตัวกรองแหล่งที่มาในหน้าศูนย์อนุมัติคำขอฯ (`RequestsPage.tsx`)
2. ทำ Code-Splitting (`React.lazy`) เพื่อลดขนาด JS Bundle หลัก (`~1.08 MB`) ให้โหลดหน้าแรกเร็วขึ้น
3. ติดตามการตั้งค่า `SMTP_PASSWORD` ฝั่ง Backend สำหรับระบบแจ้งเตือนสต็อกต่ำทางอีเมล
