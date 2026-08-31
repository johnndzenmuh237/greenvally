const { db, auth, FieldValue } = require('../config/firebase');
const { COLLECTIONS } = require('../config/environment');
const { AppError } = require('../middleware/error-handler');
const { nextId } = require('../utils/idGenerator');
const { writeAudit } = require('../utils/auditLogger');
const { notify } = require('./notificationService');

/** PUBLIC — teacher/employee online application (spec §17). */
async function submitApplication(body) {
  const required = ['firstName', 'lastName', 'phone', 'positionAppliedFor'];
  for (const f of required) if (!body[f]) throw new AppError(`Missing required field: ${f}`);

  const applicationNumber = await nextId('EAPP', 4);
  const ref = await db.collection(COLLECTIONS.EMPLOYEE_APPLICATIONS).add({
    applicationNumber,
    firstName: body.firstName,
    lastName: body.lastName,
    phone: body.phone,
    email: body.email || '',
    address: body.address || '',
    qualifications: body.qualifications || '',
    experience: body.experience || '',
    positionAppliedFor: body.positionAppliedFor,
    documents: body.documents || [], // [{name:'CV', url}, {name:'Certificate', url}, ...]
    photoUrl: body.photoUrl || null,
    status: 'RECEIVED', // RECEIVED -> SHORTLISTED -> INTERVIEW -> APPROVED/REJECTED -> HIRED
    createdAt: FieldValue.serverTimestamp(),
  });

  await notify({
    toRole: 'HR',
    title: 'New employee application',
    message: `${body.firstName} ${body.lastName} applied for ${body.positionAppliedFor} (${applicationNumber}).`,
    type: 'INFO',
  });

  return { id: ref.id, applicationNumber, status: 'RECEIVED' };
}

async function listApplications(status) {
  let query = db.collection(COLLECTIONS.EMPLOYEE_APPLICATIONS).orderBy('createdAt', 'desc');
  if (status) query = query.where('status', '==', status);
  const snap = await query.limit(500).get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

/** Moves an application through the pipeline without hiring (RECEIVED -> SHORTLISTED -> INTERVIEW -> REJECTED). */
async function updateApplicationStage(id, status, actor) {
  const allowed = ['RECEIVED', 'SHORTLISTED', 'INTERVIEW', 'REJECTED'];
  if (!allowed.includes(status)) throw new AppError('Invalid stage. Use hire() to move to HIRED.');
  await db.collection(COLLECTIONS.EMPLOYEE_APPLICATIONS).doc(id).update({ status, updatedBy: actor.uid, updatedAt: FieldValue.serverTimestamp() });
  await writeAudit({ user: actor, action: 'UPDATE_APPLICATION_STAGE', entity: COLLECTIONS.EMPLOYEE_APPLICATIONS, entityId: id, after: { status } });
}

/**
 * Converts an approved application directly into an employee profile
 * (spec §17/§26). The original application data populates the employee
 * profile automatically — no second manual entry, and applicationSource
 * is stamped 'ONLINE' so the directory can always tell hires apart from
 * manual entries while using the identical profile shape.
 */
async function hireFromApplication({ applicationId, positionId, departmentId, basicSalary, allowances = 0, classId = null }, actor) {
  const appRef = db.collection(COLLECTIONS.EMPLOYEE_APPLICATIONS).doc(applicationId);
  const appSnap = await appRef.get();
  if (!appSnap.exists) throw new AppError('Application not found.', 404);
  const application = appSnap.data();
  if (application.status === 'HIRED') throw new AppError('This applicant has already been hired.');
  if (!positionId) throw new AppError('positionId is required to hire.');

  const employeeId = await nextId('EMP', 4);
  const empRef = await db.collection(COLLECTIONS.EMPLOYEES).add({
    employeeId,
    applicationId,
    applicationSource: 'ONLINE',
    firstName: application.firstName,
    lastName: application.lastName,
    photoUrl: application.photoUrl,
    phone: application.phone,
    email: application.email,
    address: application.address,
    qualifications: application.qualifications,
    experience: application.experience,
    employmentDate: new Date().toISOString().slice(0, 10),
    employmentType: 'FULL_TIME',
    departmentId: departmentId || null,
    positionId,
    assignedClasses: classId ? [classId] : [],
    status: 'ACTIVE',
    createdAt: FieldValue.serverTimestamp(),
  });

  if (classId) {
    await db.collection(COLLECTIONS.CLASSES).doc(classId).update({ classTeacherId: empRef.id });
  }

  if (basicSalary) {
    await db.collection(COLLECTIONS.SALARY_HISTORY).add({
      employeeId: empRef.id, basicSalary, allowances, bonuses: 0, deductions: 0,
      effectiveDate: new Date().toISOString().slice(0, 10), createdAt: FieldValue.serverTimestamp(),
    });
  }

  // Create a portal login for the new teacher/employee if an email was supplied.
  let createdLogin = null;
  if (application.email) {
    try {
      const tempPassword = `Sch${employeeId.replace('-', '')}${Math.floor(Math.random() * 900 + 100)}`;
      const userRecord = await auth.createUser({ email: application.email, password: tempPassword, displayName: `${application.firstName} ${application.lastName}` });
      await db.collection(COLLECTIONS.USERS).doc(userRecord.uid).set({
        name: `${application.firstName} ${application.lastName}`, email: application.email, role: 'TEACHER',
        linkedEmployeeId: empRef.id, status: 'ACTIVE', mustChangePassword: true, createdAt: FieldValue.serverTimestamp(),
      });
      createdLogin = { email: application.email, tempPassword };
    } catch (e) {
      createdLogin = { error: 'Could not auto-create login (email may already be registered).' };
    }
  }

  await appRef.update({ status: 'HIRED', hiredEmployeeId: empRef.id, reviewedBy: actor.uid, reviewedAt: FieldValue.serverTimestamp() });
  await writeAudit({ user: actor, action: 'HIRE_FROM_APPLICATION', entity: COLLECTIONS.EMPLOYEE_APPLICATIONS, entityId: applicationId, after: { employeeId } });

  return { ok: true, employeeId, employeeDocId: empRef.id, login: createdLogin };
}

module.exports = { submitApplication, listApplications, updateApplicationStage, hireFromApplication };
