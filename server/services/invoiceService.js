const { db, FieldValue } = require('../config/firebase');
const { COLLECTIONS } = require('../config/environment');
const { AppError } = require('../middleware/error-handler');
const { computeInvoiceStatus, computeBalance } = require('../utils/calculations');
const { nextId } = require('../utils/idGenerator');

/**
 * Creates an invoice for a student from a fee structure. Called by
 * registrationService on approval, and available to admins for manual
 * invoice creation (e.g. mid-year additional fees).
 */
async function createInvoiceForStudent({ studentId, feeStructureId, academicSessionId, termId }) {
  const feeSnap = await db.collection(COLLECTIONS.FEE_STRUCTURES).doc(feeStructureId).get();
  if (!feeSnap.exists) throw new AppError('Fee structure not found.');
  const fee = feeSnap.data();

  const invoiceNumber = await nextId('INV', 5);
  const ref = await db.collection(COLLECTIONS.INVOICES).add({
    invoiceNumber,
    studentId,
    feeStructureId,
    academicSessionId,
    termId: termId || null,
    feeItems: fee.feeItems || [],
    totalAmount: fee.total,
    amountPaid: 0,
    balance: fee.total,
    status: computeInvoiceStatus(fee.total, 0),
    createdAt: FieldValue.serverTimestamp(),
  });
  return { id: ref.id, invoiceNumber, totalAmount: fee.total };
}

/**
 * THE single place that applies a verified payment to an invoice.
 * Runs inside a Firestore transaction so the invoice's amountPaid/balance/
 * status and the payment record are always written atomically and
 * consistently — this is what keeps "Data Consistency" (spec §36) true:
 * one write here is instantly reflected in the student profile, the
 * financial dashboard, and every report that reads from `invoices`.
 *
 * Idempotent: if a payment with this transactionReference already exists,
 * the existing payment is returned unchanged instead of double-applying —
 * this is what makes duplicate webhook deliveries safe (spec §43).
 */
async function applyVerifiedPayment({ invoiceId, amount, paymentMethod, transactionReference, verifiedBy = 'SYSTEM' }) {
  return db.runTransaction(async (tx) => {
    // Idempotency check first (transaction-safe read).
    const existingSnap = await tx.get(
      db.collection(COLLECTIONS.PAYMENTS).where('transactionReference', '==', transactionReference).limit(1)
    );
    if (!existingSnap.empty) {
      const existing = existingSnap.docs[0];
      return { alreadyApplied: true, paymentId: existing.id, ...existing.data() };
    }

    const invoiceRef = db.collection(COLLECTIONS.INVOICES).doc(invoiceId);
    const invoiceSnap = await tx.get(invoiceRef);
    if (!invoiceSnap.exists) throw new AppError('Invoice not found.');
    const invoice = invoiceSnap.data();

    const newAmountPaid = (invoice.amountPaid || 0) + amount;
    const newBalance = computeBalance(invoice.totalAmount, newAmountPaid);
    const newStatus = computeInvoiceStatus(invoice.totalAmount, newAmountPaid);

    const receiptNumber = await (async () => {
      // nextId uses its own transaction internally; Firestore forbids nested
      // transactions sharing the same tx object across unrelated docs, so we
      // instead pre-generate the receipt number by reading/incrementing the
      // counter doc within THIS transaction directly.
      const counterRef = db.collection(COLLECTIONS.COUNTERS).doc('RCPT');
      const counterSnap = await tx.get(counterRef);
      const current = counterSnap.exists ? counterSnap.data().value || 0 : 0;
      const value = current + 1;
      tx.set(counterRef, { value }, { merge: true });
      return `RCPT-${String(value).padStart(6, '0')}`;
    })();

    const paymentRef = db.collection(COLLECTIONS.PAYMENTS).doc();
    tx.set(paymentRef, {
      invoiceId,
      studentId: invoice.studentId,
      amount,
      paymentMethod, // 'CAMPAY_MOBILE_MONEY' | 'CASH' | 'BANK_TRANSFER' | ...
      transactionReference,
      receiptNumber,
      status: 'SUCCESSFUL',
      verifiedBy,
      paidAt: FieldValue.serverTimestamp(),
    });

    tx.update(invoiceRef, {
      amountPaid: newAmountPaid,
      balance: newBalance,
      status: newStatus,
      updatedAt: FieldValue.serverTimestamp(),
    });

    return {
      alreadyApplied: false,
      paymentId: paymentRef.id,
      receiptNumber,
      invoiceId,
      studentId: invoice.studentId,
      amount,
      newAmountPaid,
      newBalance,
      newStatus,
    };
  });
}

module.exports = { createInvoiceForStudent, applyVerifiedPayment };
