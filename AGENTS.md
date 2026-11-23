# PROJECT PROMPT: ระบบจัดการสต็อกสินค้า + แชตบอท + แจ้งเตือนสินค้าใกล้หมด

> ไฟล์นี้คือ "คำสั่งหลัก" สำหรับ AI agent อ่านให้ครบก่อนเริ่มทำงานทุกครั้ง
> ถ้าข้อมูลไม่พอหรือคลุมเครือ ให้ **ถามผู้ใช้ก่อน** ห้ามเดาเอง โดยเฉพาะเรื่อง schema และ security

---

## 1. เป้าหมายโปรเจกต์

สร้างระบบภายในองค์กรเพื่อลดขั้นตอนการทำงานของพนักงาน ประกอบด้วย

1. **ระบบจัดการสต็อกสินค้า** (CRUD สินค้า, ปรับสต็อก, ประวัติการเคลื่อนไหว)
2. **ระบบผู้ใช้ + Role** (ผู้ใช้ทั่วไป / พนักงานฝ่ายที่เกี่ยวข้อง / admin)
3. **แชตบอท** ตอบคำถามเรื่องสินค้า เช่น "สินค้า X เหลือเท่าไหร่", "มีสินค้าลักษณะนี้ไหม"
4. **ระบบแจ้งเตือนสต็อกต่ำ** เมื่อสินค้าต่ำกว่าเกณฑ์ ส่งอีเมล (เทมเพลต + ข้อมูลที่เปลี่ยนตามสินค้า) พร้อมแนบไฟล์ Excel ไปยังพนักงานฝ่ายที่เกี่ยวข้อง
5. **Security** ตั้งแต่เริ่มต้น ไม่ใช่มาเพิ่มทีหลัง

---

## 2. กฎการทำงานของ agent (สำคัญ)

- ทำงานทีละ Phase ตามหัวข้อที่ 7 จบแต่ละ Phase ให้สรุปสิ่งที่ทำ + วิธีทดสอบ แล้ว **รอผู้ใช้ยืนยัน** ก่อนไปต่อ
- **Schema คือแหล่งความจริง**: อ่านไฟล์ `docs/schema/schema_dump_38_improved.*` ก่อนออกแบบ model ใดๆ
  - ห้ามเปลี่ยนชื่อตาราง/คอลัมน์เอง ถ้าจะแก้ ต้องเสนอเป็น migration และขออนุมัติก่อน
  - ถ้าไม่พบไฟล์ ให้หยุดและแจ้งผู้ใช้
- **สภาพแวดล้อมนี้ไม่ใช้ Docker**: PostgreSQL ติดตั้งบนเครื่องผู้ใช้ที่ `localhost:5432` ห้ามสร้าง `docker-compose.yml`, `Dockerfile` หรือ Makefile
  ผู้ใช้ใช้ Windows: คำสั่งทุกอย่างต้องรันได้ใน PowerShell
- ห้าม hardcode secret / รหัสผ่าน / API key ในโค้ดหรือ git ใช้ `.env` เท่านั้น (และมี `.env.example`)
- การเพิ่ม/แก้โครงสร้าง DB ต้องผ่าน migration (drizzle-kit) ห้ามแก้ตารางมือ และต้องทำตามข้อ 3A (โดยเฉพาะ: ห้ามแก้ตารางเดิมของระบบ, ห้าม UPDATE ยอดสต็อกตรงๆ)
- เขียน test ควบคู่กับโค้ด อย่างน้อย business logic หลัก, auth/permission, และการตรวจสต็อกต่ำ
- **ภาษาเดียวทั้งระบบ: TypeScript** (strict mode) ห้ามมี Python ในโปรเจกต์ ห้ามใช้ `any` ถ้าไม่จำเป็น ใส่ JSDoc สั้นๆ ที่ฟังก์ชันสำคัญ และตั้งชื่อสื่อความหมาย
- ห้ามติดตั้ง dependency เกินจำเป็น ถ้าจะเพิ่ม library ให้บอกเหตุผล
- ข้อความตอบผู้ใช้ปลายทาง (UI, อีเมล, แชตบอท) เป็น **ภาษาไทย** เป็นค่าเริ่มต้น

---

## 3. Tech Stack (ข้อเสนอเริ่มต้น — ผู้ใช้ปรับได้)

