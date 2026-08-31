const { db } = require('../config/firebase');
const { COLLECTIONS } = require('../config/environment');

function toCsv(rows) {
  if (!rows.length) return '';
  const headers = Object.keys(rows[0]);
  const escape = (v) => {
    if (v === null || v === undefined) return '';
    const s = typeof v === 'object' ? JSON.stringify(v) : String(v);
    return `"${s.replace(/"/g, '""')}"`;
  };
  const lines = [headers.join(','), ...rows.map((r) => headers.map((h) => escape(r[h])).join(','))];
  return lines.join('\n');
}

async function studentReport(filters = {}) {
  let query = db.collection(COLLECTIONS.STUDENTS);
  if (filters.classId) query = query.where('classId', '==', filters.classId);
  if (filters.registrationStatus) query = query.where('registrationStatus', '==', filters.registrationStatus);
  const snap = await query.get();
  return snap.docs.map((d) => {
    const s = d.data();
    return { studentId: s.studentId, name: `${s.firstName} ${s.lastName}`, gender: s.gender, classId: s.classId, registrationStatus: s.registrationStatus, status: s.status };
  });
}

async function financialReport(filters = {}) {
  let query = db.collection(COLLECTIONS.INVOICES);
  if (filters.status) query = query.where('status', '==', filters.status);
  const snap = await query.get();
  return snap.docs.map((d) => {
    const i = d.data();
    return { invoiceNumber: i.invoiceNumber, studentId: i.studentId, totalAmount: i.totalAmount, amountPaid: i.amountPaid, balance: i.balance, status: i.status };
  });
}

async function employeeReport(filters = {}) {
  let query = db.collection(COLLECTIONS.EMPLOYEES);
  if (filters.positionId) query = query.where('positionId', '==', filters.positionId);
  const snap = await query.get();
  return snap.docs.map((d) => {
    const e = d.data();
    return { employeeId: e.employeeId, name: `${e.firstName} ${e.lastName}`, positionId: e.positionId, status: e.status, applicationSource: e.applicationSource };
  });
}

async function attendanceReport({ date, employeeId, studentId }) {
  if (studentId || (!employeeId && !date)) {
    let q = db.collection(COLLECTIONS.STUDENT_ATTENDANCE);
    if (studentId) q = q.where('studentId', '==', studentId);
    if (date) q = q.where('date', '==', date);
    const snap = await q.get();
    return snap.docs.map((d) => d.data());
  }
  let q = db.collection(COLLECTIONS.EMPLOYEE_ATTENDANCE);
  if (employeeId) q = q.where('employeeId', '==', employeeId);
  if (date) q = q.where('date', '==', date);
  const snap = await q.get();
  return snap.docs.map((d) => d.data());
}

module.exports = { toCsv, studentReport, financialReport, employeeReport, attendanceReport };
