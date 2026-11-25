import { randomUUID } from 'node:crypto';
import { buildLowStockExcel, type LowStockReportItem } from '../notifications/excelBuilder.js';
import { renderLowStockEmail } from '../notifications/templateRenderer.js';
import { EmailSender } from '../notifications/emailSender.js';
import type { IAlertRepository, EvaluatedLowStockItem } from '../repositories/alert-repository.js';
import type { PostgresNotificationRepository } from '../repositories/notification-repository.js';

export interface AlertDispatchOptions {
  repeatIntervalHours?: number;
  force?: boolean;
}

export interface AlertDispatchResult {
  eventId: string;
  totalLowStockItems: number;
  totalRecipients: number;
  sentCount: number;
  skippedDuplicateCount: number;
  skippedOptOutCount: number;
  failedCount: number;
  recipientSummaries: Array<{
    recipientId: string;
    recipientEmail: string;
    itemCount: number;
    status: 'sent' | 'failed' | 'skipped';
    error?: string;
  }>;
}

interface RecipientBundle {
  recipientId: string;
  recipientName: string;
  recipientEmail: string;
  entries: Array<{
    item: EvaluatedLowStockItem;
    warehouseId: string;
    warehouseName: string;
  }>;
}

export class LowStockAlertService {
  constructor(
    private readonly repository: IAlertRepository,
    private readonly emailSender: EmailSender,
    private readonly defaultRepeatIntervalHours: number = 24,
    private readonly notificationRepository?: PostgresNotificationRepository,
  ) {}