| ส่วน | เลือกใช้ | เหตุผลย่อ |
|---|---|---|
| Database | **PostgreSQL 18** (ผู้ใช้ติดตั้งแล้ว; ใช้ 16 ขึ้นไปได้) | ACID, transaction ดี, row-level security, full-text search, JSONB, ฟรี |
| Runtime | **Node.js 22 LTS** (หรือ 20 LTS) + TypeScript strict | ภาษาเดียวทั้ง backend/frontend |
| Backend | **Fastify** + `zod` (validation) | เร็ว, เบา, type-safe |
| ORM / Migration | **Drizzle ORM** + `drizzle-kit` | รองรับ CHECK constraint และ `SELECT ... FOR UPDATE`; ใช้ `drizzle-kit pull` อ่านโครงสร้างจาก DB ที่โหลด schema ผู้ใช้แล้ว |
| DB driver | `pg` (node-postgres) | |
| Frontend | React + Vite + TypeScript | |
| Background jobs | **node-cron** (เริ่มง่าย) → `pg-boss` (queue บน PostgreSQL เอง ไม่ต้องมี Redis) ถ้าต้องการ retry | ตรวจสต็อก/ส่งเมลเป็นรอบ |
| Email | SMTP ขององค์กร / Microsoft Graph / Google Workspace (ดูข้อ 5.3) | |
| Excel | `exceljs` | |
| Email | `nodemailer` | |
| Email template | `handlebars` หรือ `mjml` (HTML + plain text) | |
| Password hash | `argon2` | |
| SSO (ถ้าใช้) | `openid-client` | |
| Chatbot LLM | **Google Gemini API** (ระดับฟรี) ผ่าน SDK `@google/genai` ใช้ **function calling** — ครอบด้วย interface `LlmProvider` เพื่อสลับเจ้าได้ (เช่น Claude `@anthropic-ai/sdk`) | ดูข้อ 5.4 |
| Environment | **ไม่ใช้ Docker** — PostgreSQL ติดตั้งตรงบนเครื่อง (Windows), จัดการ package ด้วย `npm` | ผู้ใช้ติดตั้ง Docker ไม่ได้ |
| Test | Vitest (+ supertest/`fastify.inject`) | |
| Lint/Format | ESLint + Prettier | |

> ถ้าผู้ใช้ระบุ stack อื่นมาแล้ว ให้ยึดตามนั้นและปรับตารางนี้

---

## 3A. ข้อเท็จจริงของ schema ที่ตรวจแล้ว (อ่านก่อนเขียนโค้ดทุกครั้ง)

ไฟล์ `schema_dump_38_improved.sql` เป็น pg_dump จาก PostgreSQL 18.6 แบบ **schema อย่างเดียว ไม่มีข้อมูล** ไม่มี GRANT/ROLE และไม่มี Row Level Security ทุกตารางเป็นของ `postgres` และใช้ `uuid` เป็น primary key

**ขอบเขต**: schema นี้เป็นระบบ ERP ขนาดใหญ่ (16 schema, ประมาณ 130 ตาราง) แต่โปรเจกต์นี้เกี่ยวข้องเฉพาะ
- `core` (users, user_accounts, user_profiles, roles, user_roles, permissions, role_permissions, modules, departments, employees, notifications, notification_preferences, audit_logs, organization)
- `inventory` (items, item_categories, brands, units, companies, warehouses, warehouse_locations, stock_balances, stock_location_balances, stock_ledger, stock_reservations, item_lots, item_units, item_suppliers, และเอกสารต่างๆ เช่น requisitions, purchase_receipts, stock_adjustments, stock_transfers)
- `procurement.suppliers` (อ่านอย่างเดียว ถ้าจำเป็น)

**ห้ามแตะ** schema อื่น (`hr`, `accounting`, `crm`, `fleet`, `assets`, `projects`, `sales`, `operations`, `documents`, `portal`, `performance`, `automation`) โดยเฉพาะ `hr` (เงินเดือน/ข้อมูลบุคคล) และ `accounting` ห้ามให้ role ของแอปหรือแชตบอทมีสิทธิ์เข้าถึง และห้ามสร้าง Drizzle schema ของส่วนนั้น (ตั้ง `schemaFilter` ให้เฉพาะ `core`, `inventory`, `procurement`)

