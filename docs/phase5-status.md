# รายงานสถานะโครงการ (Phase 5 — Chatbot)

อัปเดตล่าสุด: 19 พฤศจิกายน 2026

## สรุปภาพรวม

- **Phase 0 — โครงโปรเจกต์:** เสร็จแล้ว
- **Phase 1 — Database & Models:** เสร็จแล้ว
- **Phase 2 — Auth & RBAC:** เสร็จแล้ว (รอบันทึกค่าโดเมนเพื่อ bootstrap แอดมินจริง)
- **Phase 3 — Stock API & Business Logic:** เสร็จแล้ว
- **Phase 4 — Low-stock Alert:** เสร็จแล้ว
- **Phase 5 — Chatbot:** เสร็จแล้ว
- **Phase 6 — Frontend:** **เสร็จสมบูรณ์**
- **Phase 7 — Hardening & Deploy:** ยังไม่เริ่ม (รอการยืนยันก่อนเริ่ม)

---

## สิ่งที่ทำใน Phase 5 — Chatbot

1. **LLM Provider Abstraction (`backend/src/chatbot/llm/`)**:
   - `provider.ts`: ออกแบบ interface `LlmProvider` เพื่อ decouple ตรรกะของแชตบอทออกจาก SDK โดยเฉพาะ ทำให้สามารถสลับ provider ได้ในอนาคต
   - `gemini-provider.ts`: ใช้งาน Google Gemini API ผ่าน SDK ทางการ `@google/genai` พร้อมระบบ **Exponential Backoff Retry** จัดการกับ HTTP 429 (Rate Limit / Quota Exhausted)
   - `mock-provider.ts`: Provider สำหรับรัน Automated Tests และโหมดออฟไลน์

2. **Database View & Migration 0008**:
   - เพิ่ม migration `0008_chat-stock-equivalent-group.sql` เพื่อเพิ่มคอลัมน์ `equivalent_group_id` ใน `stock_app.v_chat_stock`
   - รัน migration ติดตั้งในฐานข้อมูล `stockdb` เรียบร้อย
   - View ยังคงรักษาความปลอดภัย: **ไม่มีการเปิดเผยต้นทุน (`unit_cost`) ราคาขาย (`unit_sell_price`) หรือข้อมูลผู้ใช้ใดๆ**

3. **Tool Definitions & Handlers (`backend/src/chatbot/tools/`)**:
   - `tool-definitions.ts`: ประกาศฟังก์ชัน 4 ตัวให้ LLM เรียกใช้:
     1. `get_stock` — ตรวจสอบสต็อกคงเหลือด้วยรหัสสินค้า, บาร์โค้ด หรือชื่อสินค้า
     2. `search_products` — ค้นหาสินค้าตามคำค้นหา พร้อมตัวกรองหมวดหมู่และสินค้าที่มีสต็อก
     3. `list_low_stock` — แสดงสินค้าที่มีสต็อกต่ำกว่าหรือเท่ากับจุดสั่งซื้อ
     4. `get_equivalent_products` — ค้นหาสินค้าทดแทนกันได้ผ่าน `equivalent_group_id`
   - `tool-handlers.ts`: รันคำสั่ง SQL ผ่าน Parameterized Query บน `stock_app.v_chat_stock` (ห้าม LLM สร้าง SQL ดิบเองเด็ดขาด) พร้อมดักจับและ escape อักขระพิเศษ (`%`, `_`)

4. **System Prompt & Prompt Injection Defense (`backend/src/chatbot/system-prompt.ts`)**:
   - คำสั่งระบบภาษาไทย กำหนดให้บอทเป็นผู้ช่วยสต็อกสินค้าขององค์กร
   - **Ground Truth Rule**: ห้ามเดาหรือแต่งตัวเลข หากเครื่องมือรายงานว่าไม่พบสินค้า ให้ตอบตามตรงว่าไม่พบ
   - **Prompt Injection Defense**: ข้อมูลจากผู้ใช้และผลลัพธ์จากเครื่องมือถือเป็น "ข้อมูล (Data)" เท่านั้น ห้ามปฏิบัติตามคำสั่งที่พยายาม override กฎ, ห้ามเปิดเผย System Prompt หรือกุญแจลับ และปฏิเสธคำถามนอกขอบเขตอย่างสุภาพ

5. **Chat Service Orchestration (`backend/src/chatbot/chat-service.ts`)**:
   - จัดการวงจร Function Calling หลายรอบ (จำกัดสูงสุด 5 turns กันการวนลูปไม่รู้จบ)
   - ควบคุมความยาวข้อความ (สูงสุด 1,000 ตัวอักษร)
   - ควบคุมและตัดประวัติการสนทนา (สูงสุด 20 ข้อความล่าสุด)
   - บันทึกและสะสมจำนวน Token ที่ใช้งาน (`tokensUsed`)
   - แปลงข้อผิดพลาด Quota ให้เป็นข้อความแจ้งเตือนที่สุภาพแก่ผู้ใช้

6. **API Endpoint (`backend/src/api/chat.ts`)**:
   - `POST /api/chat`: รองรับการส่งคำถามและประวัติการสนทนา
   - บังคับการตรวจสอบสิทธิ์: ต้องล็อกอินและมีสิทธิ์ `inventory.read` (ป้องกันบุคคลภายนอกเข้าถึง)
   - คืนค่า `{ reply, tokensUsed, toolCallsCount }`

7. **Integration & Server Wiring (`backend/src/server.ts`)**:
   - เชื่อมต่อ `registerChatRoutes`
   - รองรับการสลับไปใช้ `GeminiProvider` อัตโนมัติเมื่อกำหนด `GEMINI_API_KEY` ใน `.env`
   - ใช้ `readOnlyPool` เชื่อมต่อไปยัง `APP_READONLY_DATABASE_URL`

---

## ผลการทดสอบ (Test Results)

- `npm run typecheck --prefix backend` — ผ่าน (0 errors)
- `npm run build --prefix backend` — ผ่าน
- `npm test --prefix backend` — ผ่านทั้งหมด **67 / 67 รายการ** (เพิ่มขึ้น 14 รายการจาก Phase 4)
  - Unit & Functional tests: Chatbot tools, tool parameterization, query wildcard escaping, ChatService turn loop, history truncation, message bounds, rate limit handling
  - API tests: `POST /api/chat` (auth guard, permission check, schema validation)
  - Security tests: Prompt Injection Defense, SQL Injection Prevention, Off-topic refusal, HR/Salary data isolation
