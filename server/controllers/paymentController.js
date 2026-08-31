const { db } = require('../config/firebase');
const { COLLECTIONS } = require('../config/environment');
const { asyncHandler, AppError } = require('../middleware/error-handler');
const { initiateCollection, checkTransactionStatus } = require('../services/paymentService');
const { applyVerifiedPayment } = require('../services/invoiceService');
const { notify } = require('../services/notificationService');
const { writeAudit } = require('../utils/auditLogger');
const { generateReceiptPdf } = require('../utils/receiptGenerator');

/**
 * POST /api/payments/create — student/parent taps "Pay Now".
 * Only starts the Mobile Money prompt; does NOT touch the invoice.
 * The invoice is only ever updated after server-side verification
 * (see webhook below or /verify polling) — this is the core rule of §11/§43.
 */
const create = asyncHandler(async (req, res) => {
  const { invoiceId, amount, phone } = req.body;
  if (!invoiceId || !amount || !phone) throw new AppError('invoiceId, amount and phone are required.');

  const invoiceSnap = await db.collection(COLLECTIONS.INVOICES).doc(invoiceId).get();
  if (!invoiceSnap.exists) throw new AppError('Invoice not found.');
  if (amount <= 0) throw new AppError('Amount must be greater than zero.');

  const externalReference = `PAY-${invoiceId}-${Date.now()}`;
  const { campayReference } = await initiateCollection({
    amount, phone, externalReference, description: `School fee payment - Invoice ${invoiceId}`,
  });

  res.status(202).json({
    status: 'PENDING',
    campayReference,
    externalReference,
    message: 'A payment prompt has been sent to the phone number. Approve it to complete payment.',
  });
});

/**
 * GET /api/payments/verify/:campayReference — used by the frontend to poll
 * while the user approves the Mobile Money prompt on their phone. This is
 * a convenience for UX only; the webhook below is the authoritative path
 * that actually updates the invoice even if the user closes the tab.
 */
const verify = asyncHandler(async (req, res) => {
  const { invoiceId } = req.query;
  const status = await checkTransactionStatus(req.params.campayReference);

  if (status.status === 'SUCCESSFUL' && invoiceId) {
    const result = await applyVerifiedPayment({
      invoiceId,
      amount: status.amount,
      paymentMethod: 'CAMPAY_MOBILE_MONEY',
      transactionReference: status.reference,
    });
    return res.json({ status: 'SUCCESSFUL', ...result });
  }
  res.json({ status: status.status });
});

/**
 * POST /api/payments/webhook — Campay calls this server-to-server.
 * We NEVER trust the POST body's "status" field directly: we take only the
 * reference from the payload, then re-fetch the true status from Campay's
 * API ourselves before writing anything (see paymentService.checkTransactionStatus).
 * applyVerifiedPayment() is idempotent, so redelivered webhooks are safe (spec §43).
 */
const webhook = asyncHandler(async (req, res) => {
  const reference = req.body.reference || req.body.data?.reference;
  if (!reference) return res.status(400).json({ error: 'Missing reference in webhook payload.' });

  const status = await checkTransactionStatus(reference);

  if (status.status !== 'SUCCESSFUL') {
    // Acknowledge receipt either way so Campay doesn't keep retrying, but only PENDING/FAILED are logged.
    return res.status(200).json({ received: true, status: status.status });
  }

  // externalReference was formatted as PAY-<invoiceId>-<timestamp> when we initiated the collection.
  const invoiceId = (status.externalReference || '').split('-')[1];
  if (!invoiceId) return res.status(200).json({ received: true, warning: 'No invoice reference found on transaction.' });

  const result = await applyVerifiedPayment({
    invoiceId,
    amount: status.amount,
    paymentMethod: 'CAMPAY_MOBILE_MONEY',
    transactionReference: status.reference,
  });

  if (!result.alreadyApplied) {
    const studentSnap = await db.collection(COLLECTIONS.STUDENTS).doc(result.studentId).get();
    const student = studentSnap.data();
    await notify({
      toRole: 'ACCOUNTANT',
      title: 'Payment received',
      message: `${student?.firstName || ''} ${student?.lastName || ''} paid ${result.amount.toLocaleString()} FCFA. New status: ${result.newStatus}.`,
      type: 'SUCCESS',
    });
    await writeAudit({ user: null, action: 'PAYMENT_VERIFIED_WEBHOOK', entity: COLLECTIONS.PAYMENTS, entityId: result.paymentId, after: result });
  }

  res.status(200).json({ received: true, applied: !result.alreadyApplied });
});

/** POST /api/payments/manual — accountant records a cash/bank-transfer payment. */
const recordManualPayment = asyncHandler(async (req, res) => {
  const { invoiceId, amount, paymentMethod, transactionReference } = req.body;
  if (!invoiceId || !amount || !paymentMethod) throw new AppError('invoiceId, amount and paymentMethod are required.');

  const result = await applyVerifiedPayment({
    invoiceId,
    amount,
    paymentMethod,
    transactionReference: transactionReference || `MANUAL-${Date.now()}`,
    verifiedBy: req.user.uid,
  });

  await writeAudit({ user: req.user, action: 'RECORD_MANUAL_PAYMENT', entity: COLLECTIONS.PAYMENTS, entityId: result.paymentId, after: result, req });
  res.status(201).json(result);
});

const listPayments = asyncHandler(async (req, res) => {
  const { studentId, invoiceId } = req.query;
  let query = db.collection(COLLECTIONS.PAYMENTS);
  if (studentId) query = query.where('studentId', '==', studentId);
  if (invoiceId) query = query.where('invoiceId', '==', invoiceId);
  const snap = await query.orderBy('paidAt', 'desc').limit(1000).get();
  res.json(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
});

/** GET /api/payments/:id/receipt — streams a PDF receipt. */
const downloadReceipt = asyncHandler(async (req, res) => {
  const paySnap = await db.collection(COLLECTIONS.PAYMENTS).doc(req.params.id).get();
  if (!paySnap.exists) throw new AppError('Payment not found.', 404);
  const payment = { id: paySnap.id, ...paySnap.data() };

  const [studentSnap, invoiceSnap, settingsSnap] = await Promise.all([
    db.collection(COLLECTIONS.STUDENTS).doc(payment.studentId).get(),
    db.collection(COLLECTIONS.INVOICES).doc(payment.invoiceId).get(),
    db.collection(COLLECTIONS.SETTINGS).doc('school').get(),
  ]);

  const pdfBuffer = await generateReceiptPdf({
    school: settingsSnap.exists ? settingsSnap.data() : { name: 'School', currency: 'FCFA' },
    receiptNumber: payment.receiptNumber,
    student: studentSnap.data(),
    payment: { ...payment, paidAt: payment.paidAt?.toDate ? payment.paidAt.toDate() : Date.now() },
    invoice: invoiceSnap.data(),
  });

  res.set('Content-Type', 'application/pdf');
  res.set('Content-Disposition', `inline; filename="${payment.receiptNumber}.pdf"`);
  res.send(pdfBuffer);
});

module.exports = { create, verify, webhook, recordManualPayment, listPayments, downloadReceipt };
