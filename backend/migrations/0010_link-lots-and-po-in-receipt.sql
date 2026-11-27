-- Migration: 0010_link-lots-and-po-in-receipt.sql
-- Description: Update stock_app.record_stock_movement and inventory.lot_lines_post_ledger to support exact lot and lot_lines recording without double-counting

-- 1. Update lot_lines trigger function to respect app transaction control
CREATE OR REPLACE FUNCTION inventory.lot_lines_post_ledger()
RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
  v_received_by uuid;
BEGIN
  -- When receipt is managed directly by application transaction, bypass trigger to prevent duplicate stock ledger entries
  IF current_setting('stock_app.skip_lot_lines_trigger', true) = 'on' THEN
    RETURN NEW;
  END IF;

  SELECT received_by INTO v_received_by FROM inventory.lots WHERE id = NEW.lot_id;

  INSERT INTO inventory.stock_ledger (
    part_id, lot_id, movement_type, quantity,
    source_document_type, source_document_id, source_document_line_id, actor
  ) VALUES (
    NEW.part_id, NEW.lot_id, 'receipt', NEW.quantity,
    'lot', NEW.lot_id, NEW.id, v_received_by
  );
  RETURN NEW;
END;
$$;

-- 2. 11-parameter function with explicit lot_id, warehouse_id, and notes
CREATE OR REPLACE FUNCTION stock_app.record_stock_movement(
  p_movement_id uuid,
  p_item_id uuid,
  p_warehouse_id uuid,
  p_location_id uuid,
  p_movement_type inventory.movement_type,
  p_quantity numeric,
  p_unit_cost numeric,
  p_reference_type inventory.movement_reference_type,
  p_user_id uuid,
  p_notes text,
  p_lot_id uuid
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $function$
DECLARE
  v_lot_id uuid;
  v_movement_type inventory.ledger_movement_type;
  v_source_type inventory.ledger_source_type;
BEGIN
  IF p_lot_id IS NOT NULL THEN
    v_lot_id := p_lot_id;
  ELSE
    SELECT id INTO v_lot_id FROM inventory.lots WHERE lot_no = 'DEFAULT' LIMIT 1;
    IF v_lot_id IS NULL THEN
      SELECT id INTO v_lot_id FROM inventory.lots ORDER BY created_at LIMIT 1;
    END IF;
    IF v_lot_id IS NULL THEN
      INSERT INTO inventory.lots (id, lot_no, received_by, po_number, note)
      VALUES ('e0000000-0000-4000-8000-000000000009'::uuid, 'DEFAULT', p_user_id, 'DEFAULT', 'Default lot for app movements')
      ON CONFLICT DO NOTHING;
      v_lot_id := 'e0000000-0000-4000-8000-000000000009'::uuid;
    END IF;
  END IF;

  -- Map to Schema 42 ledger types
  IF p_movement_type::text = 'receipt' THEN
    v_movement_type := 'receipt'::inventory.ledger_movement_type;
    v_source_type := 'lot'::inventory.ledger_source_type;
  ELSIF p_movement_type::text = 'issue' THEN
    v_movement_type := 'requisition'::inventory.ledger_movement_type;
    v_source_type := 'requisition'::inventory.ledger_source_type;
  ELSIF p_movement_type::text = 'return' THEN
    v_movement_type := 'return'::inventory.ledger_movement_type;
    v_source_type := 'return'::inventory.ledger_source_type;
  ELSIF p_movement_type::text = 'sale' THEN
    v_movement_type := 'sale'::inventory.ledger_movement_type;
    v_source_type := 'sale'::inventory.ledger_source_type;
  ELSE
    v_movement_type := 'adjustment'::inventory.ledger_movement_type;
    v_source_type := 'adjustment'::inventory.ledger_source_type;
  END IF;

  INSERT INTO inventory.stock_ledger (
    id,
    part_id,
    lot_id,
    warehouse_id,
    movement_type,
    quantity,
    source_document_type,
    source_document_id,
    source_document_line_id,
    notes,
    actor,
    created_at
  ) VALUES (
    COALESCE(p_movement_id, gen_random_uuid()),
    p_item_id,
    v_lot_id,
    p_warehouse_id,
    v_movement_type,
    p_quantity,
    v_source_type,
    COALESCE(p_movement_id, gen_random_uuid()),
    COALESCE(p_movement_id, gen_random_uuid()),
    p_notes,
    p_user_id,
    NOW()
  );

  RETURN p_movement_id;
END;
$function$;

-- 3. 10-parameter overload forwarding to 11-parameter function
CREATE OR REPLACE FUNCTION stock_app.record_stock_movement(
  p_movement_id uuid,
  p_item_id uuid,
  p_warehouse_id uuid,
  p_location_id uuid,
  p_movement_type inventory.movement_type,
  p_quantity numeric,
  p_unit_cost numeric,
  p_reference_type inventory.movement_reference_type,
  p_user_id uuid,
  p_notes text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $function$
BEGIN
  RETURN stock_app.record_stock_movement(
    p_movement_id, p_item_id, p_warehouse_id, p_location_id,
    p_movement_type, p_quantity, p_unit_cost, p_reference_type,
    p_user_id, p_notes, NULL::uuid
  );
END;
$function$;
