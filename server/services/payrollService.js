const { db, FieldValue } = require('../config/firebase');
const { COLLECTIONS } = require('../config/environment');
const { AppError } = require('../middleware/error-handler');
const { writeAudit } = require('../utils/auditLogger');
const { computeNetSalary } = require('../utils/calculations');
const { nextId } = require('../utils/idGenerator');

/** Adds a NEW salary history record — historical records are never overwritten (spec §21). */
async function updateSalary({ employeeId, basicSalary, allowances = 0, bonuses = 0, deductions = 0, effectiveDate }, actor) {
  if (!employeeId || basicSalary === undefined) throw new AppError('employeeId and basicSalary are required.');
  const ref = await db.collection(COLLECTIONS.SALARY_HISTORY).add({
    employeeId, basicSalary, allowances, bonuses, deductions,
    netSalary: computeNetSalary({ basicSalary, allowances, bonuses, deductions }),
    effectiveDate: effectiveDate || new Date().toISOString().slice(0, 10),
    createdAt: FieldValue.serverTimestamp(),
  });
  await writeAudit({ user: actor, action: 'UPDATE_SALARY', entity: COLLECTIONS.SALARY_HISTORY, entityId: ref.id, after: { employeeId, basicSalary } });
  return { id: ref.id };
}

async function getSalaryHistory(employeeId) {
  const snap = await db.collection(COLLECTIONS.SALARY_HISTORY).where('employeeId', '==', employeeId).orderBy('effectiveDate', 'desc').get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

async function currentSalary(employeeId) {
  const snap = await db.collection(COLLECTIONS.SALARY_HISTORY).where('employeeId', '==', employeeId).orderBy('effectiveDate', 'desc').limit(1).get();
  return snap.empty ? null : { id: snap.docs[0].id, ...snap.docs[0].data() };
}

/**
 * Generates a payroll run for a period (e.g. "2026-08") across all active
 * employees, using each employee's latest salary record. Creates one
 * payrollRuns doc + one payrollItems doc per employee, status PENDING.
 */
async function generatePayroll({ period }, actor) {
  if (!period) throw new AppError('period is required, e.g. "2026-08".');
  const existing = await db.collection(COLLECTIONS.PAYROLL_RUNS).where('period', '==', period).limit(1).get();
  if (!existing.empty) throw new AppError(`Payroll for ${period} has already been generated.`);

  const empSnap = await db.collection(COLLECTIONS.EMPLOYEES).where('status', '==', 'ACTIVE').get();
  const runRef = await db.collection(COLLECTIONS.PAYROLL_RUNS).add({
    period, status: 'PENDING', generatedBy: actor.uid, createdAt: FieldValue.serverTimestamp(), totalNet: 0, employeeCount: 0,
  });

  let totalNet = 0;
  let count = 0;
  const batch = db.batch();
  for (const empDoc of empSnap.docs) {
    const salary = await currentSalary(empDoc.id);
    if (!salary) continue; // skip employees with no salary set yet
    const itemRef = db.collection(COLLECTIONS.PAYROLL_ITEMS).doc();
    batch.set(itemRef, {
      payrollRunId: runRef.id,
      employeeId: empDoc.id,
      positionId: empDoc.data().positionId,
      basicSalary: salary.basicSalary,
      allowances: salary.allowances,
      deductions: salary.deductions,
      netSalary: salary.netSalary,
      status: 'PENDING',
      createdAt: FieldValue.serverTimestamp(),
    });
    totalNet += salary.netSalary;
    count += 1;
  }
  batch.update(runRef, { totalNet, employeeCount: count });
  await batch.commit();

  await writeAudit({ user: actor, action: 'GENERATE_PAYROLL', entity: COLLECTIONS.PAYROLL_RUNS, entityId: runRef.id, after: { period, totalNet, count } });
  return { id: runRef.id, period, totalNet, employeeCount: count };
}

async function approvePayrollItem(itemId, actor) {
  await db.collection(COLLECTIONS.PAYROLL_ITEMS).doc(itemId).update({ status: 'APPROVED' });
  await writeAudit({ user: actor, action: 'APPROVE_PAYROLL_ITEM', entity: COLLECTIONS.PAYROLL_ITEMS, entityId: itemId });
}

async function markPayrollItemPaid(itemId, actor) {
  await db.collection(COLLECTIONS.PAYROLL_ITEMS).doc(itemId).update({ status: 'PAID', paidAt: FieldValue.serverTimestamp(), receiptNumber: await nextId('PAYSLIP', 5) });
  await writeAudit({ user: actor, action: 'PAY_PAYROLL_ITEM', entity: COLLECTIONS.PAYROLL_ITEMS, entityId: itemId });
}

async function listPayrollRuns() {
  const snap = await db.collection(COLLECTIONS.PAYROLL_RUNS).orderBy('createdAt', 'desc').get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

async function listPayrollItems(payrollRunId) {
  const snap = await db.collection(COLLECTIONS.PAYROLL_ITEMS).where('payrollRunId', '==', payrollRunId).get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

module.exports = {
  updateSalary, getSalaryHistory, currentSalary,
  generatePayroll, approvePayrollItem, markPayrollItemPaid, listPayrollRuns, listPayrollItems,
};
