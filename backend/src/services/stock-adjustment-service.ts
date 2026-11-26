import { z } from 'zod';
import type { StockAdjustmentActor, StockAdjustmentRepository } from '../repositories/stock-adjustment-repository.js';

const decimalQuantity = z.string().regex(/^(?:0|[1-9]\d{0,8})(?:\.\d{1,3})?$/);

/** Validates a stock adjustment draft without floating-point conversion. */
export const stockAdjustmentDraftSchema = z.object({
  reason: z.string().trim().min(1).max(500),
  lines: z.array(z.object({
    itemId: z.uuid(),
    warehouseId: z.uuid(),
    locationId: z.uuid().optional(),
    lotId: z.uuid().nullable().optional(),
    quantityAfter: decimalQuantity,
  }).strict()).min(1).max(100),
}).strict().superRefine((draft, context) => {
  const targets = new Set<string>();
  draft.lines.forEach((line, index) => {
    const target = [line.itemId, line.warehouseId, line.locationId ?? '', line.lotId ?? ''].join(':');
    if (targets.has(target)) {
      context.addIssue({ code: 'custom', path: ['lines', index], message: 'Duplicate adjustment target.' });
    }
    targets.add(target);
  });
});

export type StockAdjustmentDraftInput = z.infer<typeof stockAdjustmentDraftSchema>;

/** Coordinates draft stock-count adjustments and approval through database triggers. */
export class StockAdjustmentService {
  constructor(private readonly repository: StockAdjustmentRepository) {}

  createDraft(actor: StockAdjustmentActor, input: StockAdjustmentDraftInput) {
    return this.repository.createDraft(actor, input);
  }

  getAdjustment(actor: StockAdjustmentActor, adjustmentId: string) {
    return this.repository.getAdjustment(actor, adjustmentId);
  }

  updateDraftLine(actor: StockAdjustmentActor, adjustmentId: string, lineId: string, quantityAfter: string) {
    return this.repository.updateDraftLine(actor, adjustmentId, lineId, quantityAfter);
  }

  approveAdjustment(actor: StockAdjustmentActor, adjustmentId: string) {
    return this.repository.approveAdjustment(actor, adjustmentId);
  }

  listAdjustments(actor: StockAdjustmentActor, search?: string) {
    return this.repository.listAdjustments(actor, search);
  }
}
