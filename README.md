# Green Valley School Management System

A production-grade School Management ERP: a public school website, and three
authenticated portals (Student/Parent, Teacher/Employee, Admin) backed by a
single Firebase Firestore database and a Node/Express API. Payments are
processed through Campay (Cameroon Mobile Money) with server-side
verification — nothing is ever marked "paid" on the strength of a frontend
message alone.

**Core principle:** enter data once, and the system connects and updates
everything else automatically — a registration becomes a student record
becomes an invoice; an application becomes an employee record becomes a
payroll entry; a payment becomes a receipt becomes an updated dashboard.

## Project layout

```
public/         Static frontend — public website + student/teacher/employee/admin portals
assets/         Shared CSS + JS (design system, API client, auth, layout/drawer, page scripts)
server/         Express API — config, middleware, controllers, services, routes, utils
api/index.js    Vercel serverless entry point (wraps server/app.js)
database/       Firestore security rules, indexes, schema docs, seed script
scripts/        CLI utilities (create-admin, page generators used during development)
docs/           Installation, deployment, security, payments, user manual
tests/          Unit tests for the calculation/ID-generation core
```

## Quick start (local development)

```bash
git clone <your-repo-url>
cd school-management-system
cp .env.example .env          # fill in Firebase + Campay credentials — see docs/installation.md
npm install                   # installs server dependencies at the root
npm run seed                  # loads 50 demo students, 14 classes, 25+ staff, sample payments
npm run create-admin -- "Admin Name" admin@school.com "TempPass123!"
npm run dev                   # starts the API on http://localhost:4000
```

Then open `public/index.html` with any static file server (e.g. `npx serve public`,
or the VS Code "Live Server" extension) and fill in `assets/js/config.js` with
your Firebase Web config and `http://localhost:4000/api` as the API base URL.

Full step-by-step instructions: **[docs/installation.md](docs/installation.md)**
Production deployment (Vercel + Firebase): **[docs/deployment.md](docs/deployment.md)**

## Key documents

- [docs/installation.md](docs/installation.md) — local setup, Firebase project creation, Campay account
- [docs/deployment.md](docs/deployment.md) — full production deployment, step by step
- [docs/database.md](docs/database.md) / [database/schema.md](database/schema.md) — data model
- [docs/authentication.md](docs/authentication.md) — roles, login flow, how portals are guarded
- [docs/payments.md](docs/payments.md) — Campay integration, webhook verification, idempotency
- [docs/security.md](docs/security.md) — what's enforced where, and why
- [docs/user-manual.md](docs/user-manual.md) — how to use each portal, day to day

## Demo / development login

After running `npm run seed` and `npm run create-admin`, log in at
`/login.html` with the admin email/password you created. Demo students and
staff created by the seed script don't have logins (no personal emails to
create real credentials from) — use the admin account to explore their
records, or approve/hire a fresh application through the flow to get a real,
working student or teacher login with a temp password.

**These are development/demo credentials only.** Change them immediately in
any real deployment, and never commit a filled-in `.env` file.
