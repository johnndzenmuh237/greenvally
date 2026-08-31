# Payments (Campay Mobile Money)

## The rule this whole module is built around

**A payment is never marked successful because the frontend says so.** The
only two ways an invoice's `amountPaid` ever changes are:

1. `server/controllers/paymentController.js#webhook` — Campay calls our
   server directly after a transaction completes.
2. `server/controllers/paymentController.js#verify` — the frontend polls
   this while the user is approving the prompt on their phone, purely for
   a responsive UI; it re-checks Campay's real status before doing anything.

Both paths call `server/services/paymentService.js#checkTransactionStatus`,
which makes a fresh server-to-server call to Campay's own `/transaction/status`
endpoint — the webhook's POST body is **never trusted directly**, only the
`reference` field is read from it, then everything else is re-fetched from
Campay. This is what makes it impossible to fake a payment by POSTing a
forged webhook.

## Idempotency

`server/services/invoiceService.js#applyVerifiedPayment` runs inside a
Firestore transaction and checks whether a payment with the same
`transactionReference` already exists before writing anything. If Campay
redelivers the same webhook (which webhook providers do, by design, to
handle network failures), the second delivery is a no-op — the invoice is
never double-credited.

## The flow

```
Student taps "Pay Now"
  → POST /api/payments/create  (starts a Mobile Money prompt, does NOT touch the invoice)
  → Campay sends a USSD/app prompt to the phone
  → User approves it on their phone
  → Campay calls POST /api/payments/webhook  (server re-verifies via Campay's API)
  → applyVerifiedPayment() — transactional, idempotent
  → invoice.amountPaid / balance / status updated
  → payments/{id} ledger entry created with a receipt number
  → notification sent to Accountant role
  → (meanwhile, the frontend has been polling GET /api/payments/verify/:ref
     for a responsive "Payment confirmed!" message — but the database was
     already updated by the webhook, independent of whether the user closes the tab)
```

## Manual payments (cash / bank transfer)

`POST /api/payments/manual` (Accountant/Admin only) calls the exact same
`applyVerifiedPayment()` function — so a cash payment recorded at the front
desk updates the student's balance, status, and the financial dashboard
through the identical, transactional code path as an online Mobile Money
payment. There is only one way balances ever change in this system.

## Testing without a real phone

Campay's Sandbox environment (use your **Sandbox** username/password in
`.env`) lets you simulate collections without moving real money — see
Campay's own sandbox documentation for test MSISDNs that auto-approve or
auto-fail. Point `CAMPAY_BASE_URL` at their sandbox base URL if it differs
from production in your account.

## Swapping payment providers later

Everything outside `server/services/paymentService.js` talks to payments
using generic terms (`amount`, `phone`, `externalReference`,
`transactionReference`) — nothing else in the codebase references Campay by
name except that one file and the webhook route. Replacing Campay with
another gateway (Stripe, Flutterwave, etc.) means rewriting
`paymentService.js`'s two functions (`initiateCollection`,
`checkTransactionStatus`) to match the new provider's API — no changes
needed anywhere else, including the frontend.
