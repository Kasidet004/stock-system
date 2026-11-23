import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LowStockAlertService } from '../src/services/low-stock-alert-service.js';
import type {
  IAlertRepository,
  EvaluatedLowStockItem,
  AlertLogRecord,
  AlertHistoryItem,
} from '../src/repositories/alert-repository.js';
import { EmailSender, type SendEmailOptions, type SendEmailResult } from '../src/notifications/emailSender.js';

class MockAlertRepository implements IAlertRepository {
  public lowStockCandidates: EvaluatedLowStockItem[] = [];
  public disabledEmailUsers: Set<string> = new Set();
  public lastSentMap: Map<string, Date> = new Map();
  public createdLogs: AlertLogRecord[] = [];
  public updatedLogs: Map<string, { status: 'sent' | 'failed'; error?: string }> = new Map();

  async findLowStockCandidates(): Promise<EvaluatedLowStockItem[]> {
    return this.lowStockCandidates;
  }

  async isEmailNotificationEnabled(userId: string): Promise<boolean> {
    return !this.disabledEmailUsers.has(userId);
  }

  async getLastSentAlertTime(itemId: string, recipientUserId: string): Promise<Date | null> {
    const key = `${itemId}:${recipientUserId}`;
    return this.lastSentMap.get(key) ?? null;
  }

  async createAlertLog(entry: AlertLogRecord): Promise<string> {
    this.createdLogs.push(entry);
    const id = `mock-log-${this.createdLogs.length}`;
    return id;
  }

  async updateAlertLogDelivery(id: string, status: 'sent' | 'failed', error?: string): Promise<void> {
    this.updatedLogs.set(id, { status, error });
  }

  async getAlertHistory(_limit?: number, _offset?: number): Promise<AlertHistoryItem[]> {
    return [];
  }
}

class MockEmailSender extends EmailSender {
  public sentEmails: SendEmailOptions[] = [];
  public shouldFail = false;
  public failureMessage = 'SMTP connection timeout';

  override async sendMail(options: SendEmailOptions): Promise<SendEmailResult> {
    this.sentEmails.push(options);
    if (this.shouldFail) {
      return {
        success: false,
        error: this.failureMessage,
      };
    }
    return {
      success: true,
      messageId: `<mock-${Date.now()}@domain.local>`,
    };
  }
}

test('LowStockAlertService aggregates multiple items into ONE email per warehouse manager', async () => {
  const repository = new MockAlertRepository();
  const emailSender = new MockEmailSender();
  const service = new LowStockAlertService(repository, emailSender, 24);

  const managerA = {
    managerId: '00000000-0000-0000-0000-000000000001',
    managerName: 'ผู้จัดการ คลังกลาง',
    managerEmail: 'manager.a@company.local',
  };

  repository.lowStockCandidates = [
    {
      itemId: '11111111-1111-1111-1111-111111111111',
      partNo: 'SKU-001',
      partName: 'สินค้า A',
      barcode: '1234567890',
      categoryName: 'หมวดหมู่ทั่วไป',
      brandName: 'ยี่ห้อ ก',
      totalQuantityOnHand: '2.000',
      reorderPoint: '10.000',
      suggestedReorderQuantity: '8.000',
      warehouses: [
        {
          warehouseId: 'w1',
          warehouseName: 'คลังหลัก',
          warehouseCode: 'WH-MAIN',
          ...managerA,
        },
      ],
    },
    {
      itemId: '22222222-2222-2222-2222-222222222222',
      partNo: 'SKU-002',
      partName: 'สินค้า B',
      barcode: '9876543210',
      categoryName: 'หมวดหมู่อะไหล่',
      brandName: 'ยี่ห้อ ข',
      totalQuantityOnHand: '0.000',
      reorderPoint: '5.000',
      suggestedReorderQuantity: '5.000',
      warehouses: [
        {
          warehouseId: 'w1',
          warehouseName: 'คลังหลัก',
          warehouseCode: 'WH-MAIN',
          ...managerA,
        },
      ],
    },
  ];

  const result = await service.checkAndDispatchAlerts();

  assert.equal(result.totalLowStockItems, 2);
  assert.equal(result.totalRecipients, 1);
  assert.equal(result.sentCount, 1);
  assert.equal(result.skippedDuplicateCount, 0);

  // Exactly 1 email was sent containing both items
  assert.equal(emailSender.sentEmails.length, 1);
  const sentMail = emailSender.sentEmails[0];
  assert.equal(sentMail.to, 'manager.a@company.local');
  assert.ok(sentMail.subject.includes('2 รายการ'));
  assert.ok(sentMail.html.includes('SKU-001'));
  assert.ok(sentMail.html.includes('SKU-002'));
  assert.equal(sentMail.attachments?.length, 1);
  assert.ok(sentMail.attachments[0].filename.endsWith('.xlsx'));

  // Alert logs created and marked sent
  assert.equal(repository.createdLogs.length, 2);
  assert.equal(repository.updatedLogs.size, 2);
  assert.equal(repository.updatedLogs.get('mock-log-1')?.status, 'sent');
  assert.equal(repository.updatedLogs.get('mock-log-2')?.status, 'sent');
});

