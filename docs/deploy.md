# คู่มือการติดตั้งและ Deploy สู่สภาพแวดล้อม Production (Deployment Guide)

**ระบบ:** Cirrus Marine Stock Management System  
**แพลตฟอร์มเป้าหมาย:** Windows Server หรือ Linux (Ubuntu/Debian)  
**สถาปัตยกรรม:** Reverse Proxy (Nginx/Caddy) + Fastify API Service + PostgreSQL 18

---

## 1. สิ่งจำเป็นก่อนการติดตั้ง (Prerequisites)

1. **Node.js:** Node.js 22 LTS หรือ 20 LTS
2. **PostgreSQL:** PostgreSQL 18.x (หรือ 16+)
3. **เว็บเซิร์ฟเวอร์ / Reverse Proxy:** Nginx, Caddy หรือ IIS สำหรับทำ TLS/SSL Termination
4. **เครื่องมือบริหารจัดการ Process:** PM2 (`npm install -g pm2`) หรือ NSSM (สำหรับรันเป็น Windows Service)

---

## 2. ขั้นตอนการตั้งค่าสภาพแวดล้อม (Environment Configuration)

คัดลอกไฟล์ `.env.example` ไปเป็น `.env` ในเครื่อง Production และกำหนดค่าสำคัญ:

```env
# Database Connections (ใช้ Password ที่ปลอดภัย ไม่ใช้ค่าทดสอบ)
DATABASE_URL=postgresql://app_rw:<SECURE_PASSWORD>@localhost:5432/stockdb
APP_READONLY_DATABASE_URL=postgresql://app_ro:<SECURE_PASSWORD>@localhost:5432/stockdb
MIGRATOR_DATABASE_URL=postgresql://migrator:<SECURE_PASSWORD>@localhost:5432/stockdb
SCHEMA_PULL_DATABASE_URL=postgresql://postgres:<SECURE_PASSWORD>@localhost:5432/stockdb
SEED_DATABASE_URL=postgresql://postgres:<SECURE_PASSWORD>@localhost:5432/stockdb

# Server Configuration
NODE_ENV=production
PORT=3000
HOST=127.0.0.1

# Security Pepper & Allowlist
AUTH_PEPPER=<RANDOM_64_CHARACTER_SECRET_KEY>
ALLOWED_EMAIL_DOMAINS=cirrusmarine.com
FRONTEND_ORIGINS=https://stock.cirrusmarine.com

# LLM Chatbot
LLM_PROVIDER=gemini
GEMINI_API_KEY=<OFFICIAL_GEMINI_API_KEY>
CHAT_MODEL=gemini-2.5-flash

# Email Notification Configuration (Production SMTP)
SMTP_HOST=smtp.office365.com
SMTP_PORT=587
SMTP_USER=stock-alerts@cirrusmarine.com
SMTP_PASS=<EMAIL_APP_PASSWORD>
SMTP_FROM=Cirrus Marine Stock Alerts <stock-alerts@cirrusmarine.com>
ALERT_CRON_SCHEDULE=0 8 * * *
ALERT_REPEAT_INTERVAL_HOURS=24
```

> **คำเตือนความปลอดภัย:**
> * ในโหมด Production ตัวแปร `NODE_ENV=production` จะเปิดการทำงานของ `Secure` flag สำหรับ Session Cookie (Cookie จะส่งผ่าน HTTPS เท่านั้น)
> * ห้าม commit ไฟล์ `.env` เข้า Git repository โดยเด็ดขาด

---

## 3. ขั้นตอนการ Build โปรเจกต์

รันคำสั่ง Build เพื่อสร้างไฟล์ที่ Optimize แล้ว:

```powershell
# 1. ติดตั้ง Dependencies
cd backend
npm ci --omit=dev
cd ../frontend
npm ci
npm run build
cd ..

# 2. Build Backend TypeScript
cd backend
npm run build
cd ..
```

---

## 4. การรัน Service ใน Production

### วิธีที่ 1: ใช้ PM2 (แนะนำสำหรับ Node.js)

สร้างไฟล์ `ecosystem.config.cjs` ที่โฟลเดอร์หลัก:

```javascript
module.exports = {
  apps: [
    {
      name: 'cirrus-stock-backend',
      cwd: './backend',
      script: 'dist/server.js',
      instances: 'max',
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
      },
      max_memory_restart: '500M',
    },
  ],
};
```

คำสั่งสั่งรัน:
```bash
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup
```

---

### วิธีที่ 2: รันเป็น Windows Service ด้วย NSSM

1. ดาวน์โหลด NSSM (Non-Sucking Service Manager)
2. ติดตั้ง Service:
   ```cmd
   nssm install CirrusStockBackend "C:\Program Files\nodejs\node.exe" "C:\Users\USER\Desktop\stock-system\backend\dist\server.js"
   nssm set CirrusStockBackend AppDirectory "C:\Users\USER\Desktop\stock-system\backend"
   nssm start CirrusStockBackend
   ```

---

## 5. ตัวอย่างการตั้งค่า Reverse Proxy (Nginx)

```nginx
server {
    listen 80;
    server_name stock.cirrusmarine.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name stock.cirrusmarine.com;

    ssl_certificate /etc/letsencrypt/live/stock.cirrusmarine.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/stock.cirrusmarine.com/privkey.pem;

    # Static Frontend
    location / {
        root /var/www/stock-system/frontend/dist;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    # API Proxy to Fastify Backend
    location /api/ {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

---

## 6. แผนการสำรองและกู้คืนข้อมูล (Backup & Disaster Recovery)

1. **การสำรองข้อมูลอัตโนมัติ (Daily Backup Task):**
   * ตั้งค่า Windows Task Scheduler หรือ Linux Cron ให้เรียกใช้ `scripts/backup.ps1` ทุกเที่ยงคืน
   ```powershell
   powershell -File C:\Users\USER\Desktop\stock-system\scripts\backup.ps1 -BackupDir D:\StockBackups
   ```
2. **การกู้คืนข้อมูล (Restore):**
   ```powershell
   powershell -File C:\Users\USER\Desktop\stock-system\scripts\restore.ps1 -BackupFile D:\StockBackups\stockdb_backup_20261119_000000.dump
   ```
