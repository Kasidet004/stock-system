CREATE VIEW stock_app.v_warehouse_managers WITH (security_barrier = true) AS
SELECT warehouse.id AS warehouse_id, warehouse.manager_id, account.email, account.name
FROM inventory.warehouses AS warehouse
JOIN core.users AS account ON account.id = warehouse.manager_id
WHERE warehouse.status = 'active' AND account.is_active = true;