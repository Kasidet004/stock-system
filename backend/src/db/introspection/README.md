# Database introspection notes

- The SQL baseline is a schema-only PostgreSQL 18.6 dump. `drizzle-kit pull` read 59 tables, 33 enum types, 101 indexes, 183 foreign keys, 36 checks, and one view from only `core`, `inventory`, and `procurement`.
- `src/db/introspection/schema.ts` preserves the table and column names. Numeric stock quantities remain Drizzle `numeric` strings.
- Relations metadata was intentionally omitted. The generated schema refers to `projects.projects` and `operations.work_orders`, which are outside the approved introspection boundary. Four corresponding foreign-key metadata entries were omitted from the typed schema; the actual database constraints remain unchanged.
- Drizzle Kit emitted malformed TypeScript for three empty-string defaults in this dump; those were corrected to `default('')` without changing the SQL schema.
- Existing SQL snapshot output is not a migration and is not stored under `migrations`, preventing accidental replay of ERP tables.
- New app-owned objects live only in `stock_app`: `alert_log`, `v_chat_stock`, and `v_warehouse_managers`.
