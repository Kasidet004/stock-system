# สถาปัตยกรรมระบบ (System Architecture)

**ระบบ:** Cirrus Marine Stock Management & Chatbot System  
**องค์กร:** Cirrus Marine Co., Ltd.  
**เทคโนโลยีหลัก:** Node.js (TypeScript Strict), Fastify, PostgreSQL 18, React, Vite, Gemini API

---

## 1. ภาพรวมสถาปัตยกรรม (System Overview)

```mermaid
flowchart TD
    User["ผู้ใช้งาน / พนักงานองค์กร"]
    Browser["เว็บเบราว์เซอร์ (Cirrus Marine UI - React + Vite)"]
    ViteProxy["Vite Dev / Nginx Reverse Proxy"]
    FastifyAPI["Backend API Server (Fastify + TypeScript)"]
    
    subgraph Security & Middleware
        Guard["RBAC Auth Guard (Permission & Scope)"]
        Helmet["Security Headers (Helmet)"]
        Cors["CORS Allowlist"]
        RateLimit["Rate Limiting & Lockout"]
    end

    subgraph Business Logic & Services
        AuthService["Auth & Session Service"]
        StockService["Stock & Catalog Service"]
        AdjustmentService["Stock Adjustment Service"]
        AlertService["Low-Stock Alert Service"]
        ChatService["Chatbot Service (LlmProvider)"]
    end

    subgraph Background Jobs & Integrations
        Scheduler["Node-Cron Scheduler (Hourly/Daily)"]
        EmailSender["Email Sender (Nodemailer - EML/SMTP)"]
        ExcelBuilder["Excel Generator (ExcelJS)"]
        GeminiAPI["Google Gemini LLM (@google/genai)"]
    end

    subgraph PostgreSQL 18 ("stockdb")
        CoreSchema[("Schema: core\n- users\n- roles\n- permissions\n- audit_logs")]
        InvSchema[("Schema: inventory\n- items\n- stock_ledger (Append-only)\n- stock_balances (Auto-synced)\n- stock_adjustments")]
        StockAppSchema[("Schema: stock_app\n- alert_log\n- auth_sessions\n- auth_login_attempts\n- v_chat_stock\n- v_warehouse_managers")]
    end

    User --> Browser
    Browser --> ViteProxy
    ViteProxy --> FastifyAPI
    
    FastifyAPI --> Helmet --> Cors --> RateLimit --> Guard
    Guard --> AuthService
    Guard --> StockService
    Guard --> AdjustmentService
    Guard --> AlertService
    Guard --> ChatService

    Scheduler --> AlertService
    AlertService --> ExcelBuilder
    AlertService --> EmailSender

    ChatService --> GeminiAPI
    ChatService -. "Read-only Query" .-> StockAppSchema

    AuthService --> CoreSchema
    AuthService --> StockAppSchema

    StockService --> InvSchema
    AdjustmentService --> InvSchema

    InvSchema -. "DB Triggers\n(sync_stock_balance)" .-> InvSchema
```

---

## 2. ขั้นตอนการทำงานสำคัญ (Core Workflows)

### 2.1 วงจรเอกสารปรับปรุงสต็อก (Stock Adjustment Lifecycle)

```mermaid
sequenceDiagram
    autonumber
    actor Staff as พนักงาน (Staff)
    actor Admin as ผู้ดูแลระบบ (Admin)
    participant API as Fastify API
    participant Func as DB Function (stock_app.approve_stock_adjustment)
    participant Trigger as DB Trigger (sync_stock_balance)
    participant Ledger as inventory.stock_ledger
    participant Balances as inventory.stock_balances

    Staff->>API: 1. สร้างร่างใบปรับยอด (POST /api/stock/adjustments)
    API-->>Staff: ส่งคืนหมายเลขเอกสาร (สถานะ: draft)
    
    Admin->>API: 2. สั่งอนุมัติเอกสาร (POST /api/stock/adjustments/:id/approve)
    API->>Func: เรียกใช้ SELECT stock_app.approve_stock_adjustment(...)
    Func->>Func: ล็อกแถวสินค้าด้วย pg_advisory_xact_lock
    Func->>Func: อัปเดตสถานะเอกสารเป็น 'approved'
    Func->>Trigger: Trigger ตรวจพบสถานะเปลี่ยนเป็น approved
    Trigger->>Ledger: INSERT แถวความเคลื่อนไหวใหม่ (movement_type: adjustment)
    Trigger->>Balances: คำนวณและปรับปรุงยอดคงเหลือ (quantity_on_hand)
    Func-->>API: คืนค่าสถานะความสำเร็จ
    API->>API: บันทึกประวัติลง core.audit_logs
    API-->>Admin: ส่งข้อความยืนยันการอนุมัติสำเร็จ
```

---

### 2.2 วงจรการทำงานของแชตบอท AI (Chatbot Tool Calling Workflow)

```mermaid
sequenceDiagram
    autonumber
    actor User as ผู้ใช้งาน
    participant API as Fastify Chat Endpoint
    participant Service as ChatService
    participant LLM as Google Gemini API
    participant Tools as Tool Handlers (app_ro)
    participant DB as View (stock_app.v_chat_stock)

    User->>API: ส่งคำถาม: "มีสายพานเครื่องยนต์เรือเหลือเท่าไหร่"
    API->>Service: ตรวจสอบสิทธิ์ inventory.read & ประวัติแชต
    Service->>LLM: ส่ง System Prompt + ประวัติ + ข้อความ + รายการ Tools
    LLM-->>Service: ตอบกลับ Function Call: search_products(query='สายพาน')
    Service->>Tools: เรียก Tool Handler: search_products
    Tools->>DB: ค้นหาข้อมูลแบบ Parameterized Query
    DB-->>Tools: คืนรายการสินค้า (ชื่อ, รหัส, ยอดคงเหลือ, สถานะ)
    Tools-->>Service: ส่งผลลัพธ์จากฐานข้อมูล
    Service->>LLM: ส่งผลลัพธ์ของ Function ให้โมเดลประมวลผลคำตอบ
    LLM-->>Service: สร้างคำตอบภาษาไทยสรุปยอดสินค้าจริง
    Service-->>API: สรุปคำตอบพร้อมสถิติ Token ที่ใช้งาน
    API-->>User: แสดงผลคำตอบที่หน้าจอแชต
```
