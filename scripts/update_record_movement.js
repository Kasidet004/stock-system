const path = require('path');
const { Client } = require(path.resolve('./backend/node_modules/pg'));

async function updateRecordMovementFunc() {
  const client = new Client({ connectionString: 'postgresql://postgres:1234@localhost:5432/stockdb' });
  await client.connect();

  await client.query(`
    CREATE OR REPLACE FUNCTION stock_app.record_stock_movement(
      p_movement_id uuid,
      p_item_id uuid,
      p_warehouse_id uuid,
      p_location_id uuid,
      p_quantity numeric,
      p_unit_cost numeric,
      p_user_id uuid,
      p_notes text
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
      -- Get or create lot for item
      SELECT id INTO v_lot_id FROM inventory.lots WHERE lot_no = 'DEFAULT' LIMIT 1;
      IF v_lot_id IS NULL THEN
        SELECT id INTO v_lot_id FROM inventory.lots ORDER BY created_at LIMIT 1;
      END IF;
      IF v_lot_id IS NULL THEN
        INSERT INTO inventory.lots (id, lot_no, received_by, note)
        VALUES ('e0000000-0000-4000-8000-000000000009'::uuid, 'DEFAULT', p_user_id, 'Default lot for app movements')
        ON CONFLICT DO NOTHING;
        v_lot_id := 'e0000000-0000-4000-8000-000000000009'::uuid;
      END IF;

      -- Map movement type to Schema 42 ledger_movement_type
      IF p_quantity > 0 THEN
        v_movement_type := 'receipt'::inventory.ledger_movement_type;
        v_source_type := 'lot'::inventory.ledger_source_type;
      ELSE
        v_movement_type := 'requisition'::inventory.ledger_movement_type;
        v_source_type := 'requisition'::inventory.ledger_source_type;
      END IF;

      INSERT INTO inventory.stock_ledger (
        id,
        part_id,
        item_id,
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
  `);

  console.log('Updated stock_app.record_stock_movement successfully.');
  await client.end();
}

updateRecordMovementFunc().catch(console.error);
