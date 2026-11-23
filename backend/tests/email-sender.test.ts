import assert from 'node:assert/strict';
import { existsSync, readFileSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { test } from 'node:test';
import { EmailSender } from '../src/notifications/emailSender.js';

test('EmailSender saves RFC 2822 .eml files with attachment in file transport mode', async () => {
  const testEmlDir = resolve(process.cwd(), 'tmp/test-emails');
  const emailSender = new EmailSender({
    transport: 'file',
    emlDir: testEmlDir,
    from: 'test-sender@company.local',
  });

  const dummyAttachment = Buffer.from('TEST-EXCEL-DATA-MOCK');

  const result = await emailSender.sendMail({
    to: 'warehouse.manager@company.local',
    subject: '[Test] แจ้งเตือนสินค้าสต็อกต่ำ',
    html: '<p>เนื้อหาทดสอบภาษาไทย</p>',
    text: 'เนื้อหาทดสอบภาษาไทย',
    attachments: [
      {
        filename: 'report.xlsx',
        content: dummyAttachment,
        contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      },
    ],
  });

  assert.equal(result.success, true);
  assert.ok(result.savedFilePath);
  assert.ok(existsSync(result.savedFilePath));

  // Inspect .eml file content
  const emlContent = readFileSync(result.savedFilePath, 'utf-8');
  assert.ok(emlContent.includes('To: warehouse.manager@company.local'));
  assert.ok(emlContent.includes('From: test-sender@company.local'));
  assert.ok(emlContent.includes('report.xlsx'));

  // Cleanup test directory
  rmSync(testEmlDir, { recursive: true, force: true });
});