**ตรรกะธุรกิจอยู่ใน DB แล้ว (trigger 180 ตัว, function 114 ตัว)**
- `inventory.stock_ledger` เป็น **append-only** (UPDATE/DELETE ถูกปฏิเสธโดย trigger) การเปลี่ยนสต็อกทำโดย **INSERT แถวใหม่เข้า `stock_ledger`** (`movement_type`: receipt, issue, return, adjustment, sale, transfer_out, transfer_in, borrow_out, borrow_return, sales_return, supplier_return, disposal; `quantity` เป็น + หรือ − และห้ามเป็น 0) แล้ว trigger `sync_stock_balance` จะอัปเดต `stock_balances` และ `stock_location_balances` ให้เอง
- **ห้าม UPDATE `stock_balances` หรือ `stock_location_balances` ตรงๆ เด็ดขาด**
- เอกสารอย่าง `requisitions`, `purchase_receipts`, `stock_adjustments`, `stock_transfers`, `stock_disposals`, `stock_counts` มี trigger ตรวจ lifecycle และตัดสต็อกเมื่อเปลี่ยนสถานะ ถ้าจะใช้ ให้ใช้ผ่านสถานะตามที่ trigger กำหนด ไม่ข้ามไป INSERT ledger เอง ก่อนทำฟีเจอร์ปรับสต็อก ให้อ่านฟังก์ชันที่เกี่ยวข้องในไฟล์ `.sql` ก่อน และถามผู้ใช้ว่าต้องการปรับสต็อกแบบไหน
- `stock_balances` มี CHECK: `quantity_on_hand >= 0`, `quantity_reserved >= 0`, `quantity_reserved <= quantity_on_hand` จำนวนคงเหลือที่ใช้ได้จริง = `quantity_on_hand - quantity_reserved`
- สต็อกแยกตาม **คลัง (`warehouse_id`) และล็อต (`lot_id`)** ยอดรวมของสินค้า = SUM ข้ามคลังและล็อต
- `stock_ledger.location_id` เป็น NOT NULL แต่มี trigger `stock_ledger_resolve_location` และแต่ละคลังมี location `DEFAULT` สร้างให้อัตโนมัติ
- DB ใช้ error code เฉพาะ (เช่น `IV004`) ให้แปลง error จาก DB เป็นข้อความที่ผู้ใช้อ่านเข้าใจ อย่าส่งข้อความดิบให้ผู้ใช้

**สินค้า (`inventory.items`)**
- ฟิลด์หลัก: `part_name`, `part_no`, `barcode`, `item_type` (part, product, service, tool), `unit_cost`, `unit_sell_price`, `tax_rate`, `reorder_point` (nullable), `is_active`, `category_id`, `brand_id`, `unit_id`, `company_id`, `equivalent_group_id`, `tracking_type` (none, by_lot, by_serial)
- ไม่มีคอลัมน์ `is_deleted` ใช้ `is_active` แทน (ห้ามลบจริง)
- `reorder_point` เป็นค่าต่อสินค้า ไม่แยกต่อคลัง และ **ไม่มีคอลัมน์ฝ่ายที่รับผิดชอบสินค้า** (ดูข้อ 5.5)
- `equivalent_group_id` ใช้จัดกลุ่มสินค้าทดแทนกัน เหมาะกับคำถามของแชตบอทแนว "มีสินค้าลักษณะนี้ไหม"
- ปริมาณเป็น `numeric(12,3)` (ทศนิยมได้): ใน Node ห้ามแปลงเป็น `number` แบบลอยตัวแล้วคำนวณ ให้ใช้ string หรือไลบรารีทศนิยม (เช่น `decimal.js`)
- ข้อมูลอ่อนไหว: `unit_cost`, `unit_sell_price`, `item_suppliers.unit_cost`, `stock_ledger.unit_cost_at_movement` ต้องแสดงเฉพาะ role ที่มีสิทธิ์ และห้ามส่งให้แชตบอท/LLM โดยไม่จำเป็น

**ผู้ใช้และสิทธิ์ (มี RBAC อยู่แล้ว ห้ามสร้างระบบ role ใหม่ซ้อน)**
- `core.users`: email, password_hash, external_subject (รองรับ SSO), department_id, is_active, access_scope (field_only, office_only, hybrid)
- `core.roles` (มี department_id), `core.user_roles`, `core.permissions` (module + action: create, read, update, delete, approve, export, revise), `core.role_permissions` มี trigger ตรวจความสัมพันธ์ role-ฝ่าย
- ข้อมูลซ้ำซ้อนที่ต้องถามผู้ใช้ว่าอันไหนคือแหล่งจริง: `users.department` (text) กับ `users.department_id`; `user_accounts.username/password_hash` กับ `users.username/password_hash`; `user_profiles.email` กับ `users.email` **ห้ามเดา**
- ยังไม่ทราบอัลกอริทึม hash ของ `password_hash` ที่มีอยู่ ต้องถามก่อนเขียนระบบล็อกอิน
- ถ้ามีตาราง `core.notifications` / `core.notification_preferences` (ช่องทาง in_app, email, push ต่อผู้ใช้ต่อโมดูล) ให้ใช้ร่วมกับระบบแจ้งเตือน และเคารพค่าที่ผู้ใช้ปิดไว้

**การโหลดและ migration**
- `public.schema_migrations` เป็นตารางของระบบเดิม ห้ามใช้หรือแก้ไข
- ใช้ไฟล์ `.sql` เป็น baseline: โหลดเข้า `stockdb` ครั้งเดียว แล้วใช้ `drizzle-kit pull` (พร้อม `schemaFilter`) สร้าง `schema.ts` อย่าใช้ `drizzle-kit generate` กับตารางเดิมเพื่อสร้าง/แก้โครงสร้างเดิม
- ตารางใหม่ที่โปรเจกต์นี้ต้องเพิ่ม (เช่น `alert_log`, ตารางจับคู่หมวดสินค้ากับฝ่ายผู้รับแจ้งเตือน) ให้อยู่ใน schema ใหม่ชื่อ `stock_app` เพื่อไม่ปนกับของเดิม และสร้างผ่าน migration ของ Drizzle เท่านั้น