test('LowStockAlertService suppresses duplicate alerts within repeatIntervalHours unless force is true', async () => {
  const repository = new MockAlertRepository();
  const emailSender = new MockEmailSender();
  const service = new LowStockAlertService(repository, emailSender, 24);

  const managerId = '00000000-0000-0000-0000-000000000002';
  const itemId = '33333333-3333-3333-3333-333333333333';

  repository.lowStockCandidates = [
    {
      itemId,
      partNo: 'SKU-003',
      partName: 'สินค้า C',
      barcode: null,
      categoryName: null,
      brandName: null,
      totalQuantityOnHand: '1.000',
      reorderPoint: '10.000',
      suggestedReorderQuantity: '9.000',
      warehouses: [
        {
          warehouseId: 'w2',
          warehouseName: 'คลัง 2',
          warehouseCode: 'WH-02',
          managerId,
          managerName: 'ผู้จัดการ คลังสอง',
          managerEmail: 'manager.two@company.local',
        },
      ],
    },
  ];

  // Case 1: Alert sent 2 hours ago (within 24h window) -> Suppressed!
  const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
  repository.lastSentMap.set(`${itemId}:${managerId}`, twoHoursAgo);

  const suppressedResult = await service.checkAndDispatchAlerts();
  assert.equal(suppressedResult.sentCount, 0);
  assert.equal(suppressedResult.skippedDuplicateCount, 1);
  assert.equal(emailSender.sentEmails.length, 0);

  // Case 2: Force dispatch ignores the repeat window -> Sent!
  const forcedResult = await service.checkAndDispatchAlerts({ force: true });
  assert.equal(forcedResult.sentCount, 1);
  assert.equal(forcedResult.skippedDuplicateCount, 0);
  assert.equal(emailSender.sentEmails.length, 1);

  // Case 3: Alert sent 25 hours ago (> 24h) -> Re-alerts!
  const twentyFiveHoursAgo = new Date(Date.now() - 25 * 60 * 60 * 1000);
  repository.lastSentMap.set(`${itemId}:${managerId}`, twentyFiveHoursAgo);

  const repeatResult = await service.checkAndDispatchAlerts();
  assert.equal(repeatResult.sentCount, 1);
  assert.equal(emailSender.sentEmails.length, 2);
});

test('LowStockAlertService respects user notification opt-out for email channel', async () => {
  const repository = new MockAlertRepository();
  const emailSender = new MockEmailSender();
  const service = new LowStockAlertService(repository, emailSender, 24);

  const managerId = '00000000-0000-0000-0000-000000000003';
  repository.disabledEmailUsers.add(managerId);

  repository.lowStockCandidates = [
    {
      itemId: '44444444-4444-4444-4444-444444444444',
      partNo: 'SKU-004',
      partName: 'สินค้า D',
      barcode: null,
      categoryName: null,
      brandName: null,
      totalQuantityOnHand: '0.000',
      reorderPoint: '10.000',
      suggestedReorderQuantity: '10.000',
      warehouses: [
        {
          warehouseId: 'w3',
          warehouseName: 'คลัง 3',
          warehouseCode: 'WH-03',
          managerId,
          managerName: 'ผู้จัดการ คลังสาม',
          managerEmail: 'manager.three@company.local',
        },
      ],
    },
  ];

  const result = await service.checkAndDispatchAlerts();
  assert.equal(result.sentCount, 0);
  assert.equal(result.skippedOptOutCount, 1);
  assert.equal(emailSender.sentEmails.length, 0);
});

test('LowStockAlertService marks alert logs as failed when email transport fails', async () => {
  const repository = new MockAlertRepository();
  const emailSender = new MockEmailSender();
  emailSender.shouldFail = true;
  emailSender.failureMessage = 'Connection refused by mail server';

  const service = new LowStockAlertService(repository, emailSender, 24);

  repository.lowStockCandidates = [
    {
      itemId: '55555555-5555-5555-5555-555555555555',
      partNo: 'SKU-FAIL',
      partName: 'สินค้าทดสอบล้มเหลว',
      barcode: null,
      categoryName: null,
      brandName: null,
      totalQuantityOnHand: '1.000',
      reorderPoint: '20.000',
      suggestedReorderQuantity: '19.000',
      warehouses: [
        {
          warehouseId: 'w1',
          warehouseName: 'คลัง 1',
          warehouseCode: 'WH-01',
          managerId: 'mgr-1',
          managerName: 'ผู้จัดการ',
          managerEmail: 'mgr@company.local',
        },
      ],
    },
  ];

  const result = await service.checkAndDispatchAlerts();
  assert.equal(result.sentCount, 0);
  assert.equal(result.failedCount, 1);
  assert.equal(repository.updatedLogs.get('mock-log-1')?.status, 'failed');
  assert.equal(repository.updatedLogs.get('mock-log-1')?.error, 'Connection refused by mail server');
});
