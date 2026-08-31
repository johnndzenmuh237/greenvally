/**
 * All financial-status and payroll math lives here, server-side only.
 * The frontend never computes balances/statuses — it only displays what
 * this module produced, so numbers can never be spoofed client-side.
 */

const PAYMENT_STATUS = {
  NOT_PAID: 'NOT_PAID',
  PARTIALLY_PAID: 'PARTIALLY_PAID',
  FULLY_PAID: 'FULLY_PAID',
  OVERPAID: 'OVERPAID',
};

function computeInvoiceStatus(totalAmount, amountPaid) {
  if (amountPaid <= 0) return PAYMENT_STATUS.NOT_PAID;
  if (amountPaid < totalAmount) return PAYMENT_STATUS.PARTIALLY_PAID;
  if (amountPaid === totalAmount) return PAYMENT_STATUS.FULLY_PAID;
  return PAYMENT_STATUS.OVERPAID;
}

function computeBalance(totalAmount, amountPaid) {
  return Math.max(totalAmount - amountPaid, 0);
}

function computePaymentPercentage(totalAmount, amountPaid) {
  if (totalAmount <= 0) return 0;
  return Math.min(Math.round((amountPaid / totalAmount) * 1000) / 10, 100);
}

function computeNetSalary({ basicSalary = 0, allowances = 0, bonuses = 0, deductions = 0 }) {
  return Math.max(basicSalary + allowances + bonuses - deductions, 0);
}

function computeAttendancePercentage(presentDays, totalWorkingDays) {
  if (!totalWorkingDays) return 0;
  return Math.min(Math.round((presentDays / totalWorkingDays) * 1000) / 10, 100);
}

module.exports = {
  PAYMENT_STATUS,
  computeInvoiceStatus,
  computeBalance,
  computePaymentPercentage,
  computeNetSalary,
  computeAttendancePercentage,
};