---

## 4. โครงสร้างโฟลเดอร์โปรเจกต์

```
stock-system/
├── README.md                  # วิธีติดตั้ง/รัน
├── AGENTS.md                  # = ไฟล์นี้ (Codex อ่านไฟล์ชื่อนี้อัตโนมัติ)
├── .gitignore                 # ต้องมี .env, *.xlsx ตัวอย่างข้อมูลจริง, __pycache__, node_modules
├── .env.example               # ตัวอย่างตัวแปร (ห้ามใส่ค่าจริง)
├── scripts/dev.ps1            # คำสั่งลัดสำหรับ Windows PowerShell: run / test / migrate / lint
│
├── docs/
│   ├── schema/
│   │   └── schema_dump_38_improved.*   # ← schema ของผู้ใช้ (วางไว้ที่นี่)
│   ├── requirements.md        # ความต้องการธุรกิจ + คำตอบจากผู้ใช้
│   ├── architecture.md        # แผนภาพ/คำอธิบายระบบ
│   ├── security.md            # นโยบาย + threat model
│   └── decisions/             # ADR: บันทึกการตัดสินใจสำคัญ
│
├── backend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── drizzle.config.ts
│   ├── migrations/
│   ├── src/
│   │   ├── server.ts
│   │   ├── core/              # config (อ่าน .env), security, logging
│   │   ├── db/                # connection, schema.ts (ตาม schema ผู้ใช้), seed
│   │   ├── schemas/           # zod schemas (validation)
│   │   ├── api/               # routers: auth, users, products, stock, chat, alerts
│   │   ├── services/          # business logic (stock, alert, report)
│   │   ├── chatbot/           # system prompt, tool definitions, tool handlers
│   │   ├── notifications/
│   │   │   ├── emailSender.ts
│   │   │   ├── excelBuilder.ts
│   │   │   └── templates/     # lowStock.html.hbs, lowStock.txt.hbs
│   │   └── jobs/              # scheduler, check_low_stock
│   └── tests/
│
├── frontend/
│   ├── package.json
│   └── src/                   # pages: login, products, stock, chat, admin
│
├── scripts/                   # seed data, backup/restore, utilities
└── .github/workflows/         # CI: lint + test (ถ้าใช้ GitHub)
```

**Phase 0 ต้องสร้างโครงนี้ให้ครบ** พร้อมไฟล์ว่าง/README สั้นๆ ในแต่ละโฟลเดอร์หลัก

---

## 5. ข้อกำหนดเชิงฟีเจอร์

### 5.1 ผู้ใช้และสิทธิ์ (RBAC)

- ใช้ตาราง `core.users`, `roles`, `user_roles`, `permissions`, `role_permissions` ที่มีอยู่แล้ว (ดูข้อ 3A) **ห้ามสร้าง enum role ใหม่ (viewer/staff/admin) ซ้อน**
- สิทธิ์ตรวจจาก permission (module + action) ผ่าน role ของผู้ใช้ ถ้าโมดูล/permission ของสต็อกยังไม่มีในตาราง `core.modules` / `core.permissions` ให้ถามผู้ใช้ก่อนเพิ่ม
- ถามผู้ใช้ก่อนว่า "ผู้ใช้ทั่วไป" ในโปรเจกต์นี้ตรงกับ role ใด และ "พนักงานฝ่ายที่เกี่ยวข้อง" ตรงกับ role/ฝ่ายใดในข้อมูลจริง
- บังคับสิทธิ์ที่ **backend ทุก endpoint** (hook/middleware ของ Fastify) ห้ามพึ่ง frontend ซ่อนปุ่มอย่างเดียว
- ผูก user กับ **ฝ่าย (`department_id`)** เพื่อกำหนดว่าใครรับแจ้งเตือนสินค้าหมวดไหน

### 5.2 สต็อกสินค้า

- ฟิลด์สินค้าใช้ตาม `inventory.items` (ดูข้อ 3A) อย่าเพิ่มฟิลด์เองโดยไม่ถาม
- **การเปลี่ยนสต็อกทำผ่าน `inventory.stock_ledger` เท่านั้น** (INSERT แถวใหม่ หรือผ่านเอกสารที่มี trigger) ห้าม UPDATE ตาราง balance ตรงๆ
- ทำใน transaction เดียว และจัดการ error จาก CHECK constraint (สต็อกติดลบ) ให้ตอบผู้ใช้เป็นข้อความที่เข้าใจได้
- ปิดการใช้งานสินค้าด้วย `is_active = false` ไม่ลบจริง
- จุดสั่งซื้อใช้ `items.reorder_point` ที่มีอยู่แล้ว ห้ามสร้างคอลัมน์ threshold ซ้ำ
- ก่อนทำ Phase 3 ให้ถามผู้ใช้ว่าต้องการให้แอปทำอะไรกับสต็อกบ้าง (แค่ดู / รับเข้า / เบิก / ปรับยอด) เพราะระบบเดิมมีเอกสารและขั้นตอนอนุมัติของมันเอง

