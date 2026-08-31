# Tests

These are **unit tests for the pure calculation logic** that every
financial/attendance/payroll guarantee in the spec depends on
(`server/utils/calculations.js`). They run without any Firebase project,
credentials, or network access, so they're safe to run anywhere, including
in CI, as a fast first line of defense against regressions in the numbers
that matter most (payment status, balances, net salary, attendance %).

Run with:
```bash
npm test
```

Each `*.test.js` file corresponds to the domain in its filename, per the
project's file structure — `fees.test.js` and `payments.test.js` both
exercise `computeInvoiceStatus`/`computeBalance` (the same function backs
both, by design — see `docs/database.md` on data consistency), `payroll.test.js`
exercises `computeNetSalary`, and `attendance.test.js` exercises
`computeAttendancePercentage`.

**What's intentionally not here:** end-to-end integration tests against a
live Firestore instance (registration → approval → payment → dashboard,
webhook idempotency under concurrent delivery, RBAC route-by-route). Those
are documented as manual checklists in `docs/installation.md` §8 and
`docs/deployment.md` §8 instead, since they require a real Firebase project
and Campay sandbox credentials to run meaningfully — wiring them up as
automated tests (e.g. with the Firebase Emulator Suite) is a natural next
step once you have a CI environment to run them in.
