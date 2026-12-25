# ข้อเสนอการเชื่อมต่อข้อมูลลูกค้าและเรือเข้ากับฟอร์มขายสินค้า (Auto-fill Customer & Vessel)
**วันที่:** 22 ธันวาคม 2026  
**โปรเจกต์:** CIRRUS MARINE Stock System (`stock-system` ↔ `ems-backend`)  
**วัตถุประสงค์:** เอกสารสรุปสำหรับปรึกษาทีม Backend เรื่องการเลือกชื่อลูกค้า/เรือในฟอร์มขาย (`/inventory/sales`) เพื่อให้ระบบเติมข้อมูลลูกค้าอัตโนมัติครบทุกช่อง รวมถึงแสดงข้อมูลในหน้าพิมพ์ PDF (`TAX INVOICE / DELIVERY ORDER`) ได้อย่างถูกต้อง

---

## 1. ปัญหาและเป้าหมาย (Problem & Goal)

ปัจจุบันในหน้า **บันทึกการขายสินค้า / ออกใบแจ้งหนี้ (`SaleStockModal.tsx`)** พนักงานต้องพิมพ์ข้อมูลลูกค้าใหม่ทุกครั้ง (ชื่อลูกค้า, ชื่อเรือ, ที่อยู่, เลขผู้เสียภาษี, เบอร์โทร) ส่งผลให้:
- เสียเวลาพิมพ์ซ้ำสำหรับลูกค้าประจำ และเสี่ยงพิมพ์ชื่อ/Tax ID/ที่อยู่ผิดพลาด
- ในแบบฟอร์ม PDF จริงของบริษัท (`TAX INVOICE / DELIVERY ORDER`) มีช่อง **`Customer ID`**, **`Att`**, และ **`Email`** ที่ปัจจุบันยังไม่มีข้อมูลรองรับจาก `/inventory/sales`
- ยังไม่สามารถดูรายงานประวัติการซื้อย้อนหลังผูกตามรหัสลูกค้าหรือเรือได้อย่างแม่นยำ

**เป้าหมาย:** เมื่อพนักงานพิมพ์ค้นหาและเลือก **ชื่อลูกค้า** (หรือ **ชื่อเรือ**) ในฟอร์มขาย ระบบจะ **Auto-fill ข้อมูลลูกค้าครบทุกช่องอัตโนมัติ** (และยังสามารถแก้ไขหรือพิมพ์เองได้กรณีลูกค้าขาจรที่ยังไม่อยู่ในระบบ)

---

## 2. การตรวจสอบโครงสร้างฐานข้อมูลปัจจุบัน (อ้างอิง Schema 65)

จากการตรวจสอบตารางที่เกี่ยวข้องในฐานข้อมูลปัจจุบัน พบข้อมูลดังนี้:

| ตาราง | คอลัมน์ที่มีอยู่แล้ว | ช่องที่ยังขาด (เทียบกับฟอร์ม Invoice PDF) |
|---|---|---|
| **`crm.clients`** | `id`, `name`, `company_name`, `email`, `phone`, `address`, `city`, `country` | ยังไม่มี `tax_id` และ `customer_code` (รหัสลูกค้า เช่น `BLUE DRAGO`) |
| **`projects.vessels`** | `id`, `name`, `vessel_abbreviation` | มีชื่อเรือและตัวย่อแล้ว (ต้องเช็คว่ามีตารางเชื่อม client ↔ vessel หรือเชื่อมผ่าน projects) |
| **`inventory.sales`** | `customer_name`, `vessel_name`, `customer_phone`, `customer_tax_id`, `customer_address` | ยังไม่มี `client_id`, `vessel_id`, `customer_email`, `customer_code` (รหัสลูกค้า) |

---

## 3. แนวทางการพัฒนา (เสนอ 2 ระยะ ให้เลือกตามความเหมาะสม)

