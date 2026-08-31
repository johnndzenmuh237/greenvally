const { db } = require('../config/firebase');
const { COLLECTIONS } = require('../config/environment');

/**
 * Admin dashboard top cards (spec §27). Every number here is a live
 * aggregation over Firestore at request time — nothing is cached as a
 * static constant, so it always reflects the current database state.
 */
async function adminDashboard() {
  const [studentsSnap, invoicesSnap, employeesSnap, payrollSnap, appsSnap] = await Promise.all([
    db.collection(COLLECTIONS.STUDENTS).get(),
    db.collection(COLLECTIONS.INVOICES).get(),
    db.collection(COLLECTIONS.EMPLOYEES).get(),
    db.collection(COLLECTIONS.PAYROLL_ITEMS).get(),
    db.collection(COLLECTIONS.STUDENT_APPLICATIONS).where('status', '==', 'PENDING').get(),
  ]);

  const students = studentsSnap.docs.map((d) => d.data());
  const invoices = invoicesSnap.docs.map((d) => d.data());
  const employees = employeesSnap.docs.map((d) => d.data());

  const today = new Date().toISOString().slice(0, 10);
  const thisMonth = today.slice(0, 7);
  const attSnap = await db.collection(COLLECTIONS.EMPLOYEE_ATTENDANCE).where('date', '==', today).get();
  const attToday = attSnap.docs.map((d) => d.data());

  const monthPayroll = payrollSnap.docs
    .map((d) => d.data())
    .filter((p) => p.status === 'PAID' && p.paidAt?.toDate && p.paidAt.toDate().toISOString().slice(0, 7) === thisMonth)
    .reduce((s, p) => s + (p.netSalary || 0), 0);

  return {
    students: {
      total: students.length,
      registered: students.filter((s) => ['REGISTERED', 'ACTIVE'].includes(s.registrationStatus)).length,
      pendingApplications: appsSnap.size,
      active: students.filter((s) => s.status === 'ACTIVE').length,
      graduated: students.filter((s) => s.registrationStatus === 'GRADUATED').length,
      withdrawn: students.filter((s) => s.registrationStatus === 'WITHDRAWN').length,
    },
    finance: {
      feesCollected: invoices.reduce((s, i) => s + (i.amountPaid || 0), 0),
      outstanding: invoices.reduce((s, i) => s + (i.balance || 0), 0),
      fullyPaidStudents: invoices.filter((i) => i.status === 'FULLY_PAID' || i.status === 'OVERPAID').length,
      partiallyPaidStudents: invoices.filter((i) => i.status === 'PARTIALLY_PAID').length,
      unpaidStudents: invoices.filter((i) => i.status === 'NOT_PAID').length,
    },
    employees: {
      total: employees.length,
      teachers: employees.filter((e) => e.__isTeacher || false).length, // refined client-side via positions if needed
      presentToday: attToday.filter((a) => a.status === 'PRESENT').length,
      absentToday: attToday.filter((a) => a.status === 'ABSENT').length,
      lateToday: attToday.filter((a) => a.status === 'LATE').length,
    },
    payroll: { thisMonth: monthPayroll },
  };
}

module.exports = { adminDashboard };
