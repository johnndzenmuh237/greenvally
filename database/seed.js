/**
 * Seeds realistic demo data into Firestore so the system can be tested
 * immediately (spec §45). Run with: npm run seed  (after filling .env)
 *
 * Idempotency: safe to re-run — it checks for an existing "seeded" marker
 * doc and exits early instead of duplicating data.
 */
require('dotenv').config();
const { db, FieldValue } = require('../server/config/firebase');
const { COLLECTIONS } = require('../server/config/environment');
const { nextId } = require('../server/utils/idGenerator');
const { computeInvoiceStatus, computeBalance, computeNetSalary } = require('../server/utils/calculations');

const FIRST_NAMES = ['Aïcha', 'Junior', 'Divine', 'Prince', 'Merveille', 'Franck', 'Gaelle', 'Steve', 'Nadège', 'Cedric', 'Larissa', 'Boris', 'Chantal', 'Yvan', 'Sandrine', 'Herve', 'Priscille', 'Arnold', 'Christelle', 'Rodrigue'];
const LAST_NAMES = ['Mbarga', 'Nkeng', 'Fotso', 'Talla', 'Ekwalla', 'Ngo Bell', 'Njoya', 'Atangana', 'Biya', 'Kemayou', 'Ndifor', 'Assam', 'Tchoumi', 'Ebogo', 'Wandji'];

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function randDate(start, end) { return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime())).toISOString().slice(0, 10); }

async function alreadySeeded() {
  const snap = await db.collection(COLLECTIONS.SETTINGS).doc('seedMarker').get();
  return snap.exists;
}

