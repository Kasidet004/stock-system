import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { config as loadEnvironment } from 'dotenv';
import { Pool } from 'pg';

loadEnvironment({ path: resolve(dirname(fileURLToPath(import.meta.url)), '../../.env') });

const databaseUrl = process.env.SEED_DATABASE_URL || process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error('SEED_DATABASE_URL or DATABASE_URL must be set in .env');
}

interface MarineCategory {
  code: string;
  name: string;
}

interface MarineUnit {
  name: string;
  abbreviation: string;
}

interface MarineBrand {
  name: string;
  abbreviation: string;
}

interface MarineItemSeed {
  partName: string;
  partNo: string;
  barcode: string;
  categoryCode: string;
  brandName: string;
  unitAbbr: string;
  unitCost: number;
  unitSellPrice: number;
  reorderPoint: number;
  initialStock: number;
}

const CATEGORIES: MarineCategory[] = [
  { code: 'MAT-RAW', name: 'วัตถุดิบและโลหะ (Raw Materials)' },
  { code: 'CHM-COAT', name: 'สีและเคมีภัณฑ์ทางน้ำ (Marine Coatings)' },
  { code: 'MECH-PROP', name: 'อะไหล่ระบบขับเคลื่อน (Propulsion)' },
  { code: 'ELEC-PUMP', name: 'อุปกรณ์ไฟฟ้าและปั๊ม (Electrical & Pumps)' },
  { code: 'CAT-CORR', name: 'อุปกรณ์ป้องกันการกัดกร่อน (Cathodic Protection)' },
  { code: 'ENG-PART', name: 'อะไหล่เครื่องยนต์เรือ (Engine Parts)' },
  { code: 'DECK-MOOR', name: 'อุปกรณ์ผูกจอดและทุ่น (Deck & Mooring)' },
  { code: 'LUB-FLUID', name: 'น้ำมันหล่อลื่น (Lubricants)' },
  { code: 'FST-FIT', name: 'สลักภัณฑ์และฟิตติ้ง (Fasteners & Fittings)' },
  { code: 'NAV-COMM', name: 'อุปกรณ์สื่อสารและการนำทาง (Navigation & Comms)' },
];

const UNITS: MarineUnit[] = [
  { name: 'ชิ้น', abbreviation: 'pcs' },
  { name: 'แผ่น', abbreviation: 'sheet' },
  { name: 'ถัง', abbreviation: 'drum' },
  { name: 'ใบ', abbreviation: 'ea' },
  { name: 'ขด', abbreviation: 'coil' },
  { name: 'ตัว', abbreviation: 'unit' },
  { name: 'ชุด', abbreviation: 'set' },
  { name: 'แท่ง', abbreviation: 'bar' },
  { name: 'คู่', abbreviation: 'pair' },
  { name: 'เส้น', abbreviation: 'line' },
];

const BRANDS: MarineBrand[] = [
  { name: 'Siam Yamato Steel', abbreviation: 'SYS' },
  { name: 'Jotun', abbreviation: 'JOTUN' },
  { name: 'Michigan Wheel', abbreviation: 'MICH' },
  { name: 'Rule', abbreviation: 'RULE' },
  { name: 'Martyr Anodes', abbreviation: 'MRTR' },
  { name: 'Parker Racor', abbreviation: 'RACOR' },
  { name: 'Siam Rope', abbreviation: 'SROPE' },
  { name: 'Shell', abbreviation: 'SHELL' },
  { name: 'MarineFast', abbreviation: 'MFAST' },
  { name: 'ICOM', abbreviation: 'ICOM' },
  { name: 'Cummins Marine', abbreviation: 'CUMM' },
];

