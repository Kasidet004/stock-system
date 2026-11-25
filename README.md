# Cirrus Marine — ระบบจัดการสต็อกสินค้า + แชตบอท AI + แจ้งเตือนสต็อกต่ำ

ระบบจัดการสต็อกและคลังสินค้าภายในองค์กรสำหรับ **Cirrus Marine Co., Ltd.** พัฒนาด้วย TypeScript ทั้งระบบ (Strict mode), Fastify, PostgreSQL 18 บน Windows (ไม่ใช้ Docker), React 19 + Vite และ Google Gemini API

---

## 1. จุดเด่นและฟีเจอร์หลัก (Key Features)

1. **ระบบจัดการสต็อกสินค้า (Catalog & Inventory):**
   * ค้นหาสินค้าตามชื่อ, รหัสชิ้นส่วน, บาร์โค้ด, แบรนด์ และหมวดหมู่
   * ตรวจสอบยอดสต็อกคงเหลือ ยอดที่ใช้ได้จริง และยอดจอง แยกตามคลังสินค้าและล็อต
   * ระบบความปลอดภัย: ซ่อนข้อมูลต้นทุน (`unit_cost`) และราคาขาย ไม่เปิดเผยแก่ผู้ใช้ทั่วไปหรือ LLM
2. **ระบบปรับปรุงยอดสต็อก (Stock Adjustments & Approval):**
   * บันทึกความเคลื่อนไหวผ่าน **Append-only Ledger** (`inventory.stock_ledger`) และคำนวณยอดด้วย Database Triggers (ห้าม `UPDATE` ยอดคงเหลือตรงๆ)
   * ระบบแบ่งสิทธิ์: พนักงาน (Staff) สร้างร่างเอกสาร (Draft) และผู้ดูแลระบบ (Admin) กดอนุมัติ (Approve)
   * ป้องกันปัญหา Race Condition ด้วย Advisory Locking ระดับแถวใน Transaction เดียวกัน
3. **แชตบอท AI ผู้ช่วยสต็อก (AI Stock Assistant):**
   * สนทนาภาษาไทยด้วย Google Gemini API ผ่านโครงสร้าง Decoupled `LlmProvider`
   * ใช้งาน Function Calling ดึงข้อมูลสต็อกและค้นหาสินค้าทดแทนจาก View เฉพาะ (`stock_app.v_chat_stock`)
   * ป้องกัน Prompt Injection ด้วย Thai Ground-truth Prompt และจำกัดโควตา (Token Tracking, Max turns, Length limits)
4. **ระบบแจ้งเตือนสต็อกต่ำ (Low-stock Alerts & Excel Export):**
   * ตรวจสอบสินค้าที่ยอดคงเหลือ `<= items.reorder_point` อัตโนมัติด้วย `node-cron`
   * รวบรวมสินค้าที่ขาดส่งให้อีเมลผู้จัดการคลังละ 1 ฉบับ พร้อมแนบไฟล์ Excel `.xlsx`
   * ป้องกัน Formula Injection (CSV/Excel) และมีระบบป้องกันการส่งอีเมลซ้ำซ้อนภายใน 24 ชม.
5. **ความปลอดภัยระดับองค์กร (Enterprise Security):**
   * รหัสผ่าน Argon2id พร้อมระบบล็อกเอาต์ (Lockout) เมื่อเดาผิดเกิน 5 ครั้ง
   * Session Cookie แบบ `httpOnly`, `SameSite=Strict`
   * สิทธิ์ RBAC บังคับที่ Fastify Pre-handler ทุก Endpoint และบันทึกประวัติการกระทำลง `core.audit_logs`

---

## 2. ข้อมูลบัญชีสำหรับทดสอบระบบ (Test Accounts)

