# User Manual

## Public Website
Anyone can browse `/index.html` and its pages without logging in. **Register
a Student** and **Careers / Employee Application** submit directly into the
admin/HR review queues — no account needed to apply.

## Student / Parent Portal (after a registration is approved)
- **Dashboard** — fee summary, quick actions, digital ID card.
- **Fees** — view your invoice and outstanding balance; **Pay Now** starts a
  Mobile Money prompt on your phone — approve it there, and the page
  updates automatically once confirmed (usually within seconds).
- **Payment History / Receipts** — every payment you've made, each with a
  downloadable/printable PDF receipt.
- **Attendance** — your attendance record and percentage.
- **Documents** — files submitted with your original registration.
- **Profile** — your details on file.

## Teacher Portal
- **Dashboard** — assigned classes, today's check-in status, attendance %.
- **My Classes / My Students** — everyone in a class you've been assigned to teach.
- **Attendance** — check yourself in/out for the day, and mark daily
  attendance for your assigned class(es).
- **Schedule** — your assigned classes and subjects.
- **Profile** — your employment details and current salary.

## Employee Portal (non-teaching staff)
Same shape as the Teacher portal minus class/student pages: **Dashboard**,
**Attendance** (check in/out), **Schedule**, **Salary**, **Profile**.

## Admin Portal
Sidebar sections map directly to the modules:

- **Students** → All Students (search/filter), Applications (approve → auto
  creates Student ID + login + invoice), Attendance (mark by class/date).
- **Academics** → Classes (create categories/classes, assign class teacher),
  Subjects, Academic Sessions, Terms.
- **Finance** → Fee Structures (build a fee from line items — nothing is
  hard-coded), Invoices, Payments (view + record manual cash/bank
  payments), Outstanding Fees, Installments, Financial Reports (CSV export).
- **Employees** → All Employees, Applications (Received → Shortlisted →
  Interview → **Hire**, which creates the employee record + login + salary
  in one step), Teachers, Positions, Departments, Attendance (today's
  summary + manual marking).
- **Payroll** → Salary Management (update = new history entry, old ones
  kept), Payroll (generate a run for a period, approve/pay each item),
  Salary History (per employee).
- **Reports** → Student/Financial/Employee/Attendance reports, each with
  CSV export.
- **Notifications** — in-app alerts (new applications, payments received, etc.).
- **Audit Logs** — read-only record of every state-changing action, by whom, when.
- **Settings** — school name, address, contact info, currency, registration toggle.

### Creating additional admin/staff logins
Only a `SUPER_ADMIN` can create `SCHOOL_ADMIN` / `ACCOUNTANT` / `HR` /
another `SUPER_ADMIN` login, via `POST /api/auth/staff` (wire a small
"Add Staff User" form to this endpoint from Settings, or call it directly
with a REST client during initial setup) — Teacher and Student logins are
never created this way; they're always generated automatically by the
application/hire workflows so there's exactly one record per person.

## Mobile use
Every page — public site and all four portals — has a working slide-in
drawer for navigation below ~992px width (tablet/phone). Tap the ☰ button
top-right to open it; tap outside, press Escape, or tap a link to close it.
