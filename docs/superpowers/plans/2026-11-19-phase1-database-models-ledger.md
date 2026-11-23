# Phase 1 execution ledger

- Ruling: Separate pull and migration configs. Pull filters to core/inventory/procurement and writes introspection output separately; migrations filter to stock_app, so existing ERP tables cannot become generated migrations.
- Ruling: No warehouse-to-department mapping table is needed. Existing `inventory.warehouses.manager_id` is the approved recipient relationship.
- Ruling: Low-stock alert delivery records are per item/warehouse-manager and retain quantity/threshold snapshots, so grouped emails can be tracked without storing message PII.
- Ruling: Omit only four typed FK references to excluded `projects`/`operations` schemas. The database's original constraints are untouched; including those modules would violate the user-approved schema boundary.
- Root cause: Drizzle Kit failed under the local runtime because Node's `os.userInfo()` throws `uv_os_get_passwd ENOMEM`; a temporary process-only preload supplied the local username. It is in `%TEMP%`, not committed.
- Root cause: `dotenv/config` looked in backend cwd; configs now load the root `.env` explicitly.
- Verification: Pull read 59 tables only from approved schemas. TypeScript typecheck passed after patching Drizzle-generated empty-string defaults and excluded-schema FK metadata.
- Verification: Migration `0000` creates only `stock_app.alert_log`; `0001` and `0002` create only safe views. All three applied with Drizzle Kit.
- Verification: Role script created three login roles and grants; checked they have no USAGE on hr/accounting.
- Seed: First attempt exposed missing required `inventory.brands.abbreviation`; fixed from schema and seed then succeeded.
- Final verification: TypeScript typecheck passed; 2 schema/security tests passed; seed ran twice and kept exactly one fake ledger row; stock ledger sum equals stock balance (12.000).
- Final database verification: 3 Drizzle migrations recorded; alert_log and both safe views exist. app_ro can SELECT the chat view but not inventory.items; app_rw has no HR/accounting schema access and cannot insert stock_ledger.
- Roles app_rw/app_ro/migrator were deliberately set to NOLOGIN until passwords are configured. `.env` now has role URL placeholders; postgres admin URL is retained only for schema pull and fake seed. User must set role passwords and enable LOGIN before using the app/migrator connections.
- Environment limitation: this workspace is not a git repository, so git status/check-ignore are unavailable. `.gitignore` includes `.env` and `backend/node_modules/`.
