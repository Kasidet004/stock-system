import cron, { type ScheduledTask } from 'node-cron';
import type { LowStockAlertService } from '../services/low-stock-alert-service.js';

let scheduledTask: ScheduledTask | null = null;

export interface SchedulerOptions {
  cronExpression?: string;
  onSuccess?: (result: unknown) => void;
  onError?: (err: unknown) => void;
}

/**
 * Starts the periodic low-stock alert cron job.
 * Default schedule: Every day at 08:00 AM ('0 8 * * *')
 */
export function startAlertScheduler(
  service: LowStockAlertService,
  options?: SchedulerOptions,
): ScheduledTask {
  if (scheduledTask) {
    scheduledTask.stop();
  }

  const cronExpression = options?.cronExpression ?? process.env.LOW_STOCK_ALERT_CRON ?? '0 8 * * *';

  if (!cron.validate(cronExpression)) {
    throw new Error(`Invalid CRON expression: "${cronExpression}"`);
  }

  scheduledTask = cron.schedule(cronExpression, async () => {
    try {
      const result = await service.checkAndDispatchAlerts();
      options?.onSuccess?.(result);
    } catch (err) {
      options?.onError?.(err);
    }
  });

  return scheduledTask;
}

/**
 * Stops the running alert cron task if active.
 */
export function stopAlertScheduler(): void {
  if (scheduledTask) {
    scheduledTask.stop();
    scheduledTask = null;
  }
}