const ITEMS: MarineItemSeed[] = [
  {
    partName: 'เหล็กแผ่นต่อเรือ SS400 (6x1500x6000 mm)',
    partNo: 'STL-SS400-06',
    barcode: '8851234000018',
    categoryCode: 'MAT-RAW',
    brandName: 'Siam Yamato Steel',
    unitAbbr: 'sheet',
    unitCost: 4500.0,
    unitSellPrice: 5400.0,
    reorderPoint: 10,
    initialStock: 28, // Normal
  },
  {
    partName: 'สีกันเพรียงเรือเดินสมุทร Jotun SeaForce 90 (20L)',
    partNo: 'PNT-JOTUN-SF90',
    barcode: '8851234000025',
    categoryCode: 'CHM-COAT',
    brandName: 'Jotun',
    unitAbbr: 'drum',
    unitCost: 6800.0,
    unitSellPrice: 8160.0,
    reorderPoint: 8,
    initialStock: 3, // LOW STOCK (3 <= 8)
  },
  {
    partName: 'ใบพัดเรือบรอนซ์ 4 แฉก ขนาด 28 นิ้ว',
    partNo: 'PRP-BRZ-4B-28',
    barcode: '8851234000032',
    categoryCode: 'MECH-PROP',
    brandName: 'Michigan Wheel',
    unitAbbr: 'ea',
    unitCost: 48000.0,
    unitSellPrice: 57600.0,
    reorderPoint: 2,
    initialStock: 4, // Normal
  },
  {
    partName: 'ปั๊มสูบน้ำท้องเรือ Bilge Pump 24V 2000 GPH',
    partNo: 'PMP-RULE-2000',
    barcode: '8851234000049',
    categoryCode: 'ELEC-PUMP',
    brandName: 'Rule',
    unitAbbr: 'unit',
    unitCost: 3200.0,
    unitSellPrice: 3840.0,
    reorderPoint: 6,
    initialStock: 2, // LOW STOCK (2 <= 6)
  },
  {
    partName: 'แท่งสังกะสีกันกร่อนเรือ Zinc Anode 5 kg',
    partNo: 'AND-ZNC-05KG',
    barcode: '8851234000056',
    categoryCode: 'CAT-CORR',
    brandName: 'Martyr Anodes',
    unitAbbr: 'bar',
    unitCost: 850.0,
    unitSellPrice: 1020.0,
    reorderPoint: 15,
    initialStock: 35, // Normal
  },
  {
    partName: 'ไส้กรองน้ำมันดีเซล Racor 2010PM-OR (30 Micron)',
    partNo: 'FLT-RACOR-2010',
    barcode: '8851234000063',
    categoryCode: 'ENG-PART',
    brandName: 'Parker Racor',
    unitAbbr: 'pcs',
    unitCost: 420.0,
    unitSellPrice: 504.0,
    reorderPoint: 20,
    initialStock: 7, // LOW STOCK (7 <= 20)
  },
  {
    partName: 'เชือกมะนิลาทางเรือ 3 เกลียว ขนาด 24 มม. (200ม./ขด)',
    partNo: 'ROP-MNL-24MM',
    barcode: '8851234000070',
    categoryCode: 'DECK-MOOR',
    brandName: 'Siam Rope',
    unitAbbr: 'coil',
    unitCost: 12500.0,
    unitSellPrice: 15000.0,
    reorderPoint: 3,
    initialStock: 5, // Normal
  },
  {
    partName: 'น้ำมันหล่อลื่นเครื่องยนต์เรือ Shell Rimula R4 X 15W-40 (209L)',
    partNo: 'OIL-SHL-R4X-209L',
    barcode: '8851234000087',
    categoryCode: 'LUB-FLUID',
    brandName: 'Shell',
    unitAbbr: 'drum',
    unitCost: 28000.0,
    unitSellPrice: 33600.0,
    reorderPoint: 4,
    initialStock: 1, // LOW STOCK (1 <= 4)
  },
  {
    partName: 'น็อตสแตนเลส SUS316 M12x50 พร้อมแหวนและหัวน็อต',
    partNo: 'FST-SS316-M12X50',
    barcode: '8851234000094',
    categoryCode: 'FST-FIT',
    brandName: 'MarineFast',
    unitAbbr: 'set',
    unitCost: 35.0,
    unitSellPrice: 42.0,
    reorderPoint: 100,
    initialStock: 420, // Normal
  },
  {
    partName: 'วิทยุสื่อสารทางน้ำ VHF ICOM IC-M330 (Marine Band)',
    partNo: 'COM-ICOM-M330',
    barcode: '8851234000100',
    categoryCode: 'NAV-COMM',
    brandName: 'ICOM',
    unitAbbr: 'unit',
    unitCost: 9500.0,
    unitSellPrice: 11400.0,
    reorderPoint: 3,
    initialStock: 6, // Normal
  },
  {
    partName: 'ไฟสัญญาณเดินเรือ Navigation Light LED 24V สีแดง/เขียว',
    partNo: 'LGT-NAV-LED-24V',
    barcode: '8851234000117',
    categoryCode: 'ELEC-PUMP',
    brandName: 'Rule',
    unitAbbr: 'pair',
    unitCost: 1850.0,
    unitSellPrice: 2220.0,
    reorderPoint: 5,
    initialStock: 12, // Normal
  },
  {
    partName: 'สายพานเครื่องยนต์เรือ Cummins V-Belt (8PK1420)',
    partNo: 'BLT-CUMMINS-8PK1420',
    barcode: '8851234000124',
    categoryCode: 'ENG-PART',
    brandName: 'Cummins Marine',
    unitAbbr: 'line',
    unitCost: 890.0,
    unitSellPrice: 1068.0,
    reorderPoint: 8,
    initialStock: 3, // LOW STOCK (3 <= 8)
  },
];

