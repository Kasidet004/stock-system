CREATE OR REPLACE VIEW stock_app.v_chat_stock WITH (security_barrier = true) AS
SELECT
  item.id AS item_id,
  item.part_name,
  item.part_no,
  item.barcode,
  item.item_type,
  category.name AS category_name,
  brand.name AS brand_name,
  COALESCE(SUM(balance.quantity_on_hand), 0)::numeric AS quantity_on_hand,
  item.reorder_point,
  item.equivalent_group_id
FROM inventory.items AS item
LEFT JOIN inventory.item_categories AS category ON category.id = item.category_id
LEFT JOIN inventory.brands AS brand ON brand.id = item.brand_id
LEFT JOIN inventory.stock_balances AS balance ON balance.item_id = item.id
WHERE item.is_active = true
GROUP BY item.id, category.name, brand.name;
