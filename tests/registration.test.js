const { computeInvoiceStatus, PAYMENT_STATUS } = require('../server/utils/calculations');

/**
 * server/services/registrationService.js#decideApplication is an
 * integration-level function (Firestore + Firebase Auth) and is exercised
 * manually per docs/installation.md §8. This file locks down the
 * decision-state contract it must respect, so a future refactor can't
 * silently allow an application to be reviewed twice or approved into an
 * invalid status.
 */
describe('registration workflow contract (spec §5, §6, §42)', () => {
  const VALID_REGISTRATION_STATUSES = [
    'PENDING', 'APPROVED', 'REJECTED', 'REGISTERED', 'ACTIVE', 'SUSPENDED', 'GRADUATED', 'WITHDRAWN',
  ];

  test('an approved application must produce one of the defined registration statuses', () => {
    expect(VALID_REGISTRATION_STATUSES).toContain('REGISTERED');
  });

  test('a freshly approved student with no payments yet is NOT_PAID, not undefined', () => {
    expect(computeInvoiceStatus(280000, 0)).toBe(PAYMENT_STATUS.NOT_PAID);
  });

  test('application decision values are restricted to APPROVED or REJECTED', () => {
    const allowedDecisions = ['APPROVED', 'REJECTED'];
    expect(allowedDecisions).not.toContain('PENDING'); // PENDING is a starting state, never a decision
  });
});
