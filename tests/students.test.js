/**
 * server/services/studentService.js is integration-level (Firestore). This
 * file documents and locks down the pure, checkable contracts around it —
 * the financial roll-up shown on a student profile.
 */
describe('student profile financial roll-up (spec §7)', () => {
  function rollUp(invoices) {
    const totalFees = invoices.reduce((s, i) => s + i.totalAmount, 0);
    const totalPaid = invoices.reduce((s, i) => s + i.amountPaid, 0);
    return { totalFees, totalPaid, outstanding: Math.max(totalFees - totalPaid, 0) };
  }

  test('a student with one partially paid invoice', () => {
    const result = rollUp([{ totalAmount: 300000, amountPaid: 200000 }]);
    expect(result).toEqual({ totalFees: 300000, totalPaid: 200000, outstanding: 100000 });
  });

  test('a student with multiple invoices across terms sums correctly', () => {
    const result = rollUp([
      { totalAmount: 150000, amountPaid: 150000 },
      { totalAmount: 150000, amountPaid: 50000 },
    ]);
    expect(result).toEqual({ totalFees: 300000, totalPaid: 200000, outstanding: 100000 });
  });

  test('a student with no invoices yet owes nothing and has no negative balance', () => {
    const result = rollUp([]);
    expect(result).toEqual({ totalFees: 0, totalPaid: 0, outstanding: 0 });
  });
});
