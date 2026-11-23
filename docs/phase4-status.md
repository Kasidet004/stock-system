# รายงานสถานะโครงการ (Phase 4 — Low-stock Alert)

อัปเดตล่าสุด: 19 พฤศจิกายน 2026

## สรุปภาพรวม

- **Phase 0 — โครงโปรเจกต์:** เสร็จแล้ว
- **Phase 1 — Database & Models:** เสร็จแล้ว
- **Phase 2 — Auth & RBAC:** เสร็จแล้ว (รอบันทึกค่าโดเมนเพื่อ bootstrap แอดมินจริง)
- **Phase 3 — Stock API & Business Logic:** เสร็จแล้ว (อ่าน ค้นหา ปรับยอด อนุมัติ)
- **Phase 4 — Low-stock Alert:** เสร็จแล้ว
- **Phase 5 — Chatbot:** **เสร็จสมบูรณ์**
- **Phase 6 — Frontend:** ยังไม่เริ่ม (รอการยืนยันก่อนเริ่ม)
- **Phase 7 — Hardening & Deploy:** ยังไม่เริ่ม

---

## สิ่งที่ทำใน Phase 4 — Low-stock Alert

1. **Excel Builder (`backend/src/notifications/excelBuilder.ts`)**:
   - สร้างไฟล์รายงาน `.xlsx` ด้วย `exceljs`
   - **มาตรการป้องกัน Formula Injection**: ฟิลด์ข้อความ (รหัสสินค้า, ชื่อสินค้า, บาร์โค้ด, หมวดหมู่, ยี่ห้อ, คลัง) ที่ขึ้นต้นด้วย `=`, `+`, `-`, `@` จะถูก escape ด้วยเครื่องหมาย `'` เสมอ
   - จัดรูปแบบหัวตาราง, สี Teal (`#0F766E`), Zebra striping, กำหนดความกว้างคอลัมน์, และฟอร์แมตตัวเลขปริมาณทศนิยม 3 ตำแหน่ง (`#,##0.000`)

2. **Handlebars Email Templates (`backend/src/notifications/templates/`)**:
   - `lowStock.html.hbs`: เทมเพลตอีเมล HTML ภาษาไทย แสดงตารางสินค้าที่ต่ำกว่าเกณฑ์ พร้อมรายละเอียดรหัส ชื่อ คลัง คงเหลือ จุดสั่งซื้อ และยอดที่ควรสั่งซื้อขั้นต่ำ พร้อมกล่องแจ้งเตือนไฟล์แนบ
   - `lowStock.txt.hbs`: เทมเพลตรองรับ Plain Text สำหรับโปรแกรมอ่านอีเมลที่ไม่เปิด HTML
   - `templateRenderer.ts`: ฟังก์ชัน Compile และ Render เทมเพลต

3. **Email Transport (`backend/src/notifications/emailSender.ts`)**:
   - รองรับ 2 โหมด:
     - **โหมด Local Dev (ค่าเริ่มต้น):** บันทึกอีเมลเป็นไฟล์ `.eml` (มาตรฐาน RFC 2822 พร้อมไฟล์แนบ) ลงในโฟลเดอร์ `tmp/emails/` สำหรับเปิดตรวจดูด้วยโปรแกรมอีเมลในเครื่อง หรือใช้ตรวจสอบในการทดสอบอัตโนมัติ
     - **โหมด SMTP:** รองรับเชื่อมต่อไปยัง Mailpit หรือเซิร์ฟเวอร์ SMTP เมื่อกำหนด `SMTP_HOST` ใน `.env`

4. **Alert Repository (`backend/src/repositories/alert-repository.ts`)**:
   - `findLowStockCandidates()`: ค้นหาสินค้า active ที่ไม่ใช่ service ซึ่งยอดคงเหลือรวมทุกคลัง (`SUM(quantity_on_hand)`) ต่ำกว่าหรือเท่ากับ `reorder_point`
   - ค้นหาผู้จัดการคลังเฉพาะคลังที่ถือครองสินค้านั้น (หรือ fallback สู่คลัง default หากสินค้านั้นยังไม่มี balance ในคลังใดเลย)
   - `isEmailNotificationEnabled()`: ตรวจสอบความยินยอมรับอีเมลจาก `core.notification_preferences` (เคารพค่า opt-out ของผู้ใช้)
   - `getLastSentAlertTime()`: ดึงประวัติการส่งสำเร็จล่าสุดจาก `stock_app.alert_log`
   - `createAlertLog()` / `updateAlertLogDelivery()`: บันทึกประวัติและสถานะการส่ง (`pending`, `sent`, `failed`)
   - `getAlertHistory()`: API query ประวัติการแจ้งเตือน พร้อมแบ่งหน้า (Pagination)

5. **Alert Service (`backend/src/services/low-stock-alert-service.ts`)**:
   - รวมสินค้าที่ขาดของผู้จัดการคลังคนเดียวกันเป็น **1 อีเมลต่อผู้รับ** (ไม่ส่งทีละชิ้น)
   - แนบไฟล์รายงาน Excel รายการสินค้าของผู้จัดการคนนั้น
   - **ระบบป้องกันการส่งซ้ำ (Duplicate suppression)**: หากสินค้าชิ้นนั้นเคยแจ้งเตือนผู้รับคนเดิมไปแล้วในระยะเวลา repeat interval (ค่าเริ่มต้น: 24 ชั่วโมง) จะไม่ส่งซ้ำ เว้นแต่ระบุ `force: true`
   - บันทึกการส่งลง `stock_app.alert_log` ทุกขั้นตอน

6. **Job Scheduler & CLI Runner (`backend/src/jobs/`)**:
   - `scheduler.ts`: ตั้งรอบตรวจอัตโนมัติด้วย `node-cron` ตามค่า `LOW_STOCK_ALERT_CRON` (ค่าเริ่มต้น: ทุกวัน เวลา 08:00 น. `0 8 * * *`)
   - `check-low-stock.ts`: Script รันการตรวจสต็อกต่ำผ่าน CLI (`npm run job:check-low-stock` หรือ `npm run job:check-low-stock -- --force`)

7. **API Endpoints (`backend/src/api/alerts.ts`)**:
   - `GET /api/alerts/history`: ดูประวัติการแจ้งเตือนย้อนหลัง (ต้องมีสิทธิ์ `inventory.read`)
   - `POST /api/alerts/check`: ผู้ดูแลระบบสั่งรันการตรวจสต็อกต่ำและส่งแจ้งเตือนทันที (ต้องมีสิทธิ์ `inventory.approve`)

8. **Security & Permissions**:
   - อัปเดต `scripts/db-roles.sql` เพิ่ม `GRANT SELECT ON core.notification_preferences TO app_rw`
   - ไม่มี endpoint หรืออีเมลใดเปิดเผยราคาขายหรือต้นทุนสินค้า (`unit_cost`, `unit_sell_price`)

---

## ผลการทดสอบ (Test Results)

- `npm run typecheck --prefix backend` — ผ่าน (0 errors)
- `npm run build --prefix backend` — ผ่าน
- `npm test --prefix backend` — ผ่านทั้งหมด **53 / 53 รายการ**
  - Unit tests: Excel builder, formula injection protection, email templates, email sender `.eml`, low stock alert service, duplicate suppression, opt-out logic, scheduler
  - API tests: `/api/alerts/history` (auth & permission guards), `/api/alerts/check`
  - Integration tests: PostgreSQL integration tests ภายใต้สิทธิ์ `app_rw`