### 5.3 ผู้ใช้ที่เป็นพนักงานบริษัท / อีเมลองค์กร

ลำดับความเหมาะสม (ถามผู้ใช้ว่าองค์กรใช้อะไร):

1. **SSO ผ่าน OIDC** กับ Microsoft Entra ID (Microsoft 365) หรือ Google Workspace — แนะนำที่สุด
   - ไม่ต้องเก็บรหัสผ่านเอง, ปิดบัญชีพนักงานที่ลาออกแล้วเข้าระบบไม่ได้ทันที
   - จำกัด domain (เช่น `@company.com`) และตรวจ claim `hd`/`tid`
   - map กลุ่ม/ฝ่ายจาก IdP → role/department ในระบบ
2. ถ้าไม่มี SSO: สมัคร/ล็อกอินด้วยอีเมล + รหัสผ่าน
   - **ยืนยันอีเมลด้วยลิงก์** ก่อนเปิดใช้งาน
   - อนุญาตเฉพาะ domain องค์กร (allowlist)
   - Admin อนุมัติ role ก่อนได้สิทธิ์เพิ่ม (ค่าเริ่มต้นหลังสมัคร = role ที่มีสิทธิ์น้อยที่สุด) schema เดิมมี `core.user_invites` (เชิญด้วยอีเมล + token + วันหมดอายุ) ให้พิจารณาใช้แทนการสมัครเอง
   - พิจารณา MFA (TOTP)
3. อีเมลที่ใช้ล็อกอิน **ต้อง unique**, เก็บเป็น lowercase, และแยก "อีเมลล็อกอิน" ออกจาก "อีเมลรับแจ้งเตือน" ถ้าจำเป็น

### 5.4 แชตบอท

- ใช้ LLM + **tool use** เรียกฟังก์ชันที่เราเขียนเอง เช่น
  - `get_stock(product_code_or_name)` – จำนวนคงเหลือ
  - `search_products(query, filters)` – ค้นหาสินค้าตามลักษณะ (ชื่อ/หมวด/คุณสมบัติ)
  - `list_low_stock(department?)` – รายการที่ต่ำกว่าเกณฑ์
- **ห้ามให้ LLM สร้าง SQL เองแล้วรันตรงๆ** ฟังก์ชันทุกตัวใช้ parameterized query ผ่าน service layer
- ฟังก์ชันของบอทใช้ DB role แบบ **read-only** และเคารพสิทธิ์ของผู้ใช้ที่คุยอยู่ (ส่ง user context เข้า tool ทุกครั้ง)
- ข้อมูลที่ส่งให้ LLM: เฉพาะที่จำเป็น (ไม่ส่งข้อมูล user, ต้นทุน/ราคาที่ role นั้นไม่ควรเห็น)
- ป้องกัน prompt injection: ข้อมูลจากสินค้า/ผู้ใช้เป็น "data" ไม่ใช่ "คำสั่ง", จำกัดความยาว input, rate limit
- ถ้าไม่พบสินค้า ให้ตอบตรงๆ ว่าไม่พบ ห้ามเดา/แต่งตัวเลข
- **การเรียก LLM (ค่าเริ่มต้น: Gemini API ระดับฟรี)**:
  - สร้าง interface `LlmProvider` (เช่น `chat(messages, tools) -> response`) ไว้ที่ `backend/src/chatbot/llm/` แล้วเขียน `GeminiProvider` เป็นตัวแรก ห้ามให้ logic ของแชตบอทเรียก SDK ตรงๆ เพื่อให้สลับเป็น Claude หรือเจ้าอื่นได้โดยเพิ่ม provider ใหม่ + แก้ `.env`
  - เรียกจาก backend เท่านั้น ห้ามให้ frontend เห็นหรือถือ API key
  - ตัวแปรใน `.env` (ใส่ชื่อใน `.env.example` โดยไม่มีค่า): `LLM_PROVIDER=gemini`, `GEMINI_API_KEY=`, `CHAT_MODEL=` (ผู้ใช้เลือกชื่อโมเดลที่ระดับฟรีใช้ได้จากหน้า AI Studio rate limit; ห้าม hardcode ชื่อโมเดลในโค้ด เพราะโมเดลมีวันปลดระวาง)
  - ใช้ SDK `@google/genai` ตรวจเอกสารล่าสุดที่ ai.google.dev ก่อนเขียน อย่าเดาชื่อ method หรือชื่อโมเดลจากความจำ
  - ระดับฟรีมีโควตาต่อนาที/ต่อวัน (RPM/RPD) และรีเซ็ตตามเวลา Pacific: จัดการ HTTP 429 ด้วย retry แบบ exponential backoff และตอบผู้ใช้ว่าแชตไม่พร้อมชั่วคราว โดยระบบสต็อกส่วนอื่นต้องทำงานต่อได้
  - จำกัดความยาวประวัติแชต จำนวนรอบ tool call ต่อคำถาม และ max output tokens
  - **ความเป็นส่วนตัว**: ข้อมูลที่ส่งให้บริการระดับฟรีอาจถูกนำไปปรับปรุงผลิตภัณฑ์ของผู้ให้บริการ ระหว่างพัฒนาให้ใช้ **ข้อมูลปลอมเท่านั้น** ก่อนใช้ข้อมูลจริงต้องให้ผู้ใช้ยืนยันก่อนว่าเปลี่ยนไปใช้ระดับเสียเงินหรือตัวเลือกอื่นแล้ว
  - บันทึกจำนวน token ที่ใช้ต่อคำถามไว้ใน log เพื่อตรวจโควตา/ค่าใช้จ่าย
