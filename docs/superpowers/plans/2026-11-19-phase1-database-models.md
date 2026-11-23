# Phase 1 Database & Models Implementation Plan

> **For agentic workers:** Use the native in-session implementation workflow. Keep each step within Phase 1 and stop for user confirmation before Phase 2.

**Goal:** Introspect the imported PostgreSQL baseline and add only the project-owned `stock_app` schema, safe local seed data, and least-privilege database roles.

**Architecture:** Use Drizzle Kit `pull` with `schemaFilter` limited to `core`, `inventory`, and `procurement` for read-only introspection of existing objects. Keep new project tables and migrations isolated in `stock_app`; rely on existing inventory triggers and lifecycle rules for all stock mutations.

**Tech Stack:** Node.js 22, TypeScript strict, Drizzle ORM/Kit, `pg`, PostgreSQL 18, npm, PowerShell.

**Spec:** `AGENTS.md` sections 3A, 6, and Phase 1; decisions supplied in conversation: new standalone application, one company, low-stock uses on-hand quantity summed across warehouses, alert recipients mapped by warehouse manager, adjustments use `inventory.stock_adjustments` lifecycle.

## Global Constraints

- Never edit existing tables or `public.schema_migrations`; never generate migrations against existing schemas.
- Keep Drizzle introspection to `core`, `inventory`, `procurement`; never grant app roles access to unrelated schemas, especially `hr` and `accounting`.
- Never update `inventory.stock_balances` or `inventory.stock_location_balances` directly; stock movements must use the database-defined workflow.
- Use only fake seed data; store credentials in `.env`, never source control.
- All commands must run in Windows PowerShell; no Docker, Dockerfile, docker-compose, or Makefile.

## File Map

- `backend/package.json`, `backend/tsconfig.json`: minimal toolchain and scripts.
- `backend/drizzle.config.ts`: PostgreSQL connection plus schema filter and introspection output.
- `backend/src/db/schema.ts`: pulled, read-only definitions for existing schemas.
- `backend/src/db/stock-app-schema.ts`: Drizzle definitions for new `stock_app` objects only.
- `backend/migrations/`: migration for new project-owned tables/views only.
- `backend/src/db/seed.ts`: fake fixture data using existing inventory lifecycle.
- `backend/src/db/roles.sql` or documented role provisioning script: least-privilege role grants.
- `.env.example`, `README.md`: correct `stockdb` settings and PowerShell commands.

## Tasks

1. **Create the minimal Drizzle toolchain.** Add backend package scripts for `db:pull`, `db:generate`, `db:migrate`, and `db:seed`; add strict TypeScript config and Drizzle config. Restrict `schemaFilter` to `core`, `inventory`, and `procurement`. Use `stockdb` in examples. Check scripts and config load without embedding credentials.
2. **Pull the imported baseline.** With a local `.env` connection that can read the imported schemas, run `drizzle-kit pull`; inspect output to confirm only allowed schemas appear and no unrelated modules are modeled. Preserve generated column/table names exactly.
3. **Add project-owned schema after confirming source columns.** Inspect the actual pulled warehouse, user, role, notification, and inventory definitions. Add only necessary `stock_app` tables, including alert delivery state and warehouse-manager recipient mapping, with FK/unique/check constraints and idempotency support. Generate and review a migration that touches only `stock_app`.
4. **Implement fake seed data.** Seed only deterministic fake users/items/warehouses and related rows. Set initial stock by following the existing document/ledger lifecycle; never write balance tables. Ensure reruns are safe or fail clearly without duplicates.
5. **Provision least-privilege roles.** Create/document `app_rw`, `app_ro`, and `migrator` with grants limited to required schemas, tables, sequences, and safe chatbot views. Confirm no privileges on unrelated schemas and no raw item cost fields exposed through read-only views.
6. **Verify Phase 1.** Run Drizzle pull, migration, seed, and focused checks against the local `stockdb`; verify balance totals match ledger and test role privileges. Record exact PowerShell commands and any unresolved assumptions. Stop for user review before Phase 2.

## Review Focus

- Pulling schema does not create or alter baseline tables or include forbidden schemas.
- Generated types preserve numeric quantities as strings/decimal-safe values.
- Role grants and chatbot views do not expose cost, personal data, or unrelated schemas.
- Seed movement triggers update balances correctly and do not duplicate on rerun.
- Warehouse-manager mapping references the actual manager column/relationship in the imported schema.

## Gaps to resolve during execution

- Local connection credentials must be supplied through `.env`; no password is requested in chat.
- Confirm the actual warehouse manager column and recipient email source from the imported schema before writing FK-bearing project tables.
- DB roles should be created only after their exact grant set is reviewed against generated schema and object ownership.
