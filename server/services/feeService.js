const { db, FieldValue } = require('../config/firebase');
const { COLLECTIONS } = require('../config/environment');
const { AppError } = require('../middleware/error-handler');
const { writeAudit } = require('../utils/auditLogger');
const { computeInvoiceStatus } = require('../utils/calculations');

/**
 * Fee structures are fully configurable per session/term/class — nothing
 * is hard-coded (spec §10). feeItems is a free-form array so the school
 * can define Tuition, Registration, Examination, Other, etc. themselves.
 */
async function createFeeStructure({ classId, academicSessionId, termId, feeItems }, actor) {
  if (!classId || !academicSessionId || !Array.isArray(feeItems) || !feeItems.length) {
    throw new AppError('classId, academicSessionId and at least one fee item are required.');
  }
  const total = feeItems.reduce((s, item) => s + Number(item.amount || 0), 0);
  const ref = await db.collection(COLLECTIONS.FEE_STRUCTURES).add({
    classId, academicSessionId, termId: termId || null, feeItems, total, createdAt: FieldValue.serverTimestamp(),
  });
  await writeAudit({ user: actor, action: 'CREATE_FEE_STRUCTURE', entity: COLLECTIONS.FEE_STRUCTURES, entityId: ref.id, after: { classId, total } });
  return { id: ref.id, total };
}

async function listFeeStructures({ classId, academicSessionId }) {
  let query = db.collection(COLLECTIONS.FEE_STRUCTURES);
  if (classId) query = query.where('classId', '==', classId);
  if (academicSessionId) query = query.where('academicSessionId', '==', academicSessionId);
  const snap = await query.get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

async function listInvoices({ studentId, status }) {
  let query = db.collection(COLLECTIONS.INVOICES);
  if (studentId) query = query.where('studentId', '==', studentId);
  if (status) query = query.where('status', '==', status);
  const snap = await query.orderBy('createdAt', 'desc').limit(1000).get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

async function getInvoice(id) {
  const snap = await db.collection(COLLECTIONS.INVOICES).doc(id).get();
  if (!snap.exists) throw new AppError('Invoice not found.', 404);
  return { id: snap.id, ...snap.data() };
}

/** Outstanding-fees list: any invoice not FULLY_PAID (or OVERPAID), across the school. */
async function listOutstanding() {
  const snap = await db.collection(COLLECTIONS.INVOICES)
    .where('status', 'in', ['NOT_PAID', 'PARTIALLY_PAID']).get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

module.exports = { createFeeStructure, listFeeStructures, listInvoices, getInvoice, listOutstanding, computeInvoiceStatus };
