# ข้อกำหนดสเปก Database & API: ระบบจัดการข้อมูลซัพพลายเออร์ (Supplier Master Data CRUD)

**วันที่ร่างเอกสาร:** 10 ธันวาคม 2569 (2026-12-10)  
**อ้างอิง:** สรุปจากการประชุมทีม IT และผู้บริหาร  
**Endpoint หลัก:** `/api/v1/ems/procurement/suppliers`  
**สิทธิ์ที่เกี่ยวข้อง (มีอยู่แล้วในระบบ):** `procurement.read`, `procurement.create`, `procurement.update`, `procurement.delete`

---

## 1. เป้าหมายทางธุรกิจ

1. ผู้ใช้ที่มีสิทธิ์สามารถทำ **CRUD ข้อมูลซัพพลายเออร์ (Supplier)** ได้จากหน้า **ข้อมูลหลัก (Master Data)** ในระบบสต็อก
2. ข้อมูลของ Supplier แต่ละรายครอบคลุม:
   - ข้อมูลทั่วไป: ชื่อ (`name`), ชื่อย่อ (`abbreviation`), ผู้ติดต่อ (`contactName`), อีเมล (`email`), เบอร์โทร (`phone`), ที่อยู่ (`address`), เลขผู้เสียภาษี (`taxId`), เงื่อนไขชำระเงิน (`paymentTerms`), หมายเหตุ (`notes`), สถานะ (`status`)
   - **ข้อมูลบัญชีธนาคาร (เพิ่มใหม่):** ชื่อธนาคาร (`bankName`), ชื่อบัญชี (`bankAccountName`), เลขที่บัญชี (`bankAccountNumber`)
   - **สังกัดบริษัท (เพิ่มใหม่):** `companyId` — โดย **1 บริษัทสามารถมี Supplier ได้หลายคน (`1 : N`)**
   - **แบรนด์ที่ดูแล (เพิ่มใหม่):** `brandIds` — โดย **1 Supplier สามารถดูแลได้หลายแบรนด์ และ 1 แบรนด์มีได้หลาย Supplier (`M : N`)**
3. รองรับการไล่ดูข้อมูลแบบเชื่อมโยงทั้งห่วงโซ่ (Drill-down):
   - **บริษัท (Company)** → มี **Supplier** ใครบ้าง
   - **Supplier** คนนี้ → เป็นตัวแทนของ **แบรนด์ (Brand)** อะไรบ้าง
   - **แบรนด์ (Brand)** นั้น → มี **สินค้า (Items)** อะไรบ้างในคลัง (เชื่อมผ่าน `inventory.items.brand_id` ที่มีอยู่แล้ว)

```mermaid
erDiagram
    CORE_COMPANIES ||--o{ PROCUREMENT_SUPPLIERS : "1 บริษัทมีได้หลาย Supplier"
    PROCUREMENT_SUPPLIERS ||--o{ PROCUREMENT_SUPPLIER_BRANDS : "ดูแลแบรนด์"
    INVENTORY_BRANDS ||--o{ PROCUREMENT_SUPPLIER_BRANDS : "จำหน่ายโดย Supplier"
    INVENTORY_BRANDS ||--o{ INVENTORY_ITEMS : "มีสินค้าในคลัง (มีอยู่แล้ว)"

    CORE_COMPANIES {
        uuid id PK
        text code
        text name
    }
    PROCUREMENT_SUPPLIERS {
        uuid id PK
        text name
        text contact_name
        text email
        text phone
        text address
        text bank_name "NEW"
        text bank_account_name "NEW"
        text bank_account_number "NEW"
        uuid company_id FK "NEW"
        supplier_status status
    }
    PROCUREMENT_SUPPLIER_BRANDS {
        uuid supplier_id PK,FK "NEW"
        uuid brand_id PK,FK "NEW"
        timestamptz created_at
    }
    INVENTORY_BRANDS {
        uuid id PK
        text name
        text abbreviation
    }
    INVENTORY_ITEMS {
        uuid id PK
        text part_code
        text description
        uuid brand_id FK
    }
```

