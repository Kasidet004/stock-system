CREATE OR REPLACE FUNCTION inventory.sync_stock_balance() RETURNS trigger
    LANGUAGE plpgsql
    AS $function$
DECLARE
  v_balance_id uuid;
BEGIN
  IF NEW.warehouse_id IS NULL THEN
    RETURN NEW;
  END IF;

  -- Update existing rows first. INSERT ... ON CONFLICT checks the proposed
  -- row constraints before resolving the conflict, so a valid negative
  -- movement cannot use it when the current balance is already present.
  UPDATE inventory.stock_balances
  SET quantity_on_hand = quantity_on_hand + NEW.quantity,
      last_updated = now()
  WHERE item_id = NEW.item_id
    AND warehouse_id = NEW.warehouse_id
    AND lot_id IS NOT DISTINCT FROM NEW.lot_id
  RETURNING id INTO v_balance_id;

  IF v_balance_id IS NULL THEN
    IF NEW.quantity < 0 THEN
      RAISE EXCEPTION 'Insufficient warehouse stock for item %.', NEW.item_id USING ERRCODE = 'IV002';
    END IF;

    INSERT INTO inventory.stock_balances
           (item_id, warehouse_id, lot_id, quantity_on_hand, last_updated)
    VALUES (NEW.item_id, NEW.warehouse_id, NEW.lot_id, NEW.quantity, now())
    ON CONFLICT ON CONSTRAINT uq_stock_balances_key
    DO UPDATE SET quantity_on_hand = inventory.stock_balances.quantity_on_hand + NEW.quantity,
                  last_updated = now();
  END IF;

  v_balance_id := NULL;
  UPDATE inventory.stock_location_balances
  SET quantity_on_hand = quantity_on_hand + NEW.quantity,
      last_updated = now()
  WHERE item_id = NEW.item_id
    AND warehouse_id = NEW.warehouse_id
    AND location_id = NEW.location_id
    AND lot_id IS NOT DISTINCT FROM NEW.lot_id
  RETURNING id INTO v_balance_id;

  IF v_balance_id IS NULL THEN
    IF NEW.quantity < 0 THEN
      RAISE EXCEPTION 'Insufficient location stock for item %.', NEW.item_id USING ERRCODE = 'IV002';
    END IF;

    INSERT INTO inventory.stock_location_balances
           (item_id, warehouse_id, location_id, lot_id, quantity_on_hand, last_updated)
    VALUES (NEW.item_id, NEW.warehouse_id, NEW.location_id, NEW.lot_id, NEW.quantity, now())
    ON CONFLICT ON CONSTRAINT uq_stock_location_balances_key
    DO UPDATE SET quantity_on_hand = inventory.stock_location_balances.quantity_on_hand + NEW.quantity,
                  last_updated = now();
  END IF;

  RETURN NEW;
END;
$function$;
