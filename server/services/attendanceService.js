const { db, FieldValue } = require('../config/firebase');
const { COLLECTIONS } = require('../config/environment');
const { AppError } = require('../middleware/error-handler');
const { writeAudit } = require('../utils/auditLogger');

function todayKey(d = new Date()) {
  return d.toISOString().slice(0, 10); // YYYY-MM-DD
}

// ---------------- Student attendance ----------------
async function markStudentAttendance({ studentId, classId, date, status }, actor) {
  const day = date || todayKey();
  const docId = `${studentId}_${day}`;
  await db.collection(COLLECTIONS.STUDENT_ATTENDANCE).doc(docId).set({
    studentId, classId, date: day, status, markedBy: actor.uid, updatedAt: FieldValue.serverTimestamp(),
  }, { merge: true });
  await writeAudit({ user: actor, action: 'MARK_STUDENT_ATTENDANCE', entity: COLLECTIONS.STUDENT_ATTENDANCE, entityId: docId, after: { status } });
}

async function listStudentAttendance({ classId, date, studentId }) {
  let query = db.collection(COLLECTIONS.STUDENT_ATTENDANCE);
  if (classId) query = query.where('classId', '==', classId);
  if (date) query = query.where('date', '==', date);
  if (studentId) query = query.where('studentId', '==', studentId);
  const snap = await query.get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// ---------------- Employee attendance ----------------
/** Employee self check-in via the portal. Prevents duplicate check-ins for the same day. */
async function checkIn(employeeId) {
  const day = todayKey();
  const docId = `${employeeId}_${day}`;
  const ref = db.collection(COLLECTIONS.EMPLOYEE_ATTENDANCE).doc(docId);
  const snap = await ref.get();
  if (snap.exists && snap.data().checkIn) throw new AppError('You have already checked in today.');

  const now = new Date();
  const isLate = now.getHours() > 8 || (now.getHours() === 8 && now.getMinutes() > 15); // configurable cutoff
  await ref.set({
    employeeId, date: day, checkIn: FieldValue.serverTimestamp(), status: isLate ? 'LATE' : 'PRESENT',
  }, { merge: true });
  return { status: isLate ? 'LATE' : 'PRESENT' };
}

async function checkOut(employeeId) {
  const day = todayKey();
  const docId = `${employeeId}_${day}`;
  const ref = db.collection(COLLECTIONS.EMPLOYEE_ATTENDANCE).doc(docId);
  const snap = await ref.get();
  if (!snap.exists || !snap.data().checkIn) throw new AppError('You must check in before checking out.');
  if (snap.data().checkOut) throw new AppError('You have already checked out today.');
  await ref.update({ checkOut: FieldValue.serverTimestamp() });
  return { ok: true };
}

/** Admin manual marking (Present/Absent/Late/Leave/Half Day) for any employee/day. */
async function markEmployeeAttendance({ employeeId, date, status }, actor) {
  const day = date || todayKey();
  const docId = `${employeeId}_${day}`;
  await db.collection(COLLECTIONS.EMPLOYEE_ATTENDANCE).doc(docId).set({
    employeeId, date: day, status, markedBy: actor.uid, updatedAt: FieldValue.serverTimestamp(),
  }, { merge: true });
  await writeAudit({ user: actor, action: 'MARK_EMPLOYEE_ATTENDANCE', entity: COLLECTIONS.EMPLOYEE_ATTENDANCE, entityId: docId, after: { status } });
}

async function listEmployeeAttendance({ date, employeeId }) {
  let query = db.collection(COLLECTIONS.EMPLOYEE_ATTENDANCE);
  if (date) query = query.where('date', '==', date);
  if (employeeId) query = query.where('employeeId', '==', employeeId);
  const snap = await query.get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

/** Today's summary for the admin dashboard cards (spec §24/§27). */
async function todaySummary() {
  const day = todayKey();
  const [attSnap, empSnap] = await Promise.all([
    db.collection(COLLECTIONS.EMPLOYEE_ATTENDANCE).where('date', '==', day).get(),
    db.collection(COLLECTIONS.EMPLOYEES).where('status', '==', 'ACTIVE').get(),
  ]);
  const records = attSnap.docs.map((d) => d.data());
  return {
    totalEmployees: empSnap.size,
    present: records.filter((r) => r.status === 'PRESENT').length,
    absent: records.filter((r) => r.status === 'ABSENT').length,
    late: records.filter((r) => r.status === 'LATE').length,
    onLeave: records.filter((r) => r.status === 'LEAVE').length,
  };
}

module.exports = {
  markStudentAttendance, listStudentAttendance,
  checkIn, checkOut, markEmployeeAttendance, listEmployeeAttendance, todaySummary,
};
