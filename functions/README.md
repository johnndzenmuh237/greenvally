# functions/ — Firebase Cloud Functions (not used in this build)

The original architecture sketch included a `functions/` folder for
Firebase Cloud Functions (payment webhook, registration/employee
automation, attendance/payroll automation). This build implements that
same logic directly in the Express API instead
(`server/controllers/paymentController.js#webhook`,
`server/services/registrationService.js`,
`server/services/employeeApplicationService.js`, etc.), deployed as a
single Vercel serverless function (`api/index.js`) or a normal Node server
(`server/server.js`) — see `docs/deployment.md`.

**Why:** one Express app means one consistent auth/RBAC/error-handling
middleware chain and one place to reason about the request lifecycle,
instead of duplicating that plumbing across many small, independently
deployed functions. The webhook and automation behavior described in the
original spec (§26, §36, §43) is fully implemented — just inside the
Express services layer rather than as separate Cloud Functions.

**If you'd prefer genuine Firebase Cloud Functions** (e.g. to run
Firestore-triggered automation independent of the API, such as a function
that fires whenever a `students/{id}` document is written), you can add
them here following the [Cloud Functions for Firebase
docs](https://firebase.google.com/docs/functions) — they'd sit alongside
this API, both reading/writing the same Firestore database, without
conflicting with anything in `server/`.
