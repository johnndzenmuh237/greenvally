# Security

A summary of what's enforced, where, and why — useful both for review and
for anyone extending the system later.

## Authentication & authorization
- **Firebase Auth** issues ID tokens; the server verifies every one with
  the Admin SDK (`server/middleware/auth.js`) — tokens can't be forged.
- **Role comes from the server**, read from `users/{uid}` in Firestore,
  never from anything the client sends. See `docs/authentication.md`.
- Every route explicitly lists which roles may call it
  (`server/middleware/roles.js` → `allowRoles(...)`), rather than defaulting
  open.
- `firestore.rules` denies all direct client writes and limits reads to a
  user's own data or staff — a second layer, independent of the API.

## Payment integrity
- Payments are only ever confirmed by a **server-to-server call to Campay's
  own status endpoint** — never by trusting the frontend or the raw webhook
  body. See `docs/payments.md`.
- Every payment write is **idempotent** (keyed on `transactionReference`)
  and wrapped in a Firestore **transaction**, so concurrent or duplicate
  webhook deliveries can't double-credit an account.

## Input validation & sanitization
- `server/middleware/validation.js` provides field-presence and format
  checks; every controller validates required fields before writing.
- `server/middleware/error-handler.js`'s `AppError` produces clean,
  user-safe messages — raw database errors and stack traces are **never**
  sent to the client (logged server-side only).

## Rate limiting
- `server/middleware/rate-limit.js`: a general API limiter, a stricter
  limiter on public write endpoints (registration, employee applications,
  login-adjacent actions), and a dedicated limiter on the payment webhook.

## Secrets
- All credentials (Firebase service account, Campay keys, JWT secret, SMTP)
  live in `.env`, which is git-ignored. `.env.example` documents every
  variable without real values.
- The only Firebase config shipped to the browser
  (`assets/js/config.js`) is the **public Web SDK config** — this is not a
  secret by Firebase's own design (it identifies the project, it doesn't
  authorize anything on its own); actual authorization happens via ID
  tokens verified server-side, and Firestore rules deny direct writes
  regardless.
- Never commit a filled-in `.env` or a service-account JSON file — both are
  git-ignored by default; double-check before your first push.

## Audit logging
- Every state-changing action (approvals, payments, salary changes,
  status changes, hires, etc.) writes an immutable entry via
  `server/utils/auditLogger.js`. No API endpoint exists to edit or delete
  an audit log entry, for any role — `server/routes/misc.routes.js` only
  exposes a `GET`.

## File uploads
- Registration/application document uploads are expected to go to Firebase
  Storage (bucket configured in `.env`); only a resulting URL is stored in
  Firestore. Validate file type/size at the point you wire up the upload
  UI (not included by default in this build) before accepting arbitrary
  files.

## Session handling
- The frontend never stores a password or long-lived credential — only the
  Firebase SDK's own session, plus a `sessionStorage` cache of the
  **already-authorized** profile response (role, name) purely for UI
  rendering. Logging out (`assets/js/auth.js#logout`) clears both.

## Things to harden further for a specific deployment
- Add HMAC/signature verification on the Campay webhook if/when Campay
  exposes one for your account tier (currently mitigated by re-verifying
  via their status API, which is the stronger of the two checks anyway).
- Add file-type/virus scanning for uploaded documents before general public
  use.
- Add 2FA for `SUPER_ADMIN` accounts if your risk profile calls for it —
  Firebase Auth supports this natively; it's not wired up in this build.