| บทบาท (Role) | อีเมล (Email) | รหัสผ่าน (Password) | สิทธิ์การเข้าถึง |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@cirrusmarine.com` | `CirrusMarine2026!` | จัดการได้ครบทุกส่วน (อนุมัติใบปรับสต็อก, สั่งตรวจส่งแจ้งเตือน) |
| **Staff** | `staff@cirrusmarine.com` | `CirrusMarine2026!` | ดูสต็อก, คุยกับแชตบอท, **สร้างร่างใบปรับสต็อก** ได้ (ไม่อนุมัติ) |
| **Viewer** | `viewer@cirrusmarine.com` | `CirrusMarine2026!` | อ่านข้อมูลอย่างเดียว (Read-only) |

---

## 3. วิธีการติดตั้งและเริ่มต้นใช้งาน (Getting Started)

### ความต้องการของระบบ
* **Node.js:** 20 LTS หรือ 22 LTS
* **PostgreSQL:** เวอร์ชัน 18 (หรือ 16+) รันที่ `localhost:5432`

### ขั้นตอนติดตั้ง
1. คัดลอกและตั้งค่า `.env`:
   ```powershell
   Copy-Item .env.example .env
   ```
2. ติดตั้ง Dependencies และทดสอบการทำงาน:
   ```powershell
   # ติดตั้ง Backend & Frontend
   npm install --prefix backend
   npm install --prefix frontend

   # รัน Typecheck และ Automated Tests (67 tests)
   powershell -File scripts/dev.ps1 typecheck
   powershell -File scripts/dev.ps1 test
   ```

3. รันระบบสำหรับการพัฒนา (เปิด 2 หน้าต่าง PowerShell):
   * **Terminal 1 (Backend):**
     ```powershell
     powershell -File scripts/dev.ps1 run
     ```
     *(เปิดที่ http://127.0.0.1:3000)*
   * **Terminal 2 (Frontend):**
     ```powershell
     powershell -File scripts/dev.ps1 frontend
     ```
     *(เปิดที่ http://localhost:5173)*

---

## 4. คำสั่งอำนวยความสะดวก (`scripts/dev.ps1`)

| คำสั่ง | คำอธิบาย |
| :--- | :--- |
| `.\scripts\dev.ps1 run` | เริ่มรัน Fastify Backend ในโหมด Development (Watch mode) |
| `.\scripts\dev.ps1 frontend` | เริ่มรัน Vite Frontend UI |
| `.\scripts\dev.ps1 test` | รันชุดทดสอบ Vitest / Node Test ทั้งหมด (67 Tests) |
| `.\scripts\dev.ps1 typecheck` | ตรวจสอบ TypeScript ทั้ง Backend และ Frontend |
| `.\scripts\dev.ps1 build` | สร้าง Production Bundle สำหรับ Deploy |
| `.\scripts\dev.ps1 migrate` | ปรับปรุงโครงสร้างฐานข้อมูลด้วย Drizzle Kit |
| `.\scripts\dev.ps1 backup` | สั่งสำรองข้อมูลฐานข้อมูล PostgreSQL อัตโนมัติ (`.dump`) |
| `.\scripts\dev.ps1 audit` | ตรวจสอบช่องโหว่ความปลอดภัยของ Dependencies (`npm audit`) |

---

## 5. เอกสารประกอบโครงการ (Project Documentation)

* [docs/requirements.md](file:///c:/Users/USER/Desktop/stock-system/docs/requirements.md): ข้อกำหนดทางธุรกิจและการตัดสินใจด้านข้อมูล
* [docs/architecture.md](file:///c:/Users/USER/Desktop/stock-system/docs/architecture.md): แผนภาพสถาปัตยกรรมและ Sequence Diagrams
* [docs/security.md](file:///c:/Users/USER/Desktop/stock-system/docs/security.md): Threat Model (STRIDE) และ Security Checklist
* [docs/deploy.md](file:///c:/Users/USER/Desktop/stock-system/docs/deploy.md): คู่มือการ Deploy บน Windows Server / Linux ด้วย PM2 หรือ NSSM
* [docs/updates/2026-11-21-daily-update.md](file:///c:/Users/USER/Desktop/stock-system/docs/updates/2026-11-21-daily-update.md): บันทึกสรุปการอัปเดตระบบและแก้ไขปัญหาประจำวัน (21 พ.ย. 2026)
* [docs/updates/2026-11-23-daily-update.md](file:///c:/Users/USER/Desktop/stock-system/docs/updates/2026-11-23-daily-update.md): บันทึกสรุปการอัปเดตระบบเบิก-รับหลายรายการและปรับปรุง UX ประจำวัน (23 พ.ย. 2026)
* [docs/updates/2026-11-24-daily-update.md](file:///c:/Users/USER/Desktop/stock-system/docs/updates/2026-11-24-daily-update.md): บันทึกสรุปการพัฒนาโมดูล Stock Movements, ระบบสำรองข้อมูล และการวิเคราะห์โครงสร้างเบิก-คืน-ขาย ประจำวัน (24 พ.ย. 2026)
