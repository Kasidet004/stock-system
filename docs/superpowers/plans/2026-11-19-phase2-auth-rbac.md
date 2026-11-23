# Phase 2 Auth & RBAC Implementation Plan

> **For agentic workers:** Implement inline using the current Phase 2 authorization. Keep changes limited to authentication, existing RBAC, department scope, sessions, and audit logging.

**Goal:** Provide secure email/password login and backend authorization using existing `core` account, role, department, and audit tables.

**Architecture:** Use `core.users` as the profile/email/department source and `core.user_accounts.password_hash` as the sole password source; do not read or write `users.username/password_hash` or `user_profiles.email`. Authentication is invite/admin-provisioned only; public registration is disabled. Store opaque session and refresh token hashes in new `stock_app.auth_sessions`, deliver auth links only when configured, and fail closed when email-domain allowlist is empty. Enforce role/department checks in backend services and record login/role/department actions in `core.audit_logs`.

**Tech Stack:** TypeScript strict, Fastify, Zod, Drizzle, `pg`, Argon2id, Fastify cookie/rate-limit plugins, Node test runner.

**Spec:** `AGENTS.md` sections 5.1, 5.3, 6, Phase 2; identity/profile split and email/password were selected by the agent because the user delegated the choice and no IdP was provided.

## Global Constraints

- Existing table/column names and constraints are authoritative; never alter ERP tables.
- New auth state belongs in `stock_app`; all changes go through Drizzle migrations.
- Never store plaintext passwords or raw session/reset tokens; hash refresh tokens and one-time tokens.
- Cookies are `httpOnly`, `Secure` in production, and `SameSite=Strict`; short-lived session plus rotating refresh.
- Public signup remains disabled until domain allowlist and invite workflow are configured.
- Role checks happen in backend handlers; do not grant access based on frontend state.
- Do not expose password hashes, tokens, or raw DB errors in responses/logs.

## Tasks

1. Add focused tests for password hashing/verification, role/department authorization, and auth route response/cookie behavior; verify they fail before implementation.
2. Add `stock_app.auth_sessions` migration plus least-privilege grants needed for app_rw to read account/profile/role data and manage sessions. Keep raw credentials out of source and add auth environment placeholders.
3. Implement Argon2id password service and normalized email login against `core.users.email` + `core.user_accounts.password_hash`; reject inactive users, unset hashes, and unauthorized domains.
4. Implement opaque session/refresh issuance, hashed token persistence, cookie attributes, logout/revocation, and authentication middleware.
5. Implement reusable RBAC/department authorization and login/logout/role/department audit records using `core.audit_logs`.
6. Add Fastify login/me/logout endpoints with Zod validation, generic credential failures, and rate limits; run tests, typecheck, migration, and database permission checks.

## Review Focus

- Email case and whitespace normalization; duplicate/empty input handling.
- Inactive users and null password hashes never authenticate.
- Refresh token rotation/revocation and logout invalidate previous tokens.
- Viewer cannot invoke staff/admin permissions; staff cannot cross department scope.
- Empty domain allowlist and missing mail configuration fail closed without opening signup.

## Decisions and gaps

- Login identifier is normalized `core.users.email`; `core.user_accounts.username` is not used for login. Password hash lives only in `core.user_accounts.password_hash`.
- No SSO integration, public signup, or password-reset mail until IdP/domain/SMTP requirements are confirmed.
- The Phase 1 fake user has no password hash and cannot log in.
