const { db, auth, FieldValue } = require('../config/firebase');
const { COLLECTIONS } = require('../config/environment');
const { AppError } = require('../middleware/error-handler');
const { nextId } = require('../utils/idGenerator');
const { writeAudit } = require('../utils/auditLogger');
const { notify } = require('./notificationService');
const { createInvoiceForStudent } = require('./invoiceService');

/** Public submission — anyone can register a student online. */
async function submitApplication(body) {
  const required = ['firstName', 'lastName', 'dateOfBirth', 'gender', 'guardianName', 'guardianPhone', 'applyingClassId', 'academicSessionId'];
  for (const field of required) {
    if (!body[field]) throw new AppError(`Missing required field: ${field}`);
  }

  const applicationNumber = await nextId('APP', 4);
  const docRef = await db.collection(COLLECTIONS.STUDENT_APPLICATIONS).add({
    applicationNumber,
    student: {
      firstName: body.firstName,
      middleName: body.middleName || '',
      lastName: body.lastName,
      dateOfBirth: body.dateOfBirth,
      gender: body.gender,
      nationality: body.nationality || '',
      birthplace: body.birthplace || '',
      previousSchool: body.previousSchool || '',
      medicalInfo: body.medicalInfo || '',
      photoUrl: body.photoUrl || null,
    },
    guardian: {
      name: body.guardianName,
      relationship: body.guardianRelationship || '',
      phone: body.guardianPhone,
      email: body.guardianEmail || '',
      address: body.guardianAddress || '',
      emergencyContact: body.emergencyContact || '',
    },
    academic: {
      academicSessionId: body.academicSessionId,
      termId: body.termId || null,
      applyingClassId: body.applyingClassId,
      previousClass: body.previousClass || '',
      admissionType: body.admissionType || 'NEW',
    },
    documents: body.documents || [],
    status: 'PENDING',
    reviewedBy: null,
    reviewedAt: null,
    createdAt: FieldValue.serverTimestamp(),
  });

  await notify({
    toRole: 'SCHOOL_ADMIN',
    title: 'New student application',
    message: `${body.firstName} ${body.lastName} submitted application ${applicationNumber}.`,
    type: 'INFO',
    link: `/public/admin/student-applications.html?id=${docRef.id}`,
  });

  return { id: docRef.id, applicationNumber, status: 'PENDING' };
}

async function listApplications(status) {
  let query = db.collection(COLLECTIONS.STUDENT_APPLICATIONS).orderBy('createdAt', 'desc');
  if (status) query = query.where('status', '==', status);
  const snap = await query.limit(500).get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

async function getApplication(id) {
  const snap = await db.collection(COLLECTIONS.STUDENT_APPLICATIONS).doc(id).get();
  if (!snap.exists) throw new AppError('Application not found.', 404);
  return { id: snap.id, ...snap.data() };
}

/**
 * Approve or reject an application. On APPROVED:
 *   1. Generates a Student ID (STU-xxxx)
 *   2. Creates the official student profile (registrationStatus REGISTERED)
 *   3. Creates a Firebase Auth login for the guardian, linked to the student
 *   4. Generates the fee invoice from the class's active fee structure
 * This is the ONE place a student record is ever created — nothing is
 * re-entered anywhere else in the system (spec §5, §42).
 */
async function decideApplication({ applicationId, decision, note, reviewer }) {
  if (!['APPROVED', 'REJECTED'].includes(decision)) throw new AppError('decision must be APPROVED or REJECTED.');

  const appRef = db.collection(COLLECTIONS.STUDENT_APPLICATIONS).doc(applicationId);
  const appSnap = await appRef.get();
  if (!appSnap.exists) throw new AppError('Application not found.', 404);
  const application = appSnap.data();
  if (application.status !== 'PENDING') throw new AppError('This application has already been reviewed.');

  if (decision === 'REJECTED') {
    await appRef.update({ status: 'REJECTED', reviewedBy: reviewer.uid, reviewedAt: FieldValue.serverTimestamp(), reviewNote: note || '' });
    await writeAudit({ user: reviewer, action: 'REJECT_APPLICATION', entity: COLLECTIONS.STUDENT_APPLICATIONS, entityId: applicationId });
    return { ok: true, status: 'REJECTED' };
  }

  // ---- APPROVED path ----
  const classSnap = await db.collection(COLLECTIONS.CLASSES).doc(application.academic.applyingClassId).get();
  if (!classSnap.exists) throw new AppError('The applying class no longer exists.');

  const studentId = await nextId('STU', 4);
  const studentRef = await db.collection(COLLECTIONS.STUDENTS).add({
    studentId,
    applicationId,
    ...application.student,
    guardian: application.guardian,
    classId: application.academic.applyingClassId,
    academicSessionId: application.academic.academicSessionId,
    termId: application.academic.termId,
    admissionDate: FieldValue.serverTimestamp(),
    registrationStatus: 'REGISTERED',
    status: 'ACTIVE',
    documents: application.documents || [],
    createdAt: FieldValue.serverTimestamp(),
  });

  let createdLogin = null;
  if (application.guardian.email) {
    try {
      const tempPassword = `Sch${studentId.replace('-', '')}${Math.floor(Math.random() * 900 + 100)}`;
      const userRecord = await auth.createUser({
        email: application.guardian.email,
        password: tempPassword,
        displayName: `${application.student.firstName} ${application.student.lastName}`,
      });
      await db.collection(COLLECTIONS.USERS).doc(userRecord.uid).set({
        name: `${application.student.firstName} ${application.student.lastName}`,
        email: application.guardian.email,
        role: 'STUDENT',
        linkedStudentId: studentRef.id,
        status: 'ACTIVE',
        mustChangePassword: true,
        createdAt: FieldValue.serverTimestamp(),
      });
      createdLogin = { email: application.guardian.email, tempPassword };
    } catch (e) {
      createdLogin = { error: 'Could not auto-create login (email may already be registered). Create manually if needed.' };
    }
  }

  let invoiceInfo = null;
  const feeQuery = await db.collection(COLLECTIONS.FEE_STRUCTURES)
    .where('classId', '==', application.academic.applyingClassId)
    .where('academicSessionId', '==', application.academic.academicSessionId)
    .limit(1).get();

  if (!feeQuery.empty) {
    invoiceInfo = await createInvoiceForStudent({
      studentId: studentRef.id,
      feeStructureId: feeQuery.docs[0].id,
      academicSessionId: application.academic.academicSessionId,
      termId: application.academic.termId,
    });
  }

  await appRef.update({
    status: 'APPROVED',
    reviewedBy: reviewer.uid,
    reviewedAt: FieldValue.serverTimestamp(),
    reviewNote: note || '',
    createdStudentId: studentRef.id,
  });

  await writeAudit({ user: reviewer, action: 'APPROVE_APPLICATION', entity: COLLECTIONS.STUDENT_APPLICATIONS, entityId: applicationId, after: { studentId } });

  return { ok: true, status: 'APPROVED', studentId, studentDocId: studentRef.id, login: createdLogin, invoice: invoiceInfo };
}

module.exports = { submitApplication, listApplications, getApplication, decideApplication };