### ระยะที่ 1: ทำได้เร็ว — Read-Only Lookup + Auto-fill ฝั่ง Frontend (ไม่ต้องแก้ตาราง `inventory.sales`)
- **ฝั่ง Backend:**
  - เปิด Read-only Lookup Endpoint (คล้าย `/inventory/supplier-lookup`) ที่สิทธิ์ `requisitions.create` เรียกใช้ได้ เช่น:
    - `GET /api/v1/ems/inventory/client-lookup?q=...` → คืน `{ id, customerCode?, name, companyName, email, phone, address, taxId?, vessels?: [{ id, name }] }`
    - `GET /api/v1/ems/inventory/vessel-lookup?q=...` → คืน `{ id, name, vesselAbbreviation }`
  - *(หมายเหตุ: เปิดเป็น lookup เฉพาะฟิลด์ที่จำเป็น เพื่อไม่ต้องให้สิทธิ์ `crm.read` ทั้งก้อนแก่พนักงานคลัง)*
- **ฝั่ง Frontend:**
  - เปลี่ยนช่อง **ชื่อลูกค้า** ใน `SaleStockModal.tsx` เป็น Searchable Combobox (พิมพ์ค้นหาได้ + พิมพ์ชื่อลูกค้าขาจรเองได้)
  - เมื่อเลือกจากรายการ → เติม `customerName`, `customerPhone`, `customerAddress`, `customerTaxId`, `vesselName` ให้อัตโนมัติทันที

### ระยะที่ 2: ผูกลิงก์ฐานข้อมูลเต็มรูปแบบ (Full Relational Link)
- **ฝั่ง Backend (Migration + DTO):**
  1. เพิ่มคอลัมน์ใน `crm.clients` (หากยังไม่มี): `tax_id text`, `customer_code text`
  2. เพิ่มคอลัมน์ใน `inventory.sales`:
     - `client_id uuid NULL REFERENCES crm.clients(id)`
     - `vessel_id uuid NULL REFERENCES projects.vessels(id)`
     - `customer_email text NULL` *(เพื่อแสดงในช่อง `Email` บน PDF)*
     - `customer_code text NULL` *(หรืออ่านจาก `crm.clients.customer_code` มาแสดงในช่อง `Customer ID` บน PDF)*
     - `customer_att text NULL` *(ไม่บังคับ — กรณีลูกค้าเป็นบริษัทและผู้ติดต่อเป็นคนละชื่อกับชื่อบริษัท)*
  3. อัปเดต DTO ของ `POST /inventory/sales` และ `POST /inventory/sales/:id/resubmit` ให้รับ `clientId?`, `vesselId?`, `customerEmail?` (optional ทั้งหมด เพื่อไม่กระทบใบขายลูกค้าขาจร)
- **ฝั่ง Frontend:**
  - ส่ง `clientId` / `vesselId` / `customerEmail` แนบไปพร้อมใบขาย
  - แสดง **`Customer ID` ตัวจริง** และ **`Email`** บนเอกสาร PDF (`TAX INVOICE / DELIVERY ORDER`)

---

## 4. ประเด็นที่ต้องสรุปร่วมกับทีม Backend & บัญชี

1. **แหล่งข้อมูลลูกค้าหลัก (Source of Truth):** ต้องการให้ดึงลูกค้าจาก **`crm.clients`** โดยตรงเลย หรือมีตารางลูกค้าของฝั่งบัญชีแยกต่างหาก?
2. **นิยามของ `Customer ID` บนหน้า PDF:** ในใบตัวอย่างจริงของ Cirrus Marine (`Boat Name: Blue Dragonfly` → `Customer ID: BLUE DRAGO`) ใช้รหัสลูกค้าจากระบบบัญชี หรือใช้ตัวย่อชื่อเรือ/ลูกค้า?
3. **สิทธิ์การเข้าถึง (Permission):** พนักงานคลังที่มีสิทธิ์ `requisitions.create` ควรดึงรายชื่อลูกค้าผ่าน Endpoint กลางแบบ Read-only Lookup (`/inventory/client-lookup`) แทนการเปิดสิทธิ์ `crm.read` ทั้งโมดูล ใช่หรือไม่?
4. **กรณีลูกค้าขาจร (Walk-in):** หากลูกค้ายังไม่มีใน `crm.clients` ให้กรอกชื่ออิสระได้โดย `client_id = NULL` (เก็บเป็น Snapshot Text ใน `inventory.sales` ตามเดิม) ถูกต้องหรือไม่?
5. **ลำดับความสำคัญ:** ต้องการทำ **ระยะที่ 1 (Auto-fill อย่างเดียวก่อน)** หรือทำ **ระยะที่ 2 (เพิ่ม `client_id` / `vessel_id` / `customer_email` ใน migration รอบเดียว)**?