async function main() {
  if (await alreadySeeded()) {
    console.log('[seed] Demo data already present — skipping. Delete settings/seedMarker to force a re-seed.');
    return;
  }

  console.log('[seed] Seeding school settings...');
  await db.collection(COLLECTIONS.SETTINGS).doc('school').set({
    name: 'Green Valley Bilingual Academy',
    address: 'Bonamoussadi, Douala, Cameroon',
    phone: '+237 6 70 00 00 00',
    email: 'info@greenvalleyacademy.example',
    website: 'https://greenvalleyacademy.example',
    currency: 'FCFA',
    registrationOpen: true,
    createdAt: FieldValue.serverTimestamp(),
  });

  console.log('[seed] Class categories...');
  const categories = {};
  for (const [i, name] of ['Nursery', 'Primary', 'Secondary'].entries()) {
    const ref = await db.collection(COLLECTIONS.CLASS_CATEGORIES).add({ name, order: i, createdAt: FieldValue.serverTimestamp() });
    categories[name] = ref.id;
  }

  console.log('[seed] Academic session + terms...');
  const sessionRef = await db.collection(COLLECTIONS.ACADEMIC_SESSIONS).add({
    name: '2026/2027', startDate: '2026-09-01', endDate: '2027-06-30', status: 'ACTIVE', createdAt: FieldValue.serverTimestamp(),
  });
  const termRef = await db.collection(COLLECTIONS.TERMS).add({
    sessionId: sessionRef.id, name: 'Term 1', startDate: '2026-09-01', endDate: '2026-12-19', status: 'ACTIVE', createdAt: FieldValue.serverTimestamp(),
  });

  console.log('[seed] Classes...');
  const classDefs = [
    ['Nursery', 'Nursery 1'], ['Nursery', 'Nursery 2'], ['Nursery', 'Nursery 3'],
    ['Primary', 'Class 1'], ['Primary', 'Class 2'], ['Primary', 'Class 3'], ['Primary', 'Class 4'], ['Primary', 'Class 5'], ['Primary', 'Class 6'],
    ['Secondary', 'Form 1'], ['Secondary', 'Form 2'], ['Secondary', 'Form 3'], ['Secondary', 'Form 4'], ['Secondary', 'Form 5'],
  ];
  const classes = [];
  for (const [cat, name] of classDefs) {
    const ref = await db.collection(COLLECTIONS.CLASSES).add({
      name, categoryId: categories[cat], capacity: 50, classTeacherId: null, status: 'ACTIVE', createdAt: FieldValue.serverTimestamp(),
    });
    classes.push({ id: ref.id, name, category: cat });
  }

  console.log('[seed] Fee structures (per class)...');
  const feeByClass = {};
  for (const cls of classes) {
    const tuition = cls.category === 'Secondary' ? 300000 : cls.category === 'Primary' ? 250000 : 180000;
    const feeItems = [
      { label: 'Tuition', amount: tuition },
      { label: 'Registration', amount: 10000 },
      { label: 'Examination', amount: 5000 },
      { label: 'Other Fees', amount: 15000 },
    ];
    const total = feeItems.reduce((s, i) => s + i.amount, 0);
    const ref = await db.collection(COLLECTIONS.FEE_STRUCTURES).add({
      classId: cls.id, academicSessionId: sessionRef.id, termId: termRef.id, feeItems, total, createdAt: FieldValue.serverTimestamp(),
    });
    feeByClass[cls.id] = { id: ref.id, total };
  }

  console.log('[seed] Departments & positions...');
  const deptRef = await db.collection(COLLECTIONS.DEPARTMENTS).add({ name: 'Academics', createdAt: FieldValue.serverTimestamp() });
  const adminDeptRef = await db.collection(COLLECTIONS.DEPARTMENTS).add({ name: 'Administration', createdAt: FieldValue.serverTimestamp() });
  const positionDefs = [
    ['Teacher', deptRef.id, 220000], ['Principal', adminDeptRef.id, 450000], ['Vice Principal', adminDeptRef.id, 380000],
    ['Accountant', adminDeptRef.id, 250000], ['Secretary', adminDeptRef.id, 150000], ['Security Officer', adminDeptRef.id, 90000],
    ['Cleaner', adminDeptRef.id, 70000], ['Driver', adminDeptRef.id, 100000], ['Librarian', adminDeptRef.id, 130000], ['Nurse', adminDeptRef.id, 160000],
  ];
  const positions = {};
  for (const [name, departmentId, defaultSalary] of positionDefs) {
    const ref = await db.collection(COLLECTIONS.POSITIONS).add({ name, departmentId, description: '', defaultSalary, status: 'ACTIVE', createdAt: FieldValue.serverTimestamp() });
    positions[name] = ref.id;
  }

  console.log('[seed] Teachers (one per class) + attendance + salary...');
  const today = new Date().toISOString().slice(0, 10);
  for (const cls of classes) {
    const employeeId = await nextId('EMP', 4);
    const empRef = await db.collection(COLLECTIONS.EMPLOYEES).add({
      employeeId, applicationId: null, applicationSource: Math.random() > 0.5 ? 'ONLINE' : 'MANUAL',
      firstName: pick(FIRST_NAMES), lastName: pick(LAST_NAMES), photoUrl: null,
      phone: `+2376${Math.floor(10000000 + Math.random() * 89999999)}`, email: `teacher.${cls.id.slice(0, 5)}@greenvalleyacademy.example`,
      employmentDate: randDate(new Date('2022-01-01'), new Date('2026-06-01')), employmentType: 'FULL_TIME',
      departmentId: deptRef.id, positionId: positions.Teacher, qualifications: "Bachelor's Degree in Education", experience: '5 years',
      assignedClasses: [cls.id], status: 'ACTIVE', createdAt: FieldValue.serverTimestamp(),
    });
    await db.collection(COLLECTIONS.CLASSES).doc(cls.id).update({ classTeacherId: empRef.id });
    await db.collection(COLLECTIONS.SALARY_HISTORY).add({
      employeeId: empRef.id, basicSalary: 220000, allowances: 25000, bonuses: 0, deductions: 5000,
      netSalary: computeNetSalary({ basicSalary: 220000, allowances: 25000, bonuses: 0, deductions: 5000 }),
      effectiveDate: '2026-09-01', createdAt: FieldValue.serverTimestamp(),
    });
    const status = Math.random() < 0.85 ? 'PRESENT' : Math.random() < 0.5 ? 'LATE' : 'ABSENT';
    await db.collection(COLLECTIONS.EMPLOYEE_ATTENDANCE).doc(`${empRef.id}_${today}`).set({ employeeId: empRef.id, date: today, status, markedBy: 'seed' });
  }

  console.log('[seed] Support staff...');
  for (const [name, count] of [['Principal', 1], ['Vice Principal', 1], ['Accountant', 2], ['Secretary', 2], ['Security Officer', 3], ['Cleaner', 4], ['Driver', 2], ['Librarian', 1], ['Nurse', 1]]) {
    for (let i = 0; i < count; i += 1) {
      const employeeId = await nextId('EMP', 4);
      const ref = await db.collection(COLLECTIONS.EMPLOYEES).add({
        employeeId, applicationId: null, applicationSource: 'MANUAL',
        firstName: pick(FIRST_NAMES), lastName: pick(LAST_NAMES),
        phone: `+2376${Math.floor(10000000 + Math.random() * 89999999)}`, email: null,
        employmentDate: randDate(new Date('2021-01-01'), new Date('2026-06-01')), employmentType: 'FULL_TIME',
        departmentId: adminDeptRef.id, positionId: positions[name], assignedClasses: [], status: 'ACTIVE', createdAt: FieldValue.serverTimestamp(),
      });
      const base = positionDefs.find((p) => p[0] === name)[2];
      await db.collection(COLLECTIONS.SALARY_HISTORY).add({
        employeeId: ref.id, basicSalary: base, allowances: 10000, bonuses: 0, deductions: 3000,
        netSalary: computeNetSalary({ basicSalary: base, allowances: 10000, bonuses: 0, deductions: 3000 }),
        effectiveDate: '2026-09-01', createdAt: FieldValue.serverTimestamp(),
      });
      const status = Math.random() < 0.85 ? 'PRESENT' : Math.random() < 0.5 ? 'LATE' : 'ABSENT';
      await db.collection(COLLECTIONS.EMPLOYEE_ATTENDANCE).doc(`${ref.id}_${today}`).set({ employeeId: ref.id, date: today, status, markedBy: 'seed' });
    }
  }

  console.log('[seed] 50 students with varied registration/payment states...');
  for (let i = 0; i < 50; i += 1) {
    const cls = pick(classes);
    const studentId = await nextId('STU', 4);
    const gender = Math.random() > 0.5 ? 'MALE' : 'FEMALE';
    const registrationStatus = i < 45 ? 'ACTIVE' : pick(['SUSPENDED', 'GRADUATED', 'WITHDRAWN']);
    const studentRef = await db.collection(COLLECTIONS.STUDENTS).add({
      studentId, applicationId: null,
      firstName: pick(FIRST_NAMES), middleName: '', lastName: pick(LAST_NAMES),
      dateOfBirth: randDate(new Date('2010-01-01'), new Date('2020-01-01')), gender, nationality: 'Cameroonian',
      birthplace: 'Douala', previousSchool: '', medicalInfo: '', photoUrl: null,
      guardian: { name: `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`, relationship: 'Parent', phone: `+2376${Math.floor(10000000 + Math.random() * 89999999)}`, email: '', address: 'Douala', emergencyContact: '' },
      classId: cls.id, academicSessionId: sessionRef.id, termId: termRef.id,
      admissionDate: FieldValue.serverTimestamp(), registrationStatus, status: registrationStatus === 'ACTIVE' ? 'ACTIVE' : 'INACTIVE',
      documents: [], createdAt: FieldValue.serverTimestamp(),
    });

    const fee = feeByClass[cls.id];
    const invoiceNumber = await nextId('INV', 5);
    const paidFraction = pick([0, 0, 0.3, 0.5, 0.7, 1, 1]); // spread across NOT_PAID / PARTIAL / FULLY
    const amountPaid = Math.round(fee.total * paidFraction);
    const invoiceRef = await db.collection(COLLECTIONS.INVOICES).add({
      invoiceNumber, studentId: studentRef.id, feeStructureId: fee.id, academicSessionId: sessionRef.id, termId: termRef.id,
      feeItems: [], totalAmount: fee.total, amountPaid, balance: computeBalance(fee.total, amountPaid),
      status: computeInvoiceStatus(fee.total, amountPaid), createdAt: FieldValue.serverTimestamp(),
    });

    // Simulate 1-3 installment payments making up amountPaid, for realistic history.
    if (amountPaid > 0) {
      let remaining = amountPaid;
      const installments = Math.random() > 0.5 ? 2 : 1;
      for (let n = 0; n < installments && remaining > 0; n += 1) {
        const chunk = n === installments - 1 ? remaining : Math.round(remaining / 2);
        remaining -= chunk;
        const receiptNumber = await nextId('RCPT', 6);
        await db.collection(COLLECTIONS.PAYMENTS).add({
          invoiceId: invoiceRef.id, studentId: studentRef.id, amount: chunk,
          paymentMethod: pick(['CAMPAY_MOBILE_MONEY', 'CASH', 'BANK_TRANSFER']),
          transactionReference: `SEED-${studentId}-${n}`, receiptNumber, status: 'SUCCESSFUL', verifiedBy: 'SYSTEM',
          paidAt: FieldValue.serverTimestamp(),
        });
      }
    }

    // Some attendance history for the last 10 school days.
    for (let d = 0; d < 10; d += 1) {
      const date = new Date(Date.now() - d * 86400000).toISOString().slice(0, 10);
      const status = Math.random() < 0.9 ? 'PRESENT' : 'ABSENT';
      await db.collection(COLLECTIONS.STUDENT_ATTENDANCE).doc(`${studentRef.id}_${date}`).set({ studentId: studentRef.id, classId: cls.id, date, status, markedBy: 'seed' });
    }
  }

  console.log('[seed] Sample pending student application...');
  await db.collection(COLLECTIONS.STUDENT_APPLICATIONS).add({
    applicationNumber: await nextId('APP', 4),
    student: { firstName: 'Michelle', middleName: '', lastName: 'Fongang', dateOfBirth: '2016-04-12', gender: 'FEMALE', nationality: 'Cameroonian', birthplace: 'Douala', previousSchool: 'Sunrise Nursery', medicalInfo: '', photoUrl: null },
    guardian: { name: 'Paul Fongang', relationship: 'Father', phone: '+237677123456', email: 'paul.fongang@example.com', address: 'Bonapriso, Douala', emergencyContact: '+237699000000' },
    academic: { academicSessionId: sessionRef.id, termId: termRef.id, applyingClassId: classes.find((c) => c.name === 'Class 1').id, previousClass: 'Nursery 3', admissionType: 'NEW' },
    documents: [], status: 'PENDING', reviewedBy: null, reviewedAt: null, createdAt: FieldValue.serverTimestamp(),
  });

  console.log('[seed] Sample pending employee application...');
  await db.collection(COLLECTIONS.EMPLOYEE_APPLICATIONS).add({
    applicationNumber: await nextId('EAPP', 4),
    firstName: 'Samuel', lastName: 'Etoundi', phone: '+237655112233', email: 'samuel.etoundi@example.com',
    address: 'Akwa, Douala', qualifications: "Master's in Mathematics", experience: '4 years teaching Secondary Mathematics',
    positionAppliedFor: 'Teacher', documents: [], photoUrl: null, status: 'RECEIVED', createdAt: FieldValue.serverTimestamp(),
  });

  await db.collection(COLLECTIONS.SETTINGS).doc('seedMarker').set({ seededAt: FieldValue.serverTimestamp() });
  console.log('[seed] Done. 50 students, 14 classes, 25+ employees, applications, payments and attendance history created.');
}

main().then(() => process.exit(0)).catch((err) => { console.error('[seed] Failed:', err); process.exit(1); });