async function seedMarineProducts(): Promise<void> {
  const pool = new Pool({ connectionString: databaseUrl });
  const client = await pool.connect();

  console.log('🚢 Connecting to database and beginning transaction...');

  try {
    await client.query('BEGIN');

    // 1. Get or create company
    let companyId: string;
    const existingCompany = await client.query<{ id: string }>(
      `SELECT id FROM inventory.companies LIMIT 1`
    );
    if (existingCompany.rows.length > 0) {
      companyId = existingCompany.rows[0].id;
    } else {
      companyId = randomUUID();
      await client.query(
        `INSERT INTO inventory.companies (id, name, code)
         VALUES ($1, 'Cirrus Marine Co., Ltd.', 'CR-MARINE')`,
        [companyId]
      );
    }

    // 2. Get active user for created_by / performed_by
    const userRes = await client.query<{ id: string }>(
      `SELECT id FROM core.users WHERE is_active = true ORDER BY created_at ASC LIMIT 1`
    );
    const userId = userRes.rows[0]?.id;
    if (!userId) {
      throw new Error('No active user found in core.users');
    }

    // 3. Get or create main shipyard warehouse
    let warehouseId: string;
    let locationId: string;
    const whRes = await client.query<{ id: string }>(
      `SELECT id FROM inventory.warehouses WHERE is_default = true OR code = 'MWH' LIMIT 1`
    );
    if (whRes.rows.length > 0) {
      warehouseId = whRes.rows[0].id;
    } else {
      // Check any warehouse
      const anyWh = await client.query<{ id: string }>(
        `SELECT id FROM inventory.warehouses LIMIT 1`
      );
      if (anyWh.rows.length > 0) {
        warehouseId = anyWh.rows[0].id;
      } else {
        warehouseId = randomUUID();
        await client.query(
          `INSERT INTO inventory.warehouses (id, name, code, manager_id, created_by, is_default)
           VALUES ($1, 'คลังพัสดุหลัก อู่ต่อเรือ (Main Shipyard)', 'MWH', $2, $2, true)`,
          [warehouseId, userId]
        );
      }
    }

    // Resolve location for warehouse
    const locRes = await client.query<{ id: string }>(
      `SELECT id FROM inventory.warehouse_locations WHERE warehouse_id = $1 AND is_default = true LIMIT 1`,
      [warehouseId]
    );
    if (!locRes.rows[0]?.id) {
      const anyLoc = await client.query<{ id: string }>(
        `SELECT id FROM inventory.warehouse_locations WHERE warehouse_id = $1 LIMIT 1`,
        [warehouseId]
      );
      if (!anyLoc.rows[0]?.id) {
        throw new Error(`Default location not found for warehouse ${warehouseId}`);
      }
      locationId = anyLoc.rows[0].id;
    } else {
      locationId = locRes.rows[0].id;
    }

    console.log(`📦 Using Warehouse: ${warehouseId}, Location: ${locationId}`);

    // 4. Seed Categories (Map by code)
    const categoryMap = new Map<string, string>();
    for (const cat of CATEGORIES) {
      const existing = await client.query<{ id: string }>(
        `SELECT id FROM inventory.item_categories WHERE code = $1`,
        [cat.code]
      );
      if (existing.rows.length > 0) {
        categoryMap.set(cat.code, existing.rows[0].id);
      } else {
        const id = randomUUID();
        await client.query(
          `INSERT INTO inventory.item_categories (id, name, code)
           VALUES ($1, $2, $3)`,
          [id, cat.name, cat.code]
        );
        categoryMap.set(cat.code, id);
      }
    }

    // 5. Seed Units (Map by abbreviation)
    const unitMap = new Map<string, string>();
    for (const unit of UNITS) {
      const existing = await client.query<{ id: string }>(
        `SELECT id FROM inventory.units WHERE abbreviation = $1`,
        [unit.abbreviation]
      );
      if (existing.rows.length > 0) {
        unitMap.set(unit.abbreviation, existing.rows[0].id);
      } else {
        const id = randomUUID();
        await client.query(
          `INSERT INTO inventory.units (id, name, abbreviation)
           VALUES ($1, $2, $3)`,
          [id, unit.name, unit.abbreviation]
        );
        unitMap.set(unit.abbreviation, id);
      }
    }

    // 6. Seed Brands (Map by name)
    const brandMap = new Map<string, string>();
    for (const brand of BRANDS) {
      const existing = await client.query<{ id: string }>(
        `SELECT id FROM inventory.brands WHERE name = $1`,
        [brand.name]
      );
      if (existing.rows.length > 0) {
        brandMap.set(brand.name, existing.rows[0].id);
      } else {
        const id = randomUUID();
        await client.query(
          `INSERT INTO inventory.brands (id, name, abbreviation, created_by)
           VALUES ($1, $2, $3, $4)`,
          [id, brand.name, brand.abbreviation, userId]
        );
        brandMap.set(brand.name, id);
      }
    }

    // 7. Seed Items & Stock Ledger
    let insertedCount = 0;
    for (const item of ITEMS) {
      const catId = categoryMap.get(item.categoryCode);
      const unitId = unitMap.get(item.unitAbbr);
      const brandId = brandMap.get(item.brandName);

      if (!catId || !unitId || !brandId) {
        console.warn(`Skipping ${item.partNo}: missing catId/unitId/brandId`);
        continue;
      }

      // Check if item already exists by part_no
      const existingItem = await client.query<{ id: string }>(
        `SELECT id FROM inventory.items WHERE part_no = $1`,
        [item.partNo]
      );

      let itemId: string;
      if (existingItem.rows.length > 0) {
        itemId = existingItem.rows[0].id;
        console.log(`ℹ️ Item ${item.partNo} already exists, skipping creation.`);
      } else {
        itemId = randomUUID();
        await client.query(
          `INSERT INTO inventory.items
             (id, part_name, part_no, barcode, item_type, unit_cost, unit_sell_price,
              reorder_point, company_id, unit_id, category_id, brand_id, created_by, is_active)
           VALUES ($1, $2, $3, $4, 'part', $5, $6, $7, $8, $9, $10, $11, $12, true)`,
          [
            itemId,
            item.partName,
            item.partNo,
            item.barcode,
            item.unitCost,
            item.unitSellPrice,
            item.reorderPoint,
            companyId,
            unitId,
            catId,
            brandId,
            userId,
          ]
        );

        // Add initial stock via stock_ledger (Trigger sync_stock_balance handles stock_balances!)
        if (item.initialStock > 0) {
          const movementId = randomUUID();
          await client.query(
            `INSERT INTO inventory.stock_ledger
               (id, item_id, warehouse_id, location_id, movement_type, quantity,
                unit_cost_at_movement, reference_type, performed_by, notes)
             VALUES ($1, $2, $3, $4, 'receipt', $5, $6, 'manual', $7, 'Initial Stock / ยอดยกมารับเข้าเริ่มต้น')`,
            [
              movementId,
              itemId,
              warehouseId,
              locationId,
              item.initialStock,
              item.unitCost,
              userId,
            ]
          );
        }

        insertedCount++;
        console.log(`✅ Seeded: [${item.partNo}] ${item.partName} (Qty: ${item.initialStock}, Reorder: ${item.reorderPoint})`);
      }
    }

    await client.query('COMMIT');
    console.log(`🎉 Success! Added ${insertedCount} marine products and initial stock ledger entries.`);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Seeding failed, rolled back:', err);
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

seedMarineProducts().catch((err) => {
  console.error(err);
  process.exit(1);
});
