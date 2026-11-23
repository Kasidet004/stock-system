# รายงานสถานะโครงการ

อัปเดตล่าสุด: 19 พฤศจิกายน 2026

## สรุป

- **Phase 0 — โครงโปรเจกต์:** เสร็จแล้ว
- **Phase 1 — Database & Models:** เสร็จแล้ว ใช้ schema ที่โหลดไว้ในฐาน `stockdb`
- **Phase 2 — Auth & RBAC:** โค้ดหลักเสร็จแล้ว แต่ยังไม่ได้สร้างบัญชีแอดมินจริง เพราะยังไม่ได้ตั้ง `ALLOWED_EMAIL_DOMAINS` และข้อมูลผู้ดูแลใน `.env`
- **Phase 3 — Stock API & Business Logic:** เสร็จแล้ว
- **Phase 4 — Low-stock Alert:** เสร็จสมบูรณ์ (ตรวจสต็อกต่ำ, รวมเมลต่อผู้รับ, แนบ Excel กัน formula injection, กันส่งซ้ำ, job scheduler)
- **Phase 5 — Chatbot:** ยังไม่เริ่ม (รอการยืนยันก่อนเริ่ม)
- **Phase 6–7:** ยังไม่เริ่ม

จะเริ่ม Phase 5 หลังผู้ใช้ยืนยันเท่านั้น

## งานที่ยังเหลือ แยกตาม Phase

### Phase 0 — Environment & โครงโปรเจกต์

เสร็จแล้ว ไม่มีงานค้างใน Phase นี้

### Phase 1 — Database & Models

เสร็จแล้ว: introspection schema, migrations ใน `stock_app`, ข้อมูล seed ปลอม และ DB roles/grants พื้นฐานทำงานแล้ว

### Phase 2 — Auth & RBAC

- ตั้ง `ALLOWED_EMAIL_DOMAINS` และค่าผู้ดูแลใน `.env` จากนั้นรัน `auth:bootstrap-admin` เพื่อสร้างแอดมินจริง
- เพิ่มวิธีสร้างบัญชี staff/viewer และบัญชีทดสอบแบบปลอดภัย (ยังไม่มีเครื่องมือ provision บัญชีทั่วไป)
- ยังไม่มี SSO, ยืนยันอีเมล, ลืมรหัสผ่านทางอีเมล หรือ MFA; ต้องกำหนดภายหลังหากต้องการใช้

### Phase 3 — Stock API & Business Logic

**สถานะ: เสร็จแล้วในขอบเขตที่ตกลง** — routes อ่าน/ค้นหาและ adjustment lifecycle, ตรวจสิทธิ์ตาม role/คลัง/เจ้าของ draft, migration แก้ trigger เดิม, และทดสอบ approval แบบ concurrent พร้อม rollback

### Phase 4 — Low-stock Alert

**สถานะ: เสร็จสมบูรณ์** — ดูรายละเอียดใน `docs/phase4-status.md`: Excel builder พร้อมมาตรการกัน formula injection, Handlebars templates (HTML/Text), email sender (.eml ในเครื่อง และ SMTP), การป้องกันส่งซ้ำด้วย `stock_app.alert_log` และ window 24 ชั่วโมง, การเคารพ opt-out ใน notification preferences, node-cron background scheduler, และ API `/api/alerts/history` และ `/api/alerts/check`

### Phase 5 — Chatbot

- ยังไม่มี endpoint แชต, tool functions, system prompt หรือ LLM provider
- ก่อนเชื่อมต่อ Gemini ต้องกำหนด `GEMINI_API_KEY` และ `CHAT_MODEL` ใน `.env` และยืนยันข้อจำกัดความเป็นส่วนตัวก่อนใช้ข้อมูลจริง; ระหว่างพัฒนาต้องใช้ข้อมูลปลอม
- ยังต้องทำ rate limit, จำกัด tool calls/ความยาวประวัติ, log token แบบไม่เปิดเผยข้อมูลอ่อนไหว และทดสอบ prompt injection

### Phase 6 — Frontend

- ยังไม่มีหน้าเว็บ React/Vite สำหรับ login, รายการสินค้า, ปรับสต็อก, แชต หรือ admin
- จะเริ่มหลัง API และขั้นตอนอนุมัติสต็อกของ Phase 3 เสถียรแล้ว

### Phase 7 — Hardening & Deploy

- ยังไม่ได้ทบทวน security checklist ครบ, ทำ load test, ทดสอบ backup/restore หรือเขียนคู่มือ deploy
- ต้องเลือกเป้าหมาย deploy และตรวจ TLS, CORS, log, dependency audit, secret management และการกู้คืนข้อมูลก่อนใช้งานจริง

## สิ่งที่ทำใน Phase 3 แล้ว

