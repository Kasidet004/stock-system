# ข้อเสนอและ Workflow ระบบแบ่งจ่ายมัดจำ (Deposit / Installments สูงสุด 5 รอบ)
**วันที่:** 24 ธันวาคม 2026  
**โปรเจกต์:** CIRRUS MARINE Stock System (`stock-system` ↔ `ems-backend`)  
**วัตถุประสงค์:** เอกสารสรุป Flow และ API Contract สำหรับปรึกษาฝ่ายบัญชีและทีม Backend เรื่องการแบ่งจ่ายค่าสินค้าเป็นงวด (Deposit) บนระบบ `/inventory/sales`

---

## 1. แผนภาพ Workflow (End-to-End)

```mermaid
flowchart TD
    S1["1. สร้างใบขาย / ใบแจ้งหนี้<br/>เลือกบริษัท, ลูกค้า/เรือ, สินค้า, ส่วนลด %<br/>เลือกเงื่อนไขชำระครั้งเดียวจบ: จ่ายทันที / เครดิต / แบ่งจ่าย Deposit"] --> S2{"2. เจ้าหน้าที่คลังตรวจสอบ<br/>(Pending Approval)"}

    S2 -- "ปฏิเสธ (Reject + Remark)" --> S2R["คืนยอดจองสต็อก<br/>พนักงานแก้ไขและส่งใหม่ (Resubmit)"]
    S2R --> S2

    S2 -- "อนุมัติ (Approve)" --> S3["ตัดสต็อกจริง FIFO ลง Stock Ledger<br/>(สถานะเอกสาร: Approved)"]

    S3 --> S4{"3. เงื่อนไขชำระที่เลือกไว้"}
    S4 -- "ชำระทันที (100%)" --> P1["ชำระครบ 100% (Paid)<br/>Balance Due = 0.00"]
    S4 -- "เครดิต / แบ่งจ่าย Deposit (1..5 รอบ)" --> D1["กด '+ บันทึกรับเงิน' งวดที่ N (1..5)<br/>ระบุยอดจ่าย, วิธีจ่าย (เงินสด/โอน/บัตร +3%), วันที่, หมายเหตุ"]

    D1 --> D2["คำนวณอัตโนมัติ:<br/>Deposit สะสม = SUM(งวดที่จ่าย)<br/>Balance Due = Invoice Total - Deposit สะสม"]
    D2 --> D3{"Balance Due == 0.00 ?"}

    D3 -- "ยังเหลือยอด (Balance > 0)" --> D4["สถานะการเงิน: Partially Paid<br/>(งวดที่ 5 บังคับปิดยอดเต็มที่เหลือ)"]
    D4 -. "รับเงินงวดถัดไป" .-> D1

    D3 -- "จ่ายครบ (Balance == 0)" --> P1
    P1 --> S5["4. ส่งมอบสินค้า (Deliver)<br/>บันทึก deliveredAt + พิมพ์ TAX INVOICE (ORIGINAL + COPY)"]
```

---

## 2. กฎธุรกิจและวิธีคำนวณ (Business Rules)

1. **จำกัดสูงสุด 5 รอบต่อใบขาย (`MAX_DEPOSIT_ROUNDS = 5`):**
   - รอบที่ 1–4: ระบุจำนวนเงินได้ตั้งแต่ `> 0` จนถึง `<= Balance Due`
   - รอบที่ 5 (รอบสุดท้าย): ระบบบังคับปิดยอดคงเหลือทั้งหมด (`amount = Balance Due`) เพื่อไม่ให้ค้างเกิน 5 รอบ
2. **สูตรยอดเงิน:**
   - `Invoice Total` (มูลค่าบิลจริง) = คงที่ตลอด เพื่อความถูกต้องของรายงานยอดขาย
   - `Paid / Deposit Total` = ผลรวมยอดที่รับชำระแล้วทุกงวด (ที่ไม่ถูกยกเลิก)
   - `Balance Due` = `Invoice Total - Paid Total` (ลดลงเรื่อยๆ จนถึง `0.00` เมื่อชำระครบ)
