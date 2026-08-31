const { db, auth, FieldValue } = require('../config/firebase');
const { COLLECTIONS } = require('../config/environment');
const { asyncHandler, AppError } = require('../middleware/error-handler');
const { writeAudit } = require('../utils/auditLogger');

const me = asyncHandler(async (req, res) => {
  const { uid, role, linkedStudentId, linkedEmployeeId } = req.user;
  const payload = { uid, role, email: req.user.email, name: req.user.name };

  if (role === 'STUDENT' && linkedStudentId) {
    const snap = await db.collection(COLLECTIONS.STUDENTS).doc(linkedStudentId).get();
    payload.student = snap.exists ? { id: snap.id, ...snap.data() } : null;
  }
  if (role === 'TEACHER' && linkedEmployeeId) {
    const snap = await db.collection(COLLECTIONS.EMPLOYEES).doc(linkedEmployeeId).get();
    payload.employee = snap.exists ? { id: snap.id, ...snap.data() } : null;
  }
  res.json(payload);
});

/** SUPER_ADMIN only — creates logins for internal staff (Teacher/Student logins are auto-created by their workflows). */
const createStaffUser = asyncHandler(async (req, res) => {
  const { name, email, role, tempPassword } = req.body;
  if (!name || !email || !role || !tempPassword) throw new AppError('name, email, role and tempPassword are required.');
  const allowed = ['SUPER_ADMIN', 'SCHOOL_ADMIN', 'ACCOUNTANT', 'HR'];
  if (!allowed.includes(role)) throw new AppError('Invalid role for a staff login.');

  const userRecord = await auth.createUser({ email, password: tempPassword, displayName: name });
  await db.collection(COLLECTIONS.USERS).doc(userRecord.uid).set({
    name, email, role, status: 'ACTIVE', mustChangePassword: true, createdAt: FieldValue.serverTimestamp(),
  });

  await writeAudit({ user: req.user, action: 'CREATE_STAFF_USER', entity: COLLECTIONS.USERS, entityId: userRecord.uid, after: { name, email, role }, req });
  res.status(201).json({ uid: userRecord.uid, name, email, role });
});

const setUserStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['ACTIVE', 'SUSPENDED'].includes(status)) throw new AppError('status must be ACTIVE or SUSPENDED.');
  await db.collection(COLLECTIONS.USERS).doc(req.params.uid).update({ status });
  await writeAudit({ user: req.user, action: 'SET_USER_STATUS', entity: COLLECTIONS.USERS, entityId: req.params.uid, after: { status }, req });
  res.json({ ok: true });
});

const listUsers = asyncHandler(async (req, res) => {
  const snap = await db.collection(COLLECTIONS.USERS)
    .where('role', 'in', ['SUPER_ADMIN', 'SCHOOL_ADMIN', 'ACCOUNTANT', 'HR', 'TEACHER']).get();
  res.json(snap.docs.map((d) => ({ uid: d.id, ...d.data() })));
});

module.exports = { me, createStaffUser, setUserStatus, listUsers };
