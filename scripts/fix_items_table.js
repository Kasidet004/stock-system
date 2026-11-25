const path = require('path');
const { Client } = require(path.resolve('./backend/node_modules/pg'));

async function fixItemsTable() {
  const client = new Client({ connectionString: 'postgresql://postgres:1234@localhost:5432/stockdb' });
  await client.connect();
  console.log('Connected to stockdb.');

  await client.query('BEGIN');

  // 1. Drop generated expressions on compat columns
  console.log('Dropping generated expressions...');
  await client.query(`
    ALTER TABLE inventory.items
      ALTER COLUMN part_name DROP EXPRESSION IF EXISTS,
      ALTER COLUMN part_no DROP EXPRESSION IF EXISTS,
      ALTER COLUMN barcode DROP EXPRESSION IF EXISTS,
      ALTER COLUMN unit_sell_price DROP EXPRESSION IF EXISTS;
  `);

  // 2. Set default return_policy
  console.log('Setting return_policy default...');
  await client.query(`
    ALTER TABLE inventory.items 
      ALTER COLUMN return_policy SET DEFAULT 'none'::inventory.return_policy;
  `);

  // 3. Create or replace trigger to keep both Schema 38 (part_name, part_no, barcode, unit_sell_price)
  // and Schema 42 (description, part_code, stock_code, unit_price) perfectly in sync!
  console.log('Creating sync trigger...');
  await client.query(`
    CREATE OR REPLACE FUNCTION inventory.sync_items_compat_cols()
    RETURNS trigger AS $$
    DECLARE
      v_default_brand uuid;
      v_default_comp uuid;
    BEGIN
      -- 1. Sync description <-> part_name
      IF NEW.description IS NULL AND NEW.part_name IS NOT NULL THEN
        NEW.description := NEW.part_name;
      ELSIF NEW.part_name IS NULL AND NEW.description IS NOT NULL THEN
        NEW.part_name := NEW.description;
      ELSIF NEW.part_name IS NOT NULL AND NEW.description IS NOT NULL THEN
        IF NEW.description = '' THEN NEW.description := NEW.part_name; END IF;
      END IF;

      -- 2. Sync part_code <-> part_no (ensure matches regex ^[A-Z0-9\\-]+$)
      IF NEW.part_code IS NULL AND NEW.part_no IS NOT NULL THEN
        NEW.part_code := UPPER(REGEXP_REPLACE(NEW.part_no, '[^A-Za-z0-9\\-]', '-', 'g'));
      ELSIF NEW.part_no IS NULL AND NEW.part_code IS NOT NULL THEN
        NEW.part_no := NEW.part_code;
      END IF;

      -- 3. Sync stock_code <-> barcode
      IF NEW.stock_code IS NULL AND NEW.barcode IS NOT NULL THEN
        NEW.stock_code := NEW.barcode;
      ELSIF NEW.barcode IS NULL AND NEW.stock_code IS NOT NULL THEN
        NEW.barcode := NEW.stock_code;
      ELSIF NEW.stock_code IS NULL AND NEW.barcode IS NULL THEN
        NEW.stock_code := COALESCE(NEW.part_code, 'SKU-' || substr(md5(random()::text), 1, 8));
        NEW.barcode := NEW.stock_code;
      END IF;

      -- 4. Sync unit_price <-> unit_sell_price
      IF NEW.unit_price IS NULL AND NEW.unit_sell_price IS NOT NULL THEN
        NEW.unit_price := NEW.unit_sell_price;
      ELSIF NEW.unit_sell_price IS NULL AND NEW.unit_price IS NOT NULL THEN
        NEW.unit_sell_price := NEW.unit_price;
      ELSIF NEW.unit_price IS NULL AND NEW.unit_sell_price IS NULL THEN
        NEW.unit_price := 0;
        NEW.unit_sell_price := 0;
      END IF;

      -- 5. Fallback for brand_id if NULL
      IF NEW.brand_id IS NULL THEN
        SELECT id INTO v_default_brand FROM inventory.brands ORDER BY name ASC LIMIT 1;
        NEW.brand_id := v_default_brand;
      END IF;

      -- 6. Fallback for company_id if NULL
      IF NEW.company_id IS NULL THEN
        SELECT id INTO v_default_comp FROM inventory.companies LIMIT 1;
        NEW.company_id := v_default_comp;
      END IF;

      -- 7. Fallback for return_policy if NULL
      IF NEW.return_policy IS NULL THEN
        NEW.return_policy := 'none'::inventory.return_policy;
      END IF;

      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;

    DROP TRIGGER IF EXISTS trg_sync_items_compat ON inventory.items;
    CREATE TRIGGER trg_sync_items_compat
    BEFORE INSERT OR UPDATE ON inventory.items
    FOR EACH ROW
    EXECUTE FUNCTION inventory.sync_items_compat_cols();
  `);

  await client.query('COMMIT');
  console.log('Successfully fixed inventory.items table and installed compatibility trigger.');

  await client.end();
}

fixItemsTable().catch(async (err) => {
  console.error('Error fixing items table:', err);
  process.exit(1);
});