- เก็บ log การถาม-ตอบ (mask ข้อมูลอ่อนไหว)

### 5.5 แจ้งเตือนสต็อกต่ำ

- Job ตรวจเป็นรอบ (ค่าเริ่มต้น: ทุกชั่วโมง หรือวันละครั้งตอนเช้า — ถามผู้ใช้) และ/หรือ trigger ทันทีหลังตัดสต็อก
- เงื่อนไข: ยอดรวมที่ใช้ได้ของสินค้า (SUM `quantity_on_hand - quantity_reserved` ข้ามคลังและล็อต) `<= items.reorder_point` โดยตรวจเฉพาะสินค้า `is_active = true`, `reorder_point IS NOT NULL` และ `item_type` ไม่ใช่ `service` (ผู้ใช้ต้องยืนยันว่านับ "ยอดคงเหลือ" หรือ "ยอดที่ใช้ได้" และนับรวมทุกคลังหรือแยกคลัง)
- **กันส่งซ้ำ**: บันทึกตาราง `stock_app.alert_log` (สินค้า, สถานะ, เวลา) ส่งใหม่เมื่อ (ก) เพิ่งตกต่ำกว่าเกณฑ์, หรือ (ข) ครบรอบเตือนซ้ำที่กำหนด, และ reset เมื่อสต็อกกลับมาปกติ
- รวมสินค้าที่ขาดของ **ฝ่ายเดียวกันเป็น 1 อีเมล** (ไม่ส่งทีละชิ้น)
- อีเมล: HTML + plain text จากเทมเพลต Handlebars ตัวแปรเช่น `{{ department }}`, `{{ items }}` (ชื่อ, รหัส, คงเหลือ, เกณฑ์, จำนวนที่ควรสั่ง), `{{ generated_at }}`
- แนบ Excel (`.xlsx`) รายการสินค้าที่ขาด สร้างด้วย exceljs
  - **ป้องกัน formula injection**: ค่าที่ขึ้นต้นด้วย `= + - @` ให้ escape
- ส่งผ่าน queue/retry เมื่อส่งไม่สำเร็จ, บันทึกสถานะการส่ง
- ผู้รับ: schema เดิม **ไม่มี** ความสัมพันธ์สินค้า→ฝ่าย ต้องถามผู้ใช้ว่าจะจับคู่แบบไหน (เช่น หมวดสินค้า→ฝ่าย, ผู้จัดการคลัง `warehouses.manager_id`, หรือ role ที่มี permission เฉพาะ) แล้วสร้างตารางจับคู่ใน schema `stock_app` ห้าม hardcode รายชื่อ/อีเมลในโค้ด และเคารพ `core.notification_preferences`
- โหมด dev: ห้ามส่งเมลจริงตอนทดสอบ ให้ใช้ SMTP จำลองบนเครื่อง (Mailpit แบบไฟล์ .exe รันที่ localhost) หรือตั้งให้ "บันทึกอีเมลเป็นไฟล์ .eml" ในโฟลเดอร์ชั่วคราวแทนการส่งจริง

---

## 6. Security Checklist (ต้องทำตามทุกข้อ)

**Authentication / Session**
- [ ] รหัสผ่าน hash ด้วย **argon2id** (หรือ bcrypt cost ≥ 12) ห้ามเก็บ plaintext
- [ ] JWT/session แบบ access token อายุสั้น + refresh token, เก็บใน **httpOnly + Secure + SameSite cookie**
- [ ] Rate limit + lockout ชั่วคราวที่ login / reset password / chat endpoint
- [ ] Token reset password/ยืนยันอีเมล: สุ่มแบบ cryptographically secure, หมดอายุสั้น, ใช้ได้ครั้งเดียว

