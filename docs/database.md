# Database

The full collection-by-collection schema lives in
**[/database/schema.md](../database/schema.md)** — field names, types, and
which service writes each collection.

Quick pointers:
- Security rules: `/database/firestore.rules`
- Composite indexes required by the app's queries: `/database/firestore.indexes.json`
- Demo data generator: `/database/seed.js` (`npm run seed`)
- Collection name constants (single source of truth used across the whole
  backend): `/server/config/environment.js`

## Why Firestore (NoSQL) instead of a relational schema

Firestore was chosen per the project's requirements (Firebase Firestore or
PostgreSQL — Firestore selected). Relationships are modeled as ID
references between documents (e.g. `students.classId` → a `classes`
document) rather than SQL foreign keys/joins. Where atomicity matters
(applying a payment, generating a sequential ID, hiring an applicant into
an employee record), the code uses **Firestore transactions**
(`db.runTransaction`) or **batched writes** (`db.batch()`) so multiple
documents update together or not at all — see
`server/services/invoiceService.js#applyVerifiedPayment` and
`server/utils/idGenerator.js#nextId` for the two clearest examples.

## Data consistency in practice

- A payment updates the `payments` ledger and the `invoices` document's
  `amountPaid`/`balance`/`status` in **one transaction** — every reader
  (student portal, admin dashboard, financial reports) sees a consistent
  state, never a payment recorded without the balance changing or vice versa.
- Hiring an applicant creates the `employees` document, updates the
  `classes` document (if assigned), and creates a `salaryHistory` entry —
  each in the same request, so an employee is never "half-created."
- `idGenerator.js`'s `nextId()` uses a transaction on a `counters/{prefix}`
  document, so two simultaneous approvals can never generate the same
  Student ID or Invoice number.
