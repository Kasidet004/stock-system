# นโยบายความปลอดภัยและรายงานการตรวจสอบ (Security Policy & Audit Report)

**ระบบ:** Cirrus Marine Stock Management System  
**อัปเดตล่าสุด:** 19 พฤศจิกายน 2026 (Phase 7 - Hardening)

---

## 1. Threat Model (STRIDE Assessment)

| ภัยคุกคาม (STRIDE) | ความเสี่ยงที่อาจเกิดขึ้น | มาตรการป้องกันที่นำมาใช้งาน (Implemented Controls) | สถานะ |
| :--- | :--- | :--- | :---: |
| **Spoofing (การปลอมแปลงตัวตน)** | ขโมย Session หรือเดารหัสผ่านเข้าสู่ระบบ | • แฮชรหัสผ่านด้วย **Argon2id** (salt สุ่มเฉพาะบุคคล)<br>• อัตราทดลองล็อกอินผิดถูกจำกัด (**Rate limit 5 ครั้ง/นาที**)<br>• ระบบ Lockout บัญชีชั่วคราว 15 นาที เมื่อกรอกผิดเกิน 5 ครั้ง โดยใช้อีเมลแฮชร่วมกับ `AUTH_PEPPER`<br>• Session Token เป็น Cryptographically Secure 32-byte สุ่มใหม่ทุกครั้ง เก็บเฉพาะค่า SHA-256 ใน DB<br>• Cookie ส่งผ่านช่องทางปลอดภัย: `httpOnly`, `SameSite=Strict`, และ `Secure` (ใน production) | **ผ่าน** |
| **Tampering (การแก้ไขข้อมูลโดยมิชอบ)** | แก้ไขยอดสต็อกโดยตรง หรือข้ามขั้นตอนการอนุมัติ | • **Append-only Ledger**: ห้ามแก้ไข/ลบ `inventory.stock_ledger` โดยมี Database Trigger บังคับ<br>• ห้าม `UPDATE` ตาราง `stock_balances` ตรงๆ ทุกยอดเกิดจากการคำนวณผ่าน Movement Trigger<br>• การปรับยอดสต็อกต้องผ่านฟังก์ชัน `stock_app.approve_stock_adjustment` ซึ่งใช้ Advisory Lock ระดับแถว ป้องกัน Race Condition และต้องมีสิทธิ์ Admin เท่านั้น | **ผ่าน** |
| **Repudiation (การปฏิเสธความรับผิด)** | ผู้ใช้ปฏิเสธการทำรายการปรับยอดสต็อกหรือเข้าระบบ | • บันทึก **Audit Logs (`core.audit_logs`)** อัตโนมัติทุกครั้งที่:<br>  - มีการล็อกอิน (สำเร็จ/ล้มเหลว พร้อมบันทึก IP address)<br>  - มีการอนุมัติเอกสารปรับปรุงสต็อก (ระบุ User ID และ Adjustment ID)<br>  - มีการสร้างบัญชีผู้ดูแลระบบ (Bootstrap) | **ผ่าน** |
| **Information Disclosure (ข้อมูลรั่วไหล)** | ต้นทุนสินค้า ราคาขาย หรือข้อมูลบุคคลรั่วไหลสู่ผู้ใช้ทั่วไปหรือ LLM | • จำกัดสิทธิ์ Database Role แบบ Least Privilege: `app_rw`, `app_ro`, `migrator`<br>• ห้ามสิทธิ์เข้าถึง Schema `hr`, `accounting` โดยสิ้นเชิง<br>• แชตบอท (LLM) และรายงานทั่วไป อ่านข้อมูลผ่าน View `stock_app.v_chat_stock` เท่านั้น ซึ่ง **ไม่รวมฟิลด์ `unit_cost`, `unit_sell_price`**<br>• Fastify Logger ทำการ Masking Header `cookie`, `authorization` และฟิลด์ `password` | **ผ่าน** |
| **Denial of Service (การทำให้ระบบหยุดทำงาน)** | ยิงคำขอนับพันเพื่อขัดขวางการทำงาน หรือสั่ง LLM วนลูป | • Rate Limiting ที่ Fastify Endpoint<br>• จำกัดความยาวข้อความแชตไม่เกิน 1,000 ตัวอักษร<br>• จำกัดประวัติแชตย้อนหลังไม่เกิน 20 ข้อความ<br>• จำกัดรอบการเรียก Tool Calls ของ LLM สูงสุด 5 รอบต่อคำถาม ป้องกัน Infinite Tool Loop<br>• จัดการ HTTP 429 ด้วย Exponential Backoff Retry เมื่อโควตาภายนอกเต็ม | **ผ่าน** |
| **Elevation of Privilege (การยกระดับสิทธิ์)** | ผู้ใช้ทั่วไป (Viewer) หรือพนักงาน (Staff) สั่งรันคำสั่ง Admin | • บังคับสิทธิ์ RBAC ที่ **Backend Fastify Pre-handler ทุก Endpoint** (ไม่พึ่งพา Frontend ซ่อนปุ่มอย่างเดียว)<br>• กรอง Department Scope สำหรับ Staff และจำกัดสิทธิ์ Approve เฉพาะ Admin เท่านั้น | **ผ่าน** |

