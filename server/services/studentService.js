const { db, FieldValue } = require('../config/firebase');
const { COLLECTIONS } = require('../config/environment');
const { AppError } = require('../middleware/error-handler');
const { computeAttendancePercentage } = require('../utils/calculations');
const { writeAudit } = require('../utils/auditLogger');

async function listStudents({ classId, registrationStatus, academicSessionId, gender, q }) {
  let query = db.collection(COLLECTIONS.STUDENTS);
  if (classId) query = query.where('classId', '==', classId);
  if (registrationStatus) query = query.where('registrationStatus', '==', registrationStatus);
  if (academicSessionId) query = query.where('academicSessionId', '==', academicSessionId);
  if (gender) query = query.where('gender', '==', gender);

  const snap = await query.limit(1000).get();
  let students = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

  if (q) {
    const needle = q.toLowerCase();
    students = students.filter((s) =>
      `${s.firstName} ${s.lastName} ${s.studentId} ${s.guardian?.phone || ''}`.toLowerCase().includes(needle)
    );
  }
  return students;
}

/** Students -> Classes drilldown: category -> class -> student counts. */
async function studentsByClass() {
  const [classesSnap, studentsSnap] = await Promise.all([
    db.collection(COLLECTIONS.CLASSES).get(),
    db.collection(COLLECTIONS.STUDENTS).where('status', '==', 'ACTIVE').get(),
  ]);
  const counts = {};
  studentsSnap.docs.forEach((d) => {
    const cid = d.data().classId;
    counts[cid] = (counts[cid] || 0) + 1;
  });
  return classesSnap.docs.map((d) => ({ id: d.id, ...d.data(), studentCount: counts[d.id] || 0 }));
}

async function getStudentProfile(id) {
  const studentSnap = await db.collection(COLLECTIONS.STUDENTS).doc(id).get();
  if (!studentSnap.exists) throw new AppError('Student not found.', 404);
  const student = { id: studentSnap.id, ...studentSnap.data() };

  const [invoicesSnap, attendanceSnap] = await Promise.all([
    db.collection(COLLECTIONS.INVOICES).where('studentId', '==', student.id).get(),
    db.collection(COLLECTIONS.STUDENT_ATTENDANCE).where('studentId', '==', student.id).get(),
  ]);

  const invoices = invoicesSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  const totalFees = invoices.reduce((s, i) => s + (i.totalAmount || 0), 0);
  const totalPaid = invoices.reduce((s, i) => s + (i.amountPaid || 0), 0);

  const attendanceRecords = attendanceSnap.docs.map((d) => d.data());
  const present = attendanceRecords.filter((a) => a.status === 'PRESENT').length;
  const absent = attendanceRecords.filter((a) => a.status === 'ABSENT').length;

  return {
    ...student,
    financial: {
      totalFees,
      totalPaid,
      outstanding: Math.max(totalFees - totalPaid, 0),
      invoices,
    },
    attendance: {
      daysPresent: present,
      daysAbsent: absent,
      totalRecorded: attendanceRecords.length,
      attendancePercentage: computeAttendancePercentage(present, attendanceRecords.length),
    },
  };
}

async function updateStudent(id, fields, actor) {
  const allowed = ['firstName', 'middleName', 'lastName', 'dateOfBirth', 'gender', 'nationality', 'photoUrl', 'guardian', 'medicalInfo'];
  const updates = {};
  for (const f of allowed) if (fields[f] !== undefined) updates[f] = fields[f];
  updates.updatedAt = FieldValue.serverTimestamp();

  await db.collection(COLLECTIONS.STUDENTS).doc(id).update(updates);
  await writeAudit({ user: actor, action: 'UPDATE_STUDENT', entity: COLLECTIONS.STUDENTS, entityId: id, after: updates });
}

async function transferClass(id, classId, actor) {
  if (!classId) throw new AppError('classId is required.');
  const classSnap = await db.collection(COLLECTIONS.CLASSES).doc(classId).get();
  if (!classSnap.exists) throw new AppError('Target class not found.');

  const before = (await db.collection(COLLECTIONS.STUDENTS).doc(id).get()).data();
  await db.collection(COLLECTIONS.STUDENTS).doc(id).update({ classId, updatedAt: FieldValue.serverTimestamp() });
  await writeAudit({ user: actor, action: 'TRANSFER_CLASS', entity: COLLECTIONS.STUDENTS, entityId: id, before: { classId: before?.classId }, after: { classId } });
}

async function setRegistrationStatus(id, registrationStatus, actor) {
  const allowed = ['PENDING', 'APPROVED', 'REJECTED', 'REGISTERED', 'ACTIVE', 'SUSPENDED', 'GRADUATED', 'WITHDRAWN'];
  if (!allowed.includes(registrationStatus)) throw new AppError('Invalid registration status.');
  await db.collection(COLLECTIONS.STUDENTS).doc(id).update({ registrationStatus, updatedAt: FieldValue.serverTimestamp() });
  await writeAudit({ user: actor, action: 'SET_STUDENT_STATUS', entity: COLLECTIONS.STUDENTS, entityId: id, after: { registrationStatus } });
}

module.exports = { listStudents, studentsByClass, getStudentProfile, updateStudent, transferClass, setRegistrationStatus };