- เพิ่ม `GET /api/products` สำหรับค้นหาด้วยรหัส/ชื่อสินค้า หมวด ยี่ห้อ และกลุ่มสินค้าทดแทน พร้อมแบ่งหน้า
- เพิ่ม `GET /api/products/:itemId/stock` สำหรับดูยอดรวมและยอดแยกคลัง โดยรวมยอดตามคลังและ lot
- เส้นทาง stock ทุกตัวบังคับ session และ permission แยกตามงาน: `inventory.read`, `inventory.create`, `inventory.update`, และ `inventory.approve`
- บังคับ session และ permission `inventory.read` ที่ backend; ใช้ parameterized SQL และเก็บปริมาณเป็นข้อความทศนิยม
- ไม่ส่งต้นทุนหรือราคาขายกลับจาก API
- เพิ่ม role mapping ในโค้ด bootstrap โดยใช้ตาราง RBAC เดิม: viewer อ่านได้, staff อ่าน/สร้าง/แก้ draft, admin มีสิทธิ์อนุมัติและสิทธิ์ที่กำหนดเพิ่ม (ยังไม่ได้สร้างบัญชี/role จริง เพราะยังไม่ได้รัน bootstrap)
- จำกัดสิทธิ์ `app_rw`: อ่านต้นทุนไม่ได้ และเขียน `stock_balances` หรือ `stock_ledger` โดยตรงไม่ได้
- เพิ่ม migration `0006_secure-stock-adjustment-approval.sql` สำหรับฟังก์ชันอนุมัติใน `stock_app` และ role `stock_adjuster` แบบ `NOLOGIN`; migration นี้ติดตั้งแล้วใน `stockdb`
- เพิ่ม migration `0007_fix-stock-balance-sync.sql` ให้อัปเดต balance ที่มีอยู่ก่อน และปฏิเสธ movement ติดลบเมื่อไม่มี balance เดิม; ติดตั้งแล้วโดยไม่เปลี่ยนตาราง/คอลัมน์หรือให้ `app_rw` เขียน balance โดยตรง
- owner ของ trigger function ยังคงเป็น `postgres` ตาม schema; `README.md` ระบุให้ใช้ admin URL เฉพาะตอนรัน migration 0007 เพราะ `migrator` ไม่ได้เป็นเจ้าของ function
- เพิ่ม `POST /api/stock/adjustments`, `GET /api/stock/adjustments/:adjustmentId`, `PATCH /api/stock/adjustments/:adjustmentId/lines/:lineId`, และ `POST /api/stock/adjustments/:adjustmentId/approve`
- ทดลองด้วย `app_rw`: สร้าง/อ่าน/แก้ draft ได้ภายใต้ขอบเขตสิทธิ์; approval ทำผ่านฟังก์ชัน security definer เท่านั้น
- เพิ่ม integration tests สำหรับการ serialize approval พร้อมกัน, rollback เมื่อ approval ไม่ผ่าน, การห้าม staff ที่ไม่ใช่ manager, และการซ่อน draft ของผู้อื่น
- หลัง review เพิ่มการตรวจ manager ปัจจุบันทั้งตอนอ่าน header และรายละเอียด draft; ผู้สร้างเดิมจะอ่านต่อไม่ได้เมื่อไม่ได้ดูแลคลังนั้นแล้ว

## สิ่งที่ยังค้าง

ไม่มีงานค้างที่บล็อกการปิด Phase 3 ในขอบเขตปัจจุบัน

ข้อจำกัดของขอบเขตนี้: สินค้าที่ติดตามราย serial ยังปรับผ่านเอกสารนี้ไม่ได้; API สร้าง/ลบสินค้าและการยกเลิกเอกสารยังไม่ได้ทำ

## ผลตรวจล่าสุด

- `npm.cmd run typecheck --prefix backend` — ผ่าน
- `npm.cmd test --prefix backend` — ผ่าน 38/38 รายการ (รวม PostgreSQL integration tests)
- `npm.cmd run build --prefix backend` — ผ่าน
- เปิด backend ได้ และ `GET /api/products` ตอบ `401` เมื่อไม่มี session ตามที่ควร
- integration tests ใช้ข้อมูล seed ปลอม ลบ draft ทดสอบ และ rollback approval transaction
- integration test ตรวจการ serialize และความสอดคล้อง balance/ledger ภายใน rollback transaction; ยังไม่ได้ทดสอบกรณี commit approval แรกแล้วให้ approval ที่แข่งกันดำเนินต่อ เพราะต้องใช้ฐานทดสอบที่ทิ้งได้เพื่อไม่ให้เกิด ledger movement ค้าง
- grants ของ `app_rw` ตรวจด้วย integration test: เขียน balance/ledger โดยตรงไม่ได้ และเรียกฟังก์ชันอนุมัติผ่าน `stock_app` ได้

## บัญชีผู้ใช้และการตั้งค่า

- ระบบ auth ใช้ `core.users` เป็นข้อมูลผู้ใช้ และ `core.user_accounts.password_hash` เก็บ Argon2id hash
- มีคำสั่ง bootstrap สำหรับแอดมินคนแรก แต่ยังไม่ได้รัน เพราะต้องใส่ domain องค์กรและข้อมูลผู้ดูแลใน `.env` ก่อน
- ยังไม่มีเครื่องมือสร้างบัญชีพนักงานหรือบัญชีทดสอบแบบครบชุด; bootstrap ปัจจุบันเตรียม role/permission เริ่มต้นเท่านั้น
- ยังไม่มี SSO, ยืนยันอีเมล, หรือลืมรหัสผ่านทางอีเมล

## ไฟล์และเอกสารที่เกี่ยวข้อง

- แผน Phase 3: `docs/superpowers/plans/2026-11-19-phase3-stock-api.md`
- API: `backend/src/api/stock.ts`
- อ่าน/ค้นหาสต็อก: `backend/src/services/stock-service.ts`, `backend/src/repositories/stock-repository.ts`
- adjustment lifecycle: `backend/src/services/stock-adjustment-service.ts`, `backend/src/repositories/stock-adjustment-repository.ts`
- migrations ล่าสุด: `backend/migrations/0007_fix-stock-balance-sync.sql`
- สิทธิ์ฐานข้อมูล: `scripts/db-roles.sql`
