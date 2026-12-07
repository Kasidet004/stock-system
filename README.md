<p align="center">
  <img src="docs/assets/readme-banner.svg" alt="Cirrus Stock System — Cirrus Marine Group" width="100%" />
</p>

# Cirrus Marine — Stock & Warehouse Management System

![React](https://img.shields.io/badge/React-19-0EA5E9?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![EMS API](https://img.shields.io/badge/Cirrus_EMS_API-v234_Live-10B981?style=flat-square)

ระบบบริหารจัดการสต็อกและคลังอะไหล่ภายในองค์กรสำหรับ **Cirrus Marine Co., Ltd.** ออกแบบให้ทำงานเชื่อมต่อแบบเรียลไทม์กับ **Cirrus EMS Cloud API** และ **ระบบแจกแจงงานซ่อมเรือ (Ship Repair Dispatch)** รองรับภาษาไทย–อังกฤษ, สิทธิ์การใช้งานระดับโมดูล (RBAC), การจองสต็อกแบบ FIFO, รายงาน PDF 1 หน้า และการส่งออก Excel (`.xlsx`)

---

## Architecture Overview

```mermaid
flowchart LR
    A["Stock & Warehouse UI<br/>(cirrus-stock-system)<br/>React 19 + Vite + TS"] <-->|HTTPS + JWT Bearer| C["Cirrus EMS Cloud API<br/>(api.cirrusmarine.site)"]
    B["Ship Repair Dispatch<br/>(ship-repair-main)"] <-->|Pending Requisitions| C
    C <--> D[("PostgreSQL 18<br/>Append-Only Ledger<br/>& FIFO Reservations")]
    C <--> E["Protected Media Storage<br/>(inventory/ uploads)"]
```

---

## Key Features

### 1. Executive Dashboard, Overdue Return Tracking & 1-Page PDF Report
- แสดงภาพรวมสถานะคลังแบบเรียลไทม์: จำนวนสินค้าทั้งหมด, สินค้าใกล้หมดตาม **`reorderPoint` รายสินค้า (v231)**, สินค้าหมดสต็อก และใบปรับยอดรออนุมัติ
- **แถบแจ้งเตือนติดตามพัสดุยืมคืน (v232):** แสดงรายการยืมที่เกินกำหนดคืนหรือครบกำหนดคืนวันนี้ พร้อมปุ่ม **รับคืนพัสดุทันที** (ซ่อนอัตโนมัติตอนปริ้น PDF ด้วย `print:hidden`)
- กราฟสถิติการรับเข้า–เบิกจ่าย (รายวัน 7 วัน / รายเดือน 6–12 เดือน), กราฟโดนัทสุขภาพสต็อก, 5 อันดับพัสดุเคลื่อนไหวสูงสุด และสัดส่วนแยกตามคลัง/หมวดหมู่
- รองรับการพิมพ์และบันทึกเป็น **รายงาน PDF ขนาด 1 หน้า A4 แนวนอน** พร้อมส่วนลงนามผู้จัดทำและผู้อนุมัติ

### 2. Product Catalog, Master Data & Lot Management
- ค้นหาสินค้าด้วยชื่อ, รหัสสินค้า (`partCode`), `stockCode`, บริษัท, สถานะสต็อก และสถานะเปิด/ปิดใช้งาน (`isActive`)
- แสดงยอดคงเหลือรวมพร้อมรายละเอียด **`พร้อมใช้ · จอง`** เมื่อมีคำขอรออนุมัติจองสต็อกไว้
- **เปิด/ปิดใช้งานสินค้าแบบ Soft Delete (`isActive`)** และกำหนด **จุดสั่งซื้อ (`reorderPoint`)** รายสินค้า
- จัดการ **Master Data** (ยี่ห้อ / หมวดหมู่ / หน่วยนับ), **แก้ไขข้อมูล Lot รายล็อต** (ซัพพลายเออร์และหมายเหตุ), และ **อัปโหลด/แสดงรูปภาพ** แบบบีบอัดอัตโนมัติผ่าน JWT Authentication

### 3. Complete Stock Workflows (FIFO & Append-Only Ledger)
- **รับสินค้าเข้าคลัง (Batch Receive):** สร้าง Lot ใหม่อัตโนมัติพร้อมเลข PO, ซัพพลายเออร์ และหมายเหตุ
- **เบิกจ่ายพัสดุ (Goods Issue — v232):** ตัดสต็อกแบบ FIFO อัตโนมัติ, ระบุ **วันกำหนดคืนจริง (`expectedReturnDate`)**, แนบรูปหลักฐาน, ป้องกันเลือกสินค้าซ้ำแถว, กรองเฉพาะสินค้าเปิดใช้งาน และดักยอดเบิกเกินสต็อกพร้อมใช้
- **รับคืนพัสดุ (Goods Return — v232-R7):** รองรับคืนบางส่วนและคืนทั้งหมด, ระบุสภาพสินค้า (`good` / `damaged` บังคับหมายเหตุ / `lost`), แสดงป้าย `[AUTO-WITHHELD]` กรณีสินค้าปิดใช้งาน, คำนวณสถานะ **ตรงเวลา / เกินกำหนดคืน**, และดึงรายการแบบ Batch ไม่ตกหล่น
- **จัดการสินค้าชำรุด / กักกัน (Damaged Items — v232-R7):** ตรวจสอบพัสดุชำรุดจากการรับคืนพร้อม Timeline ประวัติสถานะ, คืนเข้าสต็อกหลังซ่อม (`mark-good`) หรือตัดจำหน่ายถาวร (`deactivate`) ตามสิทธิ์ `damaged_items.manage`
- **บันทึกการขาย (Record Sale):** รองรับการกำหนดราคาขายจริง (`soldPrice`) แยกจากราคาตั้งพร้อมตัดสต็อกทันที
- **ใบปรับยอดสต็อก (Stock Adjustments — v229):** ตัดยอดลดเฉพาะเจาะจงตาม Lot พร้อมระบบจองสต็อก, ตรวจสิทธิ์ `stock_adjustments.*` และ **นโยบายแยกหน้าที่ (ห้ามผู้สร้างกดอนุมัติใบของตัวเอง)**

### 4. Approval Center & 2-System Sync (`RequestsPage`)
- รับคำขอเบิกอะไหล่ (`pending`) แบบเรียลไทม์จากระบบซ่อมเรือของทีมช่าง พร้อมแจ้งเตือนบน **กระดิ่งแจ้งเตือนแบบสั่นเด่น** (รวม Smart Alert ของยืมเกินกำหนด/ครบกำหนดคืนวันนี้) และ Sidebar Badge
- ครอบคลุม 4 แท็บหลัก: **คำขอเบิกอะไหล่ / คำขอคืนพัสดุ / คำขอขายสินค้า / รายการจองสต็อก FIFO**
- กดดูรายละเอียดเป็น **หน้าต่าง Modal Popup กลางจอ**, ตรวจวันหมดอายุคำขอ **24 ชั่วโมง (`expiresAt`)**, แสดงวันกำหนดคืน (`expectedReturnDate`), **คลิกขยายดูรูปหลักฐานเต็มจอ (Lightbox)**, และกด **อนุมัติ / ปฏิเสธ** เพื่อตัดหรือคืนยอดจองสต็อกทันที

### 5. Reporting, Shortcuts & Security
- **Export Excel (`.xlsx`):** ส่งออกรายงานสต็อกสินค้าและประวัติการเคลื่อนไหว พร้อมหัวรายงาน, Freeze Panes, AutoFilter, สูตร `SUBTOTAL`, และป้องกัน **Excel Formula Injection**
- **Command Palette (`Ctrl + K`):** ค้นหาสินค้าและสลับหน้าได้อย่างรวดเร็วด้วยคีย์บอร์ด
- **Enterprise Security:** ใช้ JWT Bearer Authentication, เด้งออกหน้า Login อัตโนมัติเมื่อ Token หมดอายุ (`401`), บังคับสิทธิ์ตาม Permission Code จริงจาก Backend, และไม่เก็บ Credential ในโค้ด

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 19, TypeScript (Strict), Vite 6, Tailwind CSS, Lucide Icons |
| **Excel Export** | Custom Lightweight `.xlsx` Generator (Zero-repair XML + Formula Injection Guard) |
| **Backend API** | Cirrus EMS Cloud API (`https://api.cirrusmarine.site/api/v1/ems`) |
| **Database** | PostgreSQL 18 (Append-Only `stock_ledger` + FIFO Reservations) |
| **Auth & RBAC** | JWT Bearer Token + Module-Level Permissions (`inventory.*`, `requisitions.*`, `stock_adjustments.*`) |

---

## Getting Started (Windows PowerShell)

### Prerequisites
- **Node.js** 20 LTS หรือ 22 LTS
- บัญชีผู้ใช้งานในระบบ Cirrus EMS

### Installation & Development

```powershell
# 1. ติดตั้ง Dependencies ของ Frontend
cd frontend
npm install

# 2. รัน Development Server (เปิดที่ http://localhost:5173)
npm run dev
```

### Type Check & Production Build

```powershell
cd frontend
npx tsc --noEmit
npm run build
```

> **หมายเหตุ:** Vite Dev Proxy ใน `frontend/vite.config.ts` เชื่อมต่อ `/api` ไปยัง `https://api.cirrusmarine.site` ด้วย `secure: true` โดยอัตโนมัติ (ไม่จำเป็นต้องรัน Local PostgreSQL หรือ Docker)

---

## Project Structure

```text
cirrus-stock-system/
├── frontend/
│   ├── vite.config.ts              # Vite config + HTTPS proxy ไปยัง Cirrus EMS API
│   └── src/
│       ├── context/                # AuthContext (JWT + RBAC), LanguageContext, ToastContext
│       ├── lib/
│       │   ├── api.ts              # Cloud EMS API client (v229/v231/v232/v233/v234)
│       │   └── xlsxExport.ts       # Styled .xlsx exporter + Formula Injection guard
│       ├── pages/                  # Dashboard, Products, Movements, Requests, Adjustments, Alerts, Login
│       └── components/             # Modals (Add/Edit/Receive/Issue/Return/Sale/MasterData), Navbar, NotificationBell, CommandPalette
├── docs/
│   ├── requirements.md             # ข้อกำหนดทางธุรกิจ
│   ├── architecture.md             # สถาปัตยกรรมระบบ
│   ├── security.md                 # นโยบายความปลอดภัยและ Threat Model
│   └── updates/                    # รายงานสรุปการพัฒนาประจำวัน
└── backend/                        # Legacy local Fastify/Drizzle reference & utilities
```

---

## Documentation & Recent Updates

- [Requirements](docs/requirements.md) — ข้อกำหนดทางธุรกิจและขอบเขตระบบ
- [Architecture](docs/architecture.md) — แผนภาพสถาปัตยกรรมและการไหลของข้อมูล
- [Security Policy](docs/security.md) — แนวทางความปลอดภัยและการควบคุมสิทธิ์
- [Daily Update — 7 Dec 2026](docs/updates/2026-12-07-daily-update.md) — สร้างหน้าจัดการสินค้าชำรุด/กักกัน (`DamagedItemsPage`, `v232-R7`), บังคับกรอก `remark` เมื่อชำรุด + ป้าย `[AUTO-WITHHELD]`, แก้บั๊ก Live UAT (lotNo, inactive detail, 401 race) และบันทึกแนวทางทศนิยม/สถานะ `consumed`
- [Daily Update — 5 Dec 2026](docs/updates/2026-12-05-daily-update.md) — เชื่อมต่อคอลัมน์ใหม่ครบทั้ง 10 ฟิลด์ (`borrowerName`, `returnerName`, `actualReturnDate`, `condition`, ข้อมูลลูกค้า/ชำระเงิน, `note`), รัน QA 40/40 PASS (100%) และสแกน Full-System Bug Audit
- [Daily Update — 4 Dec 2026](docs/updates/2026-12-04-daily-update.md) — เชื่อมต่อ v232 (`expectedReturnDate`), Smart Alert พัสดุยืมเกินกำหนดบนกระดิ่งและ Dashboard, Modal ดูคำขอ + คลิกขยายรูป Lightbox และกรองสินค้าปิดใช้งานครบทุกจุด
- [Daily Update — 3 Dec 2026](docs/updates/2026-12-03-daily-update.md) — เปิดใช้งาน v231 (`isActive`/`reorderPoint`), รองรับ v229, อุดรอยรั่ว Security และผลทดสอบ Live Cloud API 25/25
- [Daily Update — 2 Dec 2026](docs/updates/2026-12-02-daily-update.md) — เชื่อม 2 ระบบสำเร็จ, ศูนย์อนุมัติคำขอ (`RequestsPage`), Master Data, แก้ไข Lot และรายงาน PDF 1 หน้า
- [Daily Update — 1 Dec 2026](docs/updates/2026-12-01-daily-update.md) — เชื่อมต่อ Cloud API ครบวงจรและอัปเกรด Excel Export
