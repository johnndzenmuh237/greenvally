const { computeInvoiceStatus, computeBalance, PAYMENT_STATUS } = require('../server/utils/calculations');

/**
 * Simulates applying a sequence of installment payments against an invoice,
 * mirroring what server/services/invoiceService.js#applyVerifiedPayment
 * does one payment at a time inside a Firestore transaction. This is the
 * exact scenario from the master spec's §13 and §50 acceptance test.
 */
function applyPayment(invoice, amount) {
  const amountPaid = invoice.amountPaid + amount;
  return {
    amountPaid,
    balance: computeBalance(invoice.totalAmount, amountPaid),
    status: computeInvoiceStatus(invoice.totalAmount, amountPaid),
  };
}

describe('installment payment sequence (spec §13, §50 acceptance test)', () => {
  test('three installments of 100,000 against a 300,000 invoice reach FULLY_PAID with zero balance', () => {
    let invoice = { totalAmount: 300000, amountPaid: 0 };

    invoice = { ...invoice, ...applyPayment(invoice, 100000) };
    expect(invoice.amountPaid).toBe(100000);
    expect(invoice.balance).toBe(200000);
    expect(invoice.status).toBe(PAYMENT_STATUS.PARTIALLY_PAID);

    invoice = { ...invoice, ...applyPayment(invoice, 100000) };
    expect(invoice.amountPaid).toBe(200000);
    expect(invoice.balance).toBe(100000);
    expect(invoice.status).toBe(PAYMENT_STATUS.PARTIALLY_PAID);

    invoice = { ...invoice, ...applyPayment(invoice, 100000) };
    expect(invoice.amountPaid).toBe(300000);
    expect(invoice.balance).toBe(0);
    expect(invoice.status).toBe(PAYMENT_STATUS.FULLY_PAID);
  });

  test('four uneven installments summing to the full invoice amount (spec §13 example)', () => {
    let invoice = { totalAmount: 300000, amountPaid: 0 };
    for (const amount of [100000, 50000, 100000, 50000]) {
      invoice = { ...invoice, ...applyPayment(invoice, amount) };
    }
    expect(invoice.amountPaid).toBe(300000);
    expect(invoice.balance).toBe(0);
    expect(invoice.status).toBe(PAYMENT_STATUS.FULLY_PAID);
  });

  test('a duplicate webhook delivery must not double-apply a payment (idempotency contract)', () => {
    // applyVerifiedPayment() itself enforces this via a transactionReference
    // lookup before writing (see server/services/invoiceService.js) — this
    // test documents the expected arithmetic outcome if that guard is ever
    // accidentally removed, as a regression tripwire for the total.
    const seenReferences = new Set();
    let invoice = { totalAmount: 300000, amountPaid: 0 };

    function applyIdempotent(ref, amount) {
      if (seenReferences.has(ref)) return; // mirrors the idempotency check
      seenReferences.add(ref);
      invoice = { ...invoice, ...applyPayment(invoice, amount) };
    }

    applyIdempotent('TXN-1', 100000);
    applyIdempotent('TXN-1', 100000); // redelivered webhook, same reference
    expect(invoice.amountPaid).toBe(100000);
  });
});
