DO $$
BEGIN
  CREATE ROLE stock_adjuster NOLOGIN;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
ALTER ROLE stock_adjuster NOLOGIN;

GRANT USAGE ON SCHEMA inventory, stock_app TO stock_adjuster;
GRANT SELECT, UPDATE ON inventory.stock_adjustments, inventory.stock_adjustment_lines TO stock_adjuster;
GRANT SELECT ON inventory.items, inventory.item_lots, inventory.warehouse_locations,
  inventory.stock_location_balances TO stock_adjuster;
GRANT INSERT ON inventory.stock_ledger TO stock_adjuster;
GRANT SELECT, INSERT, UPDATE ON inventory.stock_balances,
  inventory.stock_location_balances TO stock_adjuster;
GRANT CREATE ON SCHEMA stock_app TO stock_adjuster;

CREATE FUNCTION stock_app.approve_stock_adjustment(p_adjustment_id uuid, p_approved_by uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, stock_app, inventory
AS $function$
DECLARE
  v_item_id uuid;
  v_updated_id uuid;
BEGIN
  FOR v_item_id IN
    SELECT DISTINCT line.item_id
    FROM inventory.stock_adjustment_lines AS line
    WHERE line.adjustment_id = p_adjustment_id
    ORDER BY line.item_id
  LOOP
    PERFORM pg_catalog.pg_advisory_xact_lock(
      pg_catalog.hashtextextended('stock-adjustment:' || v_item_id::text, 0)
    );
  END LOOP;

  UPDATE inventory.stock_adjustments
  SET status = 'approved'::inventory.stock_adjustment_status,
      approved_by = p_approved_by
  WHERE id = p_adjustment_id
    AND status = 'draft'::inventory.stock_adjustment_status
  RETURNING id INTO v_updated_id;

  RETURN v_updated_id IS NOT NULL;
END;
$function$;

ALTER FUNCTION stock_app.approve_stock_adjustment(uuid, uuid) OWNER TO stock_adjuster;
REVOKE CREATE ON SCHEMA stock_app FROM stock_adjuster;
REVOKE ALL ON FUNCTION stock_app.approve_stock_adjustment(uuid, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION stock_app.approve_stock_adjustment(uuid, uuid) TO app_rw;