3. **ค่าธรรมเนียมบัตรเครดิต (`+3%`) และกรณีจ่ายผสมหลายช่องทาง:**
   - **สำคัญ (ป้องกันคิดค่าบัตรซ้ำ 2 รอบ):** ยอดหนี้ตั้งต้นของระบบแบ่งจ่ายต้องยึด **`netTotal` (ยอดสุทธิก่อนค่าบัตร)** เป็นหลัก แล้วค่อยคำนวณค่าธรรมเนียม `+3%` **แยกเฉพาะงวดที่รูดบัตรจริง** (`cardFee = round2(amount * 0.03)`) เพื่อไม่ให้เกิดกรณีบวก 3% ซ้ำซ้อนกับ `cardFeeAmount` ระดับใบขายเดิม
   - ค่าธรรมเนียมบัตรเป็นค่าชาร์จเพิ่มแยกต่างหาก (`amountReceived = amount + cardFee`) **ไม่ได้นำมาหักยอดบิลสินค้า**
   - งวดที่จ่ายด้วย `cash` หรือ `transfer` ไม่คิดค่าธรรมเนียม 3% (`cardFee = 0.00`)
   - **ตัวอย่างจ่ายผสม (ค่าสินค้าสุทธิ `netTotal = 10,000.00`):**

| รอบ | ช่องทาง | ยอดหักบิล (`amount`) | ค่าบัตร 3% (`cardFee`) | เงินที่รับจริง (`amountReceived`) | คงเหลือ (`balanceDue`) |
|---|---|---:|---:|---:|---:|
| `#1` | โอนเงิน (`transfer`) | `3,000.00` | `0.00` | `3,000.00` | `7,000.00` |
| `#2` | บัตรเครดิต (`credit`) | `4,000.00` | `120.00` | `4,120.00` | `3,000.00` |
| `#3` | เงินสด (`cash`) | `3,000.00` | `0.00` | `3,000.00` | `0.00` (ชำระครบ) |
| **รวม** | | **`10,000.00`** | **`120.00`** | **`10,120.00`** | **`0.00`** |

4. **การแก้ไขกรณีคีย์ผิด (Audit Trail):**
   - ห้ามลบแถวประวัติการรับเงินทิ้ง ให้ใช้การ **กลับรายการ (`reverse`)** เพื่อให้บัญชีตรวจสอบย้อนหลังได้ครบ

---

## 3. ข้อเสนอ API Contract (รอทีม Backend ยืนยัน)

- **ตารางใหม่ `inventory.sale_payments`:** `id`, `sale_id`, `round_no` (1..5), **`receipt_no`** *(เลขที่เอกสาร Deposit รายงวด รันอัตโนมัติจาก Backend)*, `amount`, `payment_method`, `card_fee_amount`, `amount_received`, `paid_at`, `reference`, `note`, `received_by`, `reverses_payment_id`, `created_at`

| Method | Path | หน้าที่ |
|---|---|---|
| `GET` | `/api/v1/ems/inventory/sales/:id/payments` | ดึงประวัติการรับชำระทุกงวด (พร้อม `receiptNo`, `receivedByName`) + สรุป `paidTotal`, `balanceDue`, `paymentStatus` |
| `POST` | `/api/v1/ems/inventory/sales/:id/payments` | บันทึกรับเงินงวดใหม่ (`{ amount, paymentMethod, paidAt?, reference?, note? }`) → คืน `receiptNo` สำหรับออก PDF ใบ Deposit งวดนั้น |
| `POST` | `/api/v1/ems/inventory/sales/:id/payments/:paymentId/reverse` | กลับรายการรับเงินกรณีบันทึกผิด (`{ remark }`) |

