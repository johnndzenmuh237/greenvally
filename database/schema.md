# Database Schema (Firestore)

Firestore is a NoSQL document database — collections of documents, not
tables. Relationships are modeled via ID references (e.g. `student.classId`
points to a `classes` document). All collection names are defined in
`server/config/environment.js` (`COLLECTIONS`).

## users
Login profile for every non-public-facing user (staff, teachers, students/guardians).
Firebase Auth holds the actual credentials; this doc holds the app-level profile.
```
uid (doc id) = Firebase Auth UID
name, email, role: SUPER_ADMIN|SCHOOL_ADMIN|ACCOUNTANT|HR|TEACHER|STUDENT
status: ACTIVE|SUSPENDED
linkedStudentId, linkedEmployeeId (nullable)
mustChangePassword, createdAt
```

## studentApplications
Public online registration submissions, reviewed by admin.
```
applicationNumber (APP-0001)
student { firstName, middleName, lastName, dateOfBirth, gender, nationality,
          birthplace, previousSchool, medicalInfo, photoUrl }
guardian { name, relationship, phone, email, address, emergencyContact }
academic { academicSessionId, termId, applyingClassId, previousClass, admissionType }
documents [{ name, url }]
status: PENDING|APPROVED|REJECTED
reviewedBy, reviewedAt, reviewNote, createdStudentId
createdAt
```

## students
The official, active student record. Created exactly once, when an
application is approved (or via manual admin creation).
```
studentId (STU-0001), applicationId
firstName, middleName, lastName, dateOfBirth, gender, nationality,
birthplace, previousSchool, medicalInfo, photoUrl
guardian { ...same shape as above }
classId, academicSessionId, termId
admissionDate
registrationStatus: PENDING|APPROVED|REJECTED|REGISTERED|ACTIVE|SUSPENDED|GRADUATED|WITHDRAWN
status: ACTIVE|INACTIVE
documents [{ name, url }]
createdAt, updatedAt
```

## classCategories
Admin-defined (e.g. Nursery, Primary, Secondary) — never hard-coded.
`{ name, order }`

## classes
`{ name, categoryId, capacity, classTeacherId, status: ACTIVE|ARCHIVED }`

## subjects
`{ name, classIds: [] }`

## academicSessions
`{ name, startDate, endDate, status }`

## terms
`{ sessionId, name, startDate, endDate, status }`

## feeStructures
Fully configurable per class/session/term — no hard-coded amounts.
```
classId, academicSessionId, termId
feeItems: [{ label: 'Tuition', amount: 250000 }, { label: 'Registration', amount: 10000 }, ...]
total  (sum of feeItems, computed server-side)
```

## invoices
One per student per fee structure applied.
```
invoiceNumber (INV-00001)
studentId, feeStructureId, academicSessionId, termId
feeItems (copied from the fee structure at creation time)
totalAmount, amountPaid, balance
status: NOT_PAID|PARTIALLY_PAID|FULLY_PAID|OVERPAID   (always server-computed)
createdAt, updatedAt
```

## payments
Immutable ledger entry per successful payment. Never edited after creation.
```
invoiceId, studentId, amount, paymentMethod (CAMPAY_MOBILE_MONEY|CASH|BANK_TRANSFER|...)
transactionReference (unique — enforces idempotency), receiptNumber
status: SUCCESSFUL
verifiedBy (uid or 'SYSTEM'), paidAt
```

## studentAttendance
Doc id = `{studentId}_{YYYY-MM-DD}` (prevents duplicate marks for the same day).
`{ studentId, classId, date, status: PRESENT|ABSENT|LATE|LEAVE, markedBy, updatedAt }`

## employeeApplications
Public online staff application submissions.
```
applicationNumber (EAPP-0001)
firstName, lastName, phone, email, address, qualifications, experience
positionAppliedFor, documents [{ name, url }], photoUrl
status: RECEIVED|SHORTLISTED|INTERVIEW|APPROVED|REJECTED|HIRED
hiredEmployeeId, reviewedBy, reviewedAt
createdAt
```

## employees
The one centralized employee record (spec §26) — created either from a
hired application (`applicationSource: 'ONLINE'`) or directly by
Admin/HR (`applicationSource: 'MANUAL'`). Same shape either way.
```
employeeId (EMP-0001), applicationId (nullable), applicationSource: ONLINE|MANUAL
firstName, lastName, photoUrl, dateOfBirth, gender, phone, email, address, emergencyContact
employmentDate, employmentType, departmentId, positionId
qualifications, experience, assignedClasses: [classId, ...]
status: ACTIVE|SUSPENDED|TERMINATED
createdAt
```

## positions
Admin-defined (Teacher, Principal, Accountant, Driver, ... — never hard-coded).
`{ name, departmentId, description, defaultSalary, status }`

## departments
`{ name }`

## employeeAttendance
Doc id = `{employeeId}_{YYYY-MM-DD}`.
`{ employeeId, date, checkIn, checkOut, status: PRESENT|ABSENT|LATE|LEAVE|HALF_DAY, markedBy }`

## salaryHistory
Append-only — a new document per change, never overwritten (spec §21).
`{ employeeId, basicSalary, allowances, bonuses, deductions, netSalary, effectiveDate, createdAt }`

## payrollRuns / payrollItems
One run per period (e.g. "2026-08"); one item per employee in that run.
```
payrollRuns:  { period, status: PENDING|APPROVED|PAID, totalNet, employeeCount, generatedBy, createdAt }
payrollItems: { payrollRunId, employeeId, positionId, basicSalary, allowances, deductions,
                 netSalary, status: PENDING|APPROVED|PAID, paidAt, receiptNumber }
```

## notifications
`{ toUid|null, toRole|null, title, message, type, link, read, createdAt }`

## auditLogs
Immutable, no update/delete endpoint exists anywhere in the API.
`{ userId, userName, userRole, action, entity, entityId, before, after, ip, userAgent, timestamp }`

## settings
Singleton doc `settings/school`: `{ name, logoUrl, address, phone, email, website, currency, registrationOpen, ... }`

## counters
Internal only — powers `idGenerator.js`'s atomic sequence numbers.
`counters/{prefix}` → `{ value: <int> }`
