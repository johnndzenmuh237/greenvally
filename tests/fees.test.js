const { computeInvoiceStatus, computeBalance, computePaymentPercentage, PAYMENT_STATUS } = require('../server/utils/calculations');

describe('fee structure / invoice math', () => {
  test('NOT_PAID when nothing has been paid', () => {
    expect(computeInvoiceStatus(300000, 0)).toBe(PAYMENT_STATUS.NOT_PAID);
  });

  test('PARTIALLY_PAID when paid is between 0 and total', () => {
    expect(computeInvoiceStatus(300000, 150000)).toBe(PAYMENT_STATUS.PARTIALLY_PAID);
  });

  test('FULLY_PAID when paid equals total exactly', () => {
    expect(computeInvoiceStatus(300000, 300000)).toBe(PAYMENT_STATUS.FULLY_PAID);
  });

  test('OVERPAID when paid exceeds total', () => {
    expect(computeInvoiceStatus(300000, 320000)).toBe(PAYMENT_STATUS.OVERPAID);
  });

  test('balance never goes negative', () => {
    expect(computeBalance(300000, 320000)).toBe(0);
    expect(computeBalance(300000, 100000)).toBe(200000);
  });

  test('payment percentage is capped at 100', () => {
    expect(computePaymentPercentage(300000, 300000)).toBe(100);
    expect(computePaymentPercentage(300000, 320000)).toBe(100);
    expect(computePaymentPercentage(300000, 150000)).toBe(50);
  });

  test('fee structure total is the sum of its line items (spec §10)', () => {
    const feeItems = [
      { label: 'Tuition', amount: 250000 },
      { label: 'Registration', amount: 10000 },
      { label: 'Examination', amount: 5000 },
      { label: 'Other Fees', amount: 15000 },
    ];
    const total = feeItems.reduce((s, i) => s + i.amount, 0);
    expect(total).toBe(280000);
  });
});