---

## 2. สถานะ DB & API ปัจจุบัน (ตรวจสอบจาก Production แล้ว)

| ส่วนประกอบ | สถานะปัจจุบัน | รายละเอียด |
|---|---|---|
| ตาราง `procurement.suppliers` | ✅ มีอยู่แล้ว (19 คอลัมน์) | `id`, `name`, `abbreviation`, `contact_name`, `email`, `phone`, `website`, `address`, `city`, `country`, `category`, `status`, `tax_id`, `payment_terms`, `rating`, `notes`, `created_at`, `updated_at`, `created_by` |
| Route `/procurement/suppliers` | ✅ มี `GET` / `POST` แล้ว | ใช้ DTO validation (`forbidNonWhitelisted: true`) |
| Permissions `procurement.*` | ✅ มีครบแล้ว | `procurement.read`, `procurement.create`, `procurement.update`, `procurement.delete` |
| ข้อมูลบัญชีธนาคาร | ❌ ยังไม่มี | ต้องเพิ่มคอลัมน์ใน `procurement.suppliers` |
| ความสัมพันธ์ `company_id` | ❌ ยังไม่มี | ต้องเพิ่มคอลัมน์ FK ชี้ไปที่ `core.companies(id)` |
| ความสัมพันธ์ `supplier_brands` | ❌ ยังไม่มี | ต้องสร้างตารางเชื่อมกลาง `procurement.supplier_brands` |

---

## 3. ข้อเสนอ Database Migration (Additive — ไม่กระทบข้อมูลเดิม)

```sql
-- 1. เพิ่มคอลัมน์ข้อมูลบัญชีธนาคาร และความสัมพันธ์กับบริษัท ในตาราง procurement.suppliers
ALTER TABLE procurement.suppliers
  ADD COLUMN IF NOT EXISTS company_id uuid REFERENCES core.companies(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS bank_name text,
  ADD COLUMN IF NOT EXISTS bank_account_name text,
  ADD COLUMN IF NOT EXISTS bank_account_number text;

CREATE INDEX IF NOT EXISTS idx_suppliers_company_id
  ON procurement.suppliers(company_id);

-- 2. สร้างตารางเชื่อมกลาง Supplier <-> Brand (Many-to-Many)
CREATE TABLE IF NOT EXISTS procurement.supplier_brands (
  supplier_id uuid NOT NULL REFERENCES procurement.suppliers(id) ON DELETE CASCADE,
  brand_id    uuid NOT NULL REFERENCES inventory.brands(id) ON DELETE CASCADE,
  created_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (supplier_id, brand_id)
);

CREATE INDEX IF NOT EXISTS idx_supplier_brands_brand_id
  ON procurement.supplier_brands(brand_id);
```

> **หมายเหตุ:** ตาราง `inventory.brands` และ `inventory.item_lots` ไม่ต้องแก้ไขใดๆ เพื่อไม่ให้กระทบโมดูลอื่น

---

## 4. ข้อเสนอ API Contract (`/api/v1/ems/procurement/suppliers`)

### 4.1 ดูรายการซัพพลายเออร์ — `GET /procurement/suppliers`
- **Permission:** `procurement.read`
- **Query Params (Optional):**
  - `q` — ค้นหาจากชื่อ, ชื่อย่อ, ผู้ติดต่อ, อีเมล, เบอร์โทร
  - `companyId` — กรองตามบริษัท
  - `brandId` — กรองเฉพาะ Supplier ที่ดูแลแบรนด์นี้
  - `status` — `active` | `inactive` | `all`
