const { db, FieldValue } = require('../config/firebase');
const { COLLECTIONS } = require('../config/environment');
const { AppError } = require('../middleware/error-handler');
const { writeAudit } = require('../utils/auditLogger');
const { computeAttendancePercentage } = require('../utils/calculations');
const { nextId } = require('../utils/idGenerator');

async function listEmployees({ positionId, departmentId, status, applicationSource, q }) {
  let query = db.collection(COLLECTIONS.EMPLOYEES);
  if (positionId) query = query.where('positionId', '==', positionId);
  if (departmentId) query = query.where('departmentId', '==', departmentId);
  if (status) query = query.where('status', '==', status);
  if (applicationSource) query = query.where('applicationSource', '==', applicationSource);

  const snap = await query.get();
  let employees = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  if (q) {
    const needle = q.toLowerCase();
    employees = employees.filter((e) => `${e.firstName} ${e.lastName} ${e.employeeId}`.toLowerCase().includes(needle));
  }
  return employees;
}

async function getEmployeeProfile(id) {
  const snap = await db.collection(COLLECTIONS.EMPLOYEES).doc(id).get();
  if (!snap.exists) throw new AppError('Employee not found.', 404);
  const employee = { id: snap.id, ...snap.data() };

  const [attSnap, salarySnap] = await Promise.all([
    db.collection(COLLECTIONS.EMPLOYEE_ATTENDANCE).where('employeeId', '==', id).get(),
    db.collection(COLLECTIONS.SALARY_HISTORY).where('employeeId', '==', id).orderBy('effectiveDate', 'desc').get(),
  ]);
  const records = attSnap.docs.map((d) => d.data());
  const present = records.filter((r) => r.status === 'PRESENT').length;

  return {
    ...employee,
    attendance: { daysPresent: present, totalRecorded: records.length, attendancePercentage: computeAttendancePercentage(present, records.length) },
    salaryHistory: salarySnap.docs.map((d) => ({ id: d.id, ...d.data() })),
  };
}

/**
 * Manual employee creation by Admin/HR. Uses the SAME employee schema
 * as the online-application-to-hire path (registrationEmployeeService),
 * only the `applicationSource` field differs ('MANUAL' vs 'ONLINE') —
 * spec §18/§19: no duplicate profile structures.
 */
async function createEmployeeManually(body, actor) {
  const required = ['firstName', 'lastName', 'positionId', 'phone'];
  for (const f of required) if (!body[f]) throw new AppError(`Missing required field: ${f}`);

  const employeeId = await nextId('EMP', 4);
  const ref = await db.collection(COLLECTIONS.EMPLOYEES).add({
    employeeId,
    applicationId: null,
    applicationSource: 'MANUAL',
    firstName: body.firstName,
    lastName: body.lastName,
    photoUrl: body.photoUrl || null,
    dateOfBirth: body.dateOfBirth || null,
    gender: body.gender || null,
    phone: body.phone,
    email: body.email || null,
    address: body.address || null,
    emergencyContact: body.emergencyContact || null,
    employmentDate: body.employmentDate || new Date().toISOString().slice(0, 10),
    employmentType: body.employmentType || 'FULL_TIME',
    departmentId: body.departmentId || null,
    positionId: body.positionId,
    qualifications: body.qualifications || '',
    experience: body.experience || '',
    assignedClasses: [],
    status: 'ACTIVE',
    createdAt: FieldValue.serverTimestamp(),
  });

  if (body.basicSalary) {
    await db.collection(COLLECTIONS.SALARY_HISTORY).add({
      employeeId: ref.id, basicSalary: body.basicSalary, allowances: body.allowances || 0,
      bonuses: 0, deductions: body.deductions || 0, effectiveDate: new Date().toISOString().slice(0, 10),
      createdAt: FieldValue.serverTimestamp(),
    });
  }

  await writeAudit({ user: actor, action: 'CREATE_EMPLOYEE_MANUAL', entity: COLLECTIONS.EMPLOYEES, entityId: ref.id, after: { employeeId } });
  return { id: ref.id, employeeId };
}

async function updateEmployee(id, fields, actor) {
  const allowed = ['firstName', 'lastName', 'phone', 'email', 'address', 'emergencyContact', 'photoUrl', 'departmentId', 'positionId', 'qualifications', 'experience', 'status', 'employmentType'];
  const updates = {};
  for (const f of allowed) if (fields[f] !== undefined) updates[f] = fields[f];
  await db.collection(COLLECTIONS.EMPLOYEES).doc(id).update(updates);
  await writeAudit({ user: actor, action: 'UPDATE_EMPLOYEE', entity: COLLECTIONS.EMPLOYEES, entityId: id, after: updates });
}

module.exports = { listEmployees, getEmployeeProfile, createEmployeeManually, updateEmployee };
