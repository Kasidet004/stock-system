# Requirements and confirmed decisions

## Confirmed
- The stock application is a new, standalone system; it will not share ERP logins.
- The organization uses one company.
- Low-stock evaluation uses on-hand quantity (not quantity available after reservations), summed across warehouses.
- Low-stock recipients are selected by warehouse manager (`inventory.warehouses.manager_id`).
- Stock corrections use `inventory.stock_adjustments` and its approval lifecycle; the database trigger writes to the append-only ledger and updates balances.
- Staff may create and edit adjustment drafts only for warehouses they manage; administrators may work across warehouses, and only administrators may approve drafts. Viewers are read-only.
- PostgreSQL baseline was imported by the user into local `stockdb`.
- Authentication uses `core.users` for profile/email/department and `core.user_accounts.password_hash` for the password hash. Do not use the duplicate `users.password_hash` field or `user_profiles.email` for login.
- Authentication is email/password, provisioned by an administrator; public signup is disabled. `ALLOWED_EMAIL_DOMAINS` must be configured before bootstrap/login; an empty value denies access. No SSO, email verification/reset flow, or SMTP delivery is configured yet.

- Low-stock check interval: Daily at 08:00 AM (configurable via CRON expression e.g. `0 8 * * *`).
- Low-stock repeat alert interval: 24 hours while stock remains below threshold.
- Development email delivery: File transport saving `.eml` files locally (e.g. `backend/tmp/emails/`), with optional switch to local SMTP (e.g. Mailpit) via environment variables.
- Low-stock recipients: Managers of warehouses holding that item (with fallback to default warehouse manager if no warehouse holds positive stock for that item).
- Consolidated email delivery: 1 email per recipient containing all low-stock items for their scope, with an attached `.xlsx` report generated via `exceljs` (with formula injection mitigation).
- Respect `core.notification_preferences` for email channel.

## Still open for later phases
- Email/IdP in production, estimated users and SKUs, departments and category ownership, deployment target, UI language.
