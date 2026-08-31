# Authentication & Roles

## How login works

1. The frontend uses the **Firebase Auth client SDK** (`assets/js/firebase.js`)
   to sign the user in with email/password. Firebase issues an **ID token**.
2. Every API request attaches that token as `Authorization: Bearer <token>`
   (`assets/js/api.js` does this automatically).
3. The server (`server/middleware/auth.js`) verifies the token with the
   **Firebase Admin SDK**, then looks up the caller's `role` from their own
   `users/{uid}` Firestore document — **never** from anything the client sent.
4. `server/middleware/roles.js` (`allowRoles(...)`) gates each route to the
   roles that should be able to call it.

This means a user cannot grant themselves admin access by editing frontend
code or forging a request — the role is only ever read server-side from a
document the client can't write to (see `firestore.rules`).

## Roles

| Role | Created by | Portal |
|---|---|---|
| `SUPER_ADMIN` | `scripts/create-admin.js`, or another Super Admin via **Settings → Users** | Admin |
| `SCHOOL_ADMIN` | A Super Admin | Admin |
| `ACCOUNTANT` | A Super Admin | Admin |
| `HR` | A Super Admin | Admin |
| `TEACHER` | Automatically, when an employee application is hired or an employee is created with an email | Teacher / Employee |
| `STUDENT` | Automatically, when a student application is approved (login created for the guardian's email) | Student |

## Why logins are auto-created, not manually re-entered

- Approving a **student application** creates the student record **and** a
  Firebase Auth login for the guardian's email in the same operation
  (`server/services/registrationService.js`). A temporary password is
  generated and returned to the admin (and would be emailed, once SMTP is
  configured) — never stored in plain text anywhere.
- Hiring an **employee application** does the same for the employee's email
  (`server/services/employeeApplicationService.js`).
- This is what satisfies "enter data once" for accounts — nobody re-types a
  student or teacher's details into a separate user-creation form.

## Guarding portal pages

Every dashboard page's script calls:
```js
const profile = await initPortalLayout({ portal: 'ADMIN', activeKey: 'dashboard' });
```
which internally calls `requireRole([...])` (`assets/js/auth.js`). If the
signed-in user's role isn't allowed, they're redirected to their own
portal's dashboard (or to `/login.html` if not signed in at all) — so a
student can never even load an admin page's JavaScript, let alone its data.

## Defense in depth

`database/firestore.rules` denies **all direct client writes** to every
collection, and limits reads to: a user's own profile, staff reading
anything, and a student/teacher reading only their own linked record. This
means even if someone extracted the public Firebase Web config and tried to
talk to Firestore directly (bypassing the API entirely), they still
couldn't read or write data they shouldn't — the API (using the Admin SDK,
which bypasses these rules) remains the only real write path.