- **ฟิลด์สรุปเพิ่มเติมที่ควรคืนมากับ `GET /inventory/sales` และ `GET /inventory/sales/:id`:**
  - `paymentStatus`: `'unpaid' | 'partially_paid' | 'paid'`
  - `paidTotal`: ยอดหักบิลสะสมทั้งหมดที่ไม่ถูกกลับรายการ *(ใช้แสดงช่อง `Deposit` บน PDF ใบแจ้งหนี้หลักอัตโนมัติ)*
  - `balanceDue`: ยอดคงเหลือค้างชำระ (`netTotal - paidTotal`)
  - `paymentCount`: จำนวนงวดที่ชำระแล้ว (`0..5`)
- **กฎ Validation & Permission ฝั่ง Backend:**
  - บันทึกรับชำระได้เฉพาะใบขายสถานะ `approved` เท่านั้น
  - ห้ามเกิน 5 รอบ (`round_no <= 5`), ยอด `> 0` และ `<= balanceDue`, รอบที่ 5 บังคับ `amount === balanceDue`
  - ตรวจสิทธิ์ก่อนรับชำระ/กลับรายการ (เช่น `requisitions.approve` หรือสิทธิ์ฝ่ายบัญชี)

---

## 4. สถานะฝั่ง Frontend (วางโครงรอไว้แล้ว ไม่กระทบ Production)

- **Types:** `SalePaymentStatus`, `SalePaymentRecord` (รวม `receiptNo`), `RecordSalePaymentPayload`, `SalePaymentSummary` ใน `frontend/src/types.ts`
- **UI Skeleton:** `frontend/src/components/RecordPaymentModal.tsx` (แถบความคืบหน้า, คำนวณยอดคงเหลือ + ค่าบัตร 3% รายงวด, ล็อกปิดยอดเต็มเมื่อถึงรอบที่ 5, ตารางประวัติการรับเงินพร้อมปุ่ม **`PDF`** รายงวด — ปิดซ่อนใน Production ด้วย `import.meta.env.DEV`)
- **PDF ใบรับเงินมัดจำรายงวด:** `openDepositReceiptPdfPreview()` ใน `frontend/src/lib/invoicePdf.ts` (ฟอร์ม A4 `DEPOSIT RECEIPT` รองรับ `ORIGINAL` + `COPY` 2 หน้า พร้อมข้อมูลบริษัท, เลข `receiptNo`, รอบที่จ่าย, ค่าบัตร 3% และบัญชีธนาคารทั้ง 3 บริษัท)

---

## 5. ประเด็นที่สรุปแล้ว & รอยืนยันกับฝ่ายบัญชีและทีม Backend

1. ✅ **เอกสาร PDF ระหว่างงวด (สรุปแล้วจากที่ประชุม 25 ธ.ค.):** ทุกครั้งที่มีการจ่าย Deposit จะ **ออกเอกสาร Deposit แยกต่างหากรายงวด** (พร้อมปุ่มพิมพ์ PDF ประจำแต่ละงวดในประวัติการรับชำระ) — *รอตัวอย่างแบบฟอร์มใบ Deposit และรูปแบบเลขเอกสาร (`receipt_no`) จากฝ่ายบัญชี*
2. ⏳ **จังหวะส่งมอบ (`Deliver`):** ใบที่แบ่งจ่าย Deposit สามารถกดส่งของได้ตั้งแต่หลัง `Approved` (แม้ยังจ่ายไม่ครบ) หรือต้องรอจ่ายครบ (`Balance Due = 0.00`) ก่อน?
3. ⏳ **ตัวเลขบนใบ Invoice สุดท้ายเมื่อจ่ายครบแล้ว:** ต้องการให้แสดง `Deposit = ยอดรวมที่จ่ายทั้งหมด` และ `Grand Total = 0.00` (ตามใบตัวอย่าง `IJM2611004`) ใช่หรือไม่?