  async checkAndDispatchAlerts(options?: AlertDispatchOptions): Promise<AlertDispatchResult> {
    const eventId = randomUUID();
    const repeatHours = options?.repeatIntervalHours ?? this.defaultRepeatIntervalHours;
    const force = Boolean(options?.force);
    const now = new Date();

    const lowStockItems = await this.repository.findLowStockCandidates();
    if (lowStockItems.length === 0) {
      return {
        eventId,
        totalLowStockItems: 0,
        totalRecipients: 0,
        sentCount: 0,
        skippedDuplicateCount: 0,
        skippedOptOutCount: 0,
        failedCount: 0,
        recipientSummaries: [],
      };
    }

    const recipientMap = new Map<string, RecipientBundle>();
    let skippedDuplicateCount = 0;
    let skippedOptOutCount = 0;

    for (const item of lowStockItems) {
      for (const wh of item.warehouses) {
        // 1. Check user notification preferences (channel: email)
        const isEnabled = await this.repository.isEmailNotificationEnabled(wh.managerId);
        if (!isEnabled) {
          skippedOptOutCount++;
          continue;
        }

        // 2. Check duplicate suppression unless force is specified
        if (!force) {
          const lastSent = await this.repository.getLastSentAlertTime(item.itemId, wh.managerId);
          if (lastSent) {
            const elapsedHours = (now.getTime() - lastSent.getTime()) / (1000 * 60 * 60);
            if (elapsedHours < repeatHours) {
              skippedDuplicateCount++;
              continue;
            }
          }
        }

        // Group into recipient bundle
        let bundle = recipientMap.get(wh.managerId);
        if (!bundle) {
          const fallbackEmail =
            process.env.ALERT_RECIPIENT_EMAIL || process.env.SMTP_USER || wh.managerEmail;
          const isFakeEmail =
            !wh.managerEmail ||
            wh.managerEmail.endsWith('.invalid') ||
            wh.managerEmail.endsWith('.example') ||
            !wh.managerEmail.includes('@');
          const effectiveEmail =
            process.env.ALERT_RECIPIENT_EMAIL ||
            (isFakeEmail && fallbackEmail ? fallbackEmail : wh.managerEmail);

          bundle = {
            recipientId: wh.managerId,
            recipientName: wh.managerName,
            recipientEmail: effectiveEmail,
            entries: [],
          };
          recipientMap.set(wh.managerId, bundle);
        }

        // Avoid adding the exact same item multiple times to the same recipient in one run
        const alreadyInBundle = bundle.entries.some((e) => e.item.itemId === item.itemId);
        if (!alreadyInBundle) {
          bundle.entries.push({
            item,
            warehouseId: wh.warehouseId,
            warehouseName: wh.warehouseName,
          });
        }
      }
    }

    let sentCount = 0;
    let failedCount = 0;
    const recipientSummaries: AlertDispatchResult['recipientSummaries'] = [];

    const formattedDate = now.toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' });

    for (const bundle of recipientMap.values()) {
      if (bundle.entries.length === 0) {
        continue;
      }

      // Record pending logs for each item in the bundle
      const logIds: string[] = [];
      for (const entry of bundle.entries) {
        const logId = await this.repository.createAlertLog({
          eventId,
          itemId: entry.item.itemId,
          warehouseId: entry.warehouseId,
          recipientUserId: bundle.recipientId,
          quantityOnHand: entry.item.totalQuantityOnHand,
          reorderPoint: entry.item.reorderPoint,
          deliveryStatus: 'pending',
          attemptCount: 0,
          detectedAt: now,
        });
        logIds.push(logId);
      }

      try {
        // Prepare Excel report
        const excelReportItems: LowStockReportItem[] = bundle.entries.map((entry) => ({
          partNo: entry.item.partNo,
          partName: entry.item.partName,
          barcode: entry.item.barcode,
          categoryName: entry.item.categoryName,
          brandName: entry.item.brandName,
          warehouseName: entry.warehouseName,
          quantityOnHand: entry.item.totalQuantityOnHand,
          reorderPoint: entry.item.reorderPoint,
          suggestedReorderQuantity: entry.item.suggestedReorderQuantity,
        }));

        const excelBuffer = await buildLowStockExcel(excelReportItems, {
          recipientName: bundle.recipientName,
          generatedAt: now,
        });

        // Prepare email template context
        const templateItems = bundle.entries.map((entry) => ({
          partNo: entry.item.partNo,
          partName: entry.item.partName,
          warehouseName: entry.warehouseName,
          quantityOnHand: entry.item.totalQuantityOnHand,
          reorderPoint: entry.item.reorderPoint,
          suggestedReorderQuantity: entry.item.suggestedReorderQuantity,
        }));

        const { html, text } = renderLowStockEmail({
          recipientName: bundle.recipientName,
          generatedAt: formattedDate,
          totalItems: bundle.entries.length,
          items: templateItems,
        });

        const yyyymmdd = now.toISOString().slice(0, 10).replace(/-/g, '');
        const subject = `[แจ้งเตือนสต็อกต่ำ] พบสินค้าต่ำกว่าเกณฑ์จำนวน ${bundle.entries.length} รายการ`;

        const sendResult = await this.emailSender.sendMail({
          to: bundle.recipientEmail,
          subject,
          html,
          text,
          attachments: [
            {
              filename: `low-stock-report-${yyyymmdd}.xlsx`,
              content: excelBuffer,
              contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            },
          ],
        });

        if (sendResult.success) {
          sentCount++;
          for (const id of logIds) {
            await this.repository.updateAlertLogDelivery(id, 'sent');
          }
          recipientSummaries.push({
            recipientId: bundle.recipientId,
            recipientEmail: bundle.recipientEmail,
            itemCount: bundle.entries.length,
            status: 'sent',
          });

          // Create In-App Notification in core.notifications
          if (this.notificationRepository && bundle.entries.length > 0) {
            const itemCount = bundle.entries.length;
            const topItem = bundle.entries[0]?.item.partName ?? 'สินค้า';
            try {
              await this.notificationRepository.createNotification({
                userId: bundle.recipientId,
                title: `แจ้งเตือนสินค้าใกล้หมดสต็อก (${itemCount} รายการ)`,
                message: `สินค้า "${topItem}"${itemCount > 1 ? ` และอื่น ๆ อีก ${itemCount - 1} รายการ` : ''} ต่ำกว่าจุดสั่งซื้อ`,
                type: 'warning',
                link: '/products',
              });
            } catch (err) {
              // Non-blocking notification error
              console.error('Failed to create in-app low stock notification', err);
            }
          }
        } else {
          failedCount++;
          for (const id of logIds) {
            await this.repository.updateAlertLogDelivery(id, 'failed', sendResult.error);
          }
          const summary: AlertDispatchResult['recipientSummaries'][number] = {
            recipientId: bundle.recipientId,
            recipientEmail: bundle.recipientEmail,
            itemCount: bundle.entries.length,
            status: 'failed',
          };
          if (sendResult.error) {
            summary.error = sendResult.error;
          }
          recipientSummaries.push(summary);
        }
      } catch (err) {
        failedCount++;
        const errorMessage = err instanceof Error ? err.message : String(err);
        for (const id of logIds) {
          await this.repository.updateAlertLogDelivery(id, 'failed', errorMessage);
        }
        recipientSummaries.push({
          recipientId: bundle.recipientId,
          recipientEmail: bundle.recipientEmail,
          itemCount: bundle.entries.length,
          status: 'failed',
          error: errorMessage,
        });
      }
    }

    return {
      eventId,
      totalLowStockItems: lowStockItems.length,
      totalRecipients: recipientMap.size,
      sentCount,
      skippedDuplicateCount,
      skippedOptOutCount,
      failedCount,
      recipientSummaries,
    };
  }
}