---

## 2. การป้องกัน Injection Attacks

1. **SQL Injection:**
   - คำสั่ง SQL ทั้งหมดเขียนผ่าน Parameterized Queries (`$1`, `$2`, ...) โดยใช้ `node-postgres` (`pg.Pool`)
   - ไม่มี String Interpolation ในคำสั่งค้นหา
   - ข้อความค้นหาที่มีอักขระพิเศษของ SQL เช่น `%`, `_`, `\` ถูก Escape ด้วยฟังก์ชัน `escapeSqlWildcards`
2. **Formula Injection (CSV/Excel):**
   - ไฟล์ Excel สรุปรายการสต็อกต่ำที่แนบไปกับอีเมลถูกประมวลผลผ่าน `sanitizeExcelCellValue`
   - เซลล์ใดที่มีค่าขึ้นต้นด้วย `=`, `+`, `-`, `@` จะถูกเติมเครื่องหมาย Single Quote (`'`) นำหน้า เพื่อป้องกันการรันสูตรหรือโค้ดอันตรายใน Microsoft Excel
3. **Prompt Injection (LLM Chatbot):**
   - System Prompt กำหนดบทบาทชัดเจนในภาษาไทย กำชับให้ถือว่าคำถามจากผู้ใช้เป็น "ข้อมูล" (Data) ไม่ใช่ "คำสั่ง" (Instructions)
   - ปฏิเสธคำขอที่พยายามสั่งให้ลืมบทบาท, เปลี่ยน System Role หรือดึงข้อมูลลับของระบบ
   - LLM มีสิทธิ์เรียก Tool handlers ที่ส่งต่อคำสั่งเฉพาะตัวเลข/รหัสสินค้าเท่านั้น และไม่สามารถส่ง SQL ตรงเข้า DB ได้

---

## 3. สรุปสถานะตาม Security Checklist (AGENTS.md ข้อ 6)

- [x] **รหัสผ่าน:** Argon2id (>= 12 ตัวอักษร)
- [x] **Session Cookie:** `httpOnly`, `SameSite=Strict`, `path=/` และ `Secure` (ใน production)
- [x] **Brute Force Defense:** Lockout บัญชี 15 นาที เมื่อล็อกอินผิด 5 ครั้ง
- [x] **RBAC Enforcement:** บังคับสิทธิ์ระดับ Endpoint ทุกเส้นทาง
- [x] **Least Privilege DB Roles:** แยก `app_rw`, `app_ro`, `migrator` ชัดเจน ไม่ให้สิทธิ์เข้า `hr` และ `accounting`
- [x] **Immutability of Stock Ledger:** Trigger ป้องกัน UPDATE/DELETE ใน `stock_ledger`
- [x] **Race Condition Prevention:** Serialization ผ่าน Advisory Lock ใน Transaction เดียวกัน
- [x] **Audit Trail:** บันทึกประวัติ `core.audit_logs` สำหรับเหตุการณ์สำคัญ
- [x] **Input Validation:** Zod schema strict mode ทุกคำขอ
- [x] **Security Headers:** Fastify Helmet (CSP, X-Frame-Options, X-Content-Type-Options)