**Authorization**
- [ ] RBAC บังคับที่ backend ทุก route; ทดสอบด้วย test ว่า role ต่ำเข้าถึงไม่ได้
- [ ] ป้องกัน IDOR (ตรวจว่า resource เป็นของฝ่าย/ผู้ใช้นั้นจริง)

**Data / Database**
- [ ] ใช้ ORM/parameterized query เท่านั้น (กัน SQL injection)
- [ ] แยก DB user: `app_rw` (แอป), `app_ro` (แชตบอท/รายงาน), `migrator` (migration) — สิทธิ์น้อยที่สุด; schema เดิมไม่มี GRANT เลย จึงต้องสร้างเองและ **ไม่ให้สิทธิ์เข้าถึง `hr`, `accounting` และ schema อื่นที่ไม่เกี่ยวข้อง**
- [ ] `app_ro` ของแชตบอทอ่านผ่าน **VIEW** ที่ไม่มีคอลัมน์ต้นทุน/ราคา/ข้อมูลส่วนบุคคล (เช่น `stock_app.v_chat_stock`) แทนการให้ SELECT ตาราง `items` ตรงๆ
- [ ] ตรวจรูปแบบ `password_hash` ที่มีอยู่ก่อนเขียนระบบล็อกอิน และห้ามเปลี่ยนวิธี hash ของผู้ใช้เดิมโดยไม่ได้รับอนุมัติ
- [ ] DB ไม่เปิด public port, เข้าถึงผ่าน internal network เท่านั้น
- [ ] เข้ารหัสการเชื่อมต่อ (TLS) และเข้ารหัส backup
- [ ] `CHECK (quantity >= 0)`, FK, NOT NULL, UNIQUE ตามเหมาะสม
- [ ] **Audit log** สำหรับ: login, เปลี่ยน role, ปรับสต็อก, แก้ threshold, ลบสินค้า

**Application**
- [ ] Validate input ทุกจุดด้วย zod (ชนิด, ความยาว, ช่วงค่า)
- [ ] CORS แบบ allowlist, security headers (CSP, HSTS, X-Content-Type-Options, X-Frame-Options)
- [ ] HTTPS เท่านั้นใน production
- [ ] Error response ไม่เปิดเผย stack trace/ข้อมูลภายใน
- [ ] Log ห้ามมี password/token/PII เต็ม
- [ ] Dependency scan (`npm audit`) ใน CI
- [ ] Secret อยู่ใน env / secret manager เท่านั้น
- [ ] ถ้ามีอัปโหลดไฟล์ (เช่น นำเข้า Excel): จำกัดชนิด/ขนาด, ไม่ execute, สแกน/parse อย่างปลอดภัย

---

## 7. แผนงานแบบเป็น Phase (ทำทีละขั้น รอยืนยันทุก Phase)

**Phase 0 — Environment & โครงโปรเจกต์**
- สร้างโครงโฟลเดอร์ตามข้อ 4, `.env.example`, `.gitignore`, `scripts/dev.ps1`, README (ใส่ขั้นตอนตั้งค่า PostgreSQL บนเครื่องและสร้าง DB/role ใน README)
- อ่านและสรุป schema ที่ `docs/schema/` ให้ผู้ใช้ตรวจ (ตาราง, ความสัมพันธ์, จุดที่ขาด/สงสัย)
- เขียนขั้นตอนโหลด schema ลง README: `psql -U postgres -h localhost -d stockdb -f docs/schema/schema_dump_38_improved.sql` (เป็นไฟล์ SQL แบบ plain, ต้องใช้ PostgreSQL 18; ผู้ใช้เป็นคนรันเอง agent ห้ามรันกับ DB ที่ไม่ใช่ `stockdb` บนเครื่อง)
- ✅ เสร็จเมื่อ: เชื่อมต่อ DB ที่ `DATABASE_URL` ใน `.env` ได้ และ backend รันขึ้นได้

**Phase 1 — Database & Models**
- โหลด schema ลง `stockdb` (ผู้ใช้เป็นผู้รัน) แล้วใช้ `drizzle-kit pull` กับ `schemaFilter` = `core`, `inventory`, `procurement` สร้าง `schema.ts`
- สร้าง schema `stock_app` และ migration สำหรับตารางใหม่ที่จำเป็น (เช่น `alert_log`, ตารางจับคู่หมวด→ฝ่าย) หลังได้คำตอบจากผู้ใช้
- สร้าง seed data **ข้อมูลปลอมเท่านั้น**: companies, departments, roles/permissions, users, units, categories, brands, warehouses, items (มี `reorder_point`) และสร้างยอดสต็อกด้วยการ INSERT `stock_ledger` (movement_type `receipt`) เพื่อให้ trigger ทำงานจริง
- สร้าง DB roles ตามข้อ 6 พร้อม GRANT เฉพาะตารางที่จำเป็น
- ✅ เสร็จเมื่อ: pull + migration ของ `stock_app` ผ่าน + seed ได้ + ยอด `stock_balances` ถูกต้องตาม ledger

