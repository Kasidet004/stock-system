# Phase 3 Stock API Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Provide authenticated product/stock read and search APIs plus draft stock adjustments that only affect the ledger after approval.

**Architecture:** Fastify routes validate requests with Zod, authenticate opaque session cookies through the Phase 2 repository, and enforce existing `inventory.*` permissions. A stock service/repository uses parameterized PostgreSQL queries; approval runs in one transaction and lets the existing `stock_adjustments` triggers write to `stock_ledger` and update balances.

**Tech Stack:** TypeScript strict, Fastify, Zod, PostgreSQL 18, `pg`, node:test.

**Spec:** `AGENTS.md` sections 3A, 5.1, 5.2, 6 and Phase 3; `docs/requirements.md` confirmed stock adjustment lifecycle and one-company system.

## Global Constraints

- Do not change existing `inventory` table or column names and do not add migrations for existing schema.
- Never update `stock_balances` or `stock_location_balances` directly; stock changes go through the existing adjustment lifecycle and append-only ledger.
- Keep numeric(12,3) values as decimal strings; do not calculate stock in JavaScript floating point.
- Exclude cost, selling price, user data, and raw DB errors from product API responses.
- Require backend authentication and `inventory.read/create/update/approve` permissions; staff may create/edit only drafts for warehouses they manage, admin may access any warehouse.
- Viewer reads product and aggregate on-hand stock; aggregate on-hand across warehouses and lots. Show reserved/available separately if present.
- Stock correction uses quantity-after counts in a draft `stock_adjustments` document; DB trigger recomputes quantity-before at approval and writes movement rows.
- Use PowerShell-compatible npm commands; no Docker, Python, or new dependencies.

## Review Focus

- Missing/expired/revoked cookies and missing permissions return unauthorized/forbidden without calling stock writes.
- Search wildcard input is treated as data; filters and pagination remain parameterized and bounded.
- Inactive products are excluded; costs and prices never appear.
- Staff cannot create/read/edit adjustments outside manager-owned warehouses or another user's draft.
- Negative, excessive precision, invalid lot/location, empty lines, and stale/non-draft approvals fail without ledger changes.
- Concurrent approvals for the same item serialize; DB constraints remain the final guard against negative stock.

## Plan

### Task 1: Authenticated permission guard

**Files:** Create `backend/src/auth/guard.ts`; modify `backend/src/server.ts`; test `backend/tests/auth-guard.test.ts`.

**Interfaces:** `createPermissionGuard(repository, permission): (request, reply) => Promise<void>` authenticates `stock_access`, attaches the resolved `SessionPrincipal` to the Fastify request, and rejects absent/expired sessions with 401 or missing permission with 403.

- [x] Test a missing, invalid, and valid session; test missing permission returns 403.
- [x] Run the focused test before implementation; it failed because `auth/guard.js` did not exist.
- [x] Implement the guard and Fastify request typing; `auth-guard.test.ts` passes (4/4).

### Task 2: Product and stock read/search

**Files:** Create `backend/src/api/stock.ts`, `backend/src/services/stock-service.ts`, `backend/src/repositories/stock-repository.ts`; test `backend/tests/stock-read.test.ts` and `backend/tests/stock-routes.test.ts`.

**Interfaces:** `StockRepository.searchProducts(filters)` returns safe product fields with decimal-string totals; `getProductStock(itemId)` returns per-warehouse totals. `StockService` validates domain filters and delegates. `GET /api/products` accepts `q`, `categoryId`, `brandId`, `equivalentGroupId`, `itemType`, `limit`, `offset`; `GET /api/products/:id/stock` returns aggregate and warehouse breakdown. Both require `inventory.read`.

- [x] Test seeded part-number search, literal wildcard handling, aggregate totals, no price/cost fields, query validation, pagination, and route authorization/404 behavior.
- [x] Run focused tests before implementation; they failed because repository, service, and route modules did not exist.
- [x] Implement parameterized SQL, literal substring search, exact numeric strings, safe fields, and authenticated read routes; focused tests pass (8/8).

### Task 3: Draft adjustment lifecycle and concurrency

**Files:** Create `backend/src/repositories/stock-adjustment-repository.ts`; modify stock service/routes and `scripts/db-roles.sql`; create Drizzle migrations `backend/migrations/0006_secure-stock-adjustment-approval.sql` and `0007_fix-stock-balance-sync.sql`; test adjustment, route, repository, and concurrency behavior.

**Interfaces:** `createAdjustment(actor, input)` creates a draft header and lines atomically; `updateDraftLine(actor, adjustmentId, lineId, quantityAfter)` updates only a draft owned by the actor or an admin; `approveAdjustment(actor, adjustmentId)` invokes a new `stock_app` SECURITY DEFINER function in one transaction. A dedicated NOLOGIN role owns that function and has only the rights required by the existing adjustment/ledger/balance triggers. The function serializes by item, then the existing DB triggers calculate actual differences, insert append-only ledger movements, and update balances.

- [x] Test decimal-string validation, empty line rejection, negative target rejection, staff warehouse ownership, own-draft checks, and admin scope.
- [x] Test two concurrent approvals for the same item serialize and cannot make balance negative; test a failed approval rolls back its status and ledger side effects.
- [x] Run focused tests and observe failure before implementation.
- [x] Implement draft create/edit/read and admin approval using parameterized SQL, a transaction-scoped database wrapper with advisory locks, and existing lifecycle triggers. Translate known `IV00x`/constraint failures to Thai messages without raw SQL text.
- [x] Run focused tests, including PostgreSQL integration checks using existing fake seed data with rollback-only operations where possible.

### Task 4: Register routes, permission seed mapping, and full verification

**Files:** Modify `backend/src/server.ts`, `backend/src/auth/bootstrap-admin.ts`, `backend/tests/auth-policy.test.ts`, `README.md`, `docs/requirements.md`.

- [x] Ensure bootstrap assigns viewer only `inventory.read`, staff `read/create/update`, and admin all five approved permissions; add tests for this mapping.
- [x] Register routes and verify endpoint permissions, current manager scoping, no cost/price leakage, and error mapping.
- [ ] Run `npm.cmd run typecheck --prefix backend`, `npm.cmd test --prefix backend`, and `npm.cmd run build --prefix backend`.
- [x] Start the API and verify `/api/products` is 401 without an authenticated cookie; verify `app_rw` cannot mutate balances directly.

## Review Focus

Final review must verify no product cost/price fields leak, stock changes happen only through trigger-driven ledger inserts, and admin approvals cannot race into a negative balance.