- **Response (เพิ่มฟิลด์ในแต่ละรายการ):**
```json
{
  "id": "uuid",
  "name": "บริษัท มารีน ซัพพลาย จำกัด",
  "abbreviation": "MS",
  "contactName": "คุณสมชาย",
  "email": "sales@marinesupply.co.th",
  "phone": "02-123-4567",
  "address": "123 ถ.สุขุมวิท กรุงเทพฯ",
  "taxId": "0105560000001",
  "paymentTerms": "Credit 30 Days",
  "bankName": "ธนาคารกสิกรไทย (KBANK)",
  "bankAccountName": "บจก. มารีน ซัพพลาย",
  "bankAccountNumber": "123-4-56789-0",
  "companyId": "uuid",
  "companyCode": "CM",
  "companyName": "CIRRUS MARINE CO., LTD.",
  "brands": [
    { "id": "uuid", "name": "Marco", "abbreviation": "MRC" },
    { "id": "uuid", "name": "FCI", "abbreviation": "FCI" }
  ],
  "status": "active",
  "notes": null,
  "createdAt": "2026-12-10T01:30:00.000Z",
  "updatedAt": "2026-12-10T01:30:00.000Z"
}
```

### 4.2 สร้างซัพพลายเออร์ใหม่ — `POST /procurement/suppliers`
- **Permission:** `procurement.create`
- **Request Body (DTO เพิ่มฟิลด์ใหม่แบบ Optional):**
```json
{
  "name": "บริษัท มารีน ซัพพลาย จำกัด",
  "abbreviation": "MS",
  "contactName": "คุณสมชาย",
  "email": "sales@marinesupply.co.th",
  "phone": "02-123-4567",
  "address": "123 ถ.สุขุมวิท กรุงเทพฯ",
  "taxId": "0105560000001",
  "paymentTerms": "Credit 30 Days",
  "bankName": "ธนาคารกสิกรไทย (KBANK)",
  "bankAccountName": "บจก. มารีน ซัพพลาย",
  "bankAccountNumber": "123-4-56789-0",
  "companyId": "uuid",
  "brandIds": ["brand-uuid-1", "brand-uuid-2"],
  "notes": "ซัพหลักฝั่งอะไหล่เรือ",
  "createdBy": "user-uuid"
}
```

### 4.3 แก้ไขซัพพลายเออร์ — `PATCH /procurement/suppliers/:id`
- **Permission:** `procurement.update`
- รองรับการอัปเดตทุกฟิลด์ข้างต้น + `status` (`active` / `inactive`)
- หากส่ง `brandIds: string[]` มา ให้ sync แทนที่รายการใน `procurement.supplier_brands` ภายใน Transaction เดียว

### 4.4 ปิดใช้งาน / ลบซัพพลายเออร์ — `DELETE /procurement/suppliers/:id` หรือ `PATCH { status: 'inactive' }`
- **Permission:** `procurement.delete` (หรือ `procurement.update` สำหรับเปลี่ยนสถานะ)
- **แนะนำ Soft-Deactivate (`status = 'inactive'`)** เพื่อรักษาประวัติการรับเข้าสินค้าใน `inventory.item_lots.supplier_id` ไม่ให้ขาดหาย

---

## 5. แผนฝั่ง Frontend (เมื่อ Backend พร้อม)

1. เพิ่มแท็บ **ซัพพลายเออร์ (Suppliers)** ใน `MasterDataModal.tsx` (แสดงและเปิดปุ่มสร้าง/แก้ไข/ปิดใช้งานตามสิทธิ์ `procurement.read / create / update / delete`)
2. เพิ่มหน้าต่าง **รายละเอียดซัพพลายเออร์ (Supplier Drill-down Drawer/Modal)**:
   - แสดงข้อมูลติดต่อ + บัญชีธนาคาร + สังกัดบริษัท
   - แสดงรายการ **แบรนด์ที่ดูแล** พร้อมจำนวนสินค้าในคลังของแต่ละแบรนด์ และคลิกดูรายการสินค้าในแบรนด์นั้นได้ทันที (หรือคลิกเพื่อกรองหน้าคลังสินค้าตามแบรนด์นั้น)
3. อัปเดต Dropdown เลือกซัพพลายเออร์ในหน้า **รับเข้าสินค้า (`ReceiveStockModal`)** ให้แสดงเฉพาะ Supplier ที่ `status = 'active'`