**Phase 2 — Auth & RBAC**
- ล็อกอิน (SSO หรือ email+password ตามที่ผู้ใช้เลือก), role, department, audit log
- ✅ เสร็จเมื่อ: test สิทธิ์ครบทุก role ผ่าน

**Phase 3 — Stock API & Business Logic**
- อ่านสินค้า/ยอดคงเหลือ/ค้นหา (ชื่อ, part_no, barcode, หมวด, ยี่ห้อ, กลุ่มสินค้าทดแทน) และการเปลี่ยนสต็อกผ่าน `stock_ledger` ตามที่ผู้ใช้ยืนยัน
- ✅ เสร็จเมื่อ: test ตัดสต็อกพร้อมกันผ่าน, สต็อกไม่ติดลบ, ยอด balance ตรงกับ ledger

**Phase 4 — Low-stock Alert**
- job ตรวจ, alert_log, เทมเพลตอีเมล, Excel, ส่งผ่าน SMTP จำลองบนเครื่อง
- ✅ เสร็จเมื่อ: สต็อกตกต่ำกว่าเกณฑ์แล้วได้อีเมล 1 ฉบับ/ฝ่าย พร้อมไฟล์ Excel และไม่ส่งซ้ำ

**Phase 5 — Chatbot**
- tool functions + system prompt + endpoint + จำกัดสิทธิ์
- ✅ เสร็จเมื่อ: ถามสต็อก/ค้นหาสินค้าได้ถูกต้อง, ถามนอกขอบเขตแล้วปฏิเสธสุภาพ, ผ่านชุด test prompt injection

**Phase 6 — Frontend**
- หน้า login, รายการสินค้า, ปรับสต็อก, แชต, admin

**Phase 7 — Hardening & Deploy**
- ทบทวน checklist ข้อ 6, load test เบื้องต้น, backup/restore, คู่มือ deploy

---

## 8. รูปแบบการรายงานของ agent หลังจบแต่ละ Phase

1. สรุปสิ่งที่ทำ (ไฟล์ที่สร้าง/แก้)
2. วิธีรันและทดสอบ (คำสั่งจริง)
3. สิ่งที่ยังไม่แน่ใจ / ข้อสมมติฐานที่ใช้
4. คำถามที่ต้องการให้ผู้ใช้ตัดสินใจ
5. ข้อเสนอสำหรับ Phase ถัดไป

---

## 9. ข้อมูลที่ผู้ใช้ต้องกรอก (agent ให้ถามถ้ายังว่าง)

> คัดลอกคำตอบจากผู้ใช้มาใส่ใน `docs/requirements.md`

- โปรเจกต์นี้เป็นระบบใหม่แยกต่างหาก หรือเป็นส่วนเสริมของระบบ ERP ที่มี schema นี้อยู่แล้ว (ใช้ผู้ใช้/ล็อกอินเดิมร่วมกัน)? `______`
- ใช้ `users` หรือ `user_accounts` เป็นแหล่งจริงของ username/รหัสผ่าน และ `department_id` หรือ `department` (text) เป็นแหล่งจริงของฝ่าย? `______`
- `password_hash` เดิมใช้อัลกอริทึมอะไร: `______`
- จับคู่สินค้า→ฝ่ายผู้รับแจ้งเตือนอย่างไร (หมวดสินค้า / ผู้จัดการคลัง / role): `______`
- นับสต็อกต่ำแบบไหน: ยอดคงเหลือหรือยอดที่ใช้ได้ (หักจอง), รวมทุกคลังหรือแยกคลัง: `______`
- มีหลายบริษัท (`inventory.companies`) หรือไม่ แชตบอทต้องกรองตามบริษัทของผู้ใช้หรือเปล่า: `______`
- องค์กรใช้อีเมล/IdP อะไร: `______` (Microsoft 365 / Google Workspace / อื่นๆ)
- จำนวนผู้ใช้โดยประมาณ / จำนวนสินค้า (SKU): `______`
- ฝ่ายที่เกี่ยวข้อง + หมวดสินค้าที่แต่ละฝ่ายรับผิดชอบ: `______`
- ความถี่การตรวจสต็อกต่ำ + รอบเตือนซ้ำ: `______`
- Deploy ที่ไหน (on-premise / cloud ใด): `______`
- ภาษา UI: ไทย / อังกฤษ / สองภาษา
