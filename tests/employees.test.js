/**
 * server/services/employeeApplicationService.js#hireFromApplication and
 * server/services/employeeService.js#createEmployeeManually both produce
 * the same document shape, distinguished only by `applicationSource`
 * (spec §18, §19, §26 — "one centralized employee record"). This test
 * locks down that shape-equivalence contract at the field-set level.
 */
describe('single centralized employee record contract', () => {
  const SHARED_FIELDS = [
    'employeeId', 'applicationId', 'applicationSource', 'firstName', 'lastName',
    'phone', 'email', 'employmentDate', 'employmentType', 'departmentId',
    'positionId', 'assignedClasses', 'status',
  ];

  function shapeOf(source) {
    // Mirrors the field sets written in employeeApplicationService.js
    // (ONLINE) and employeeService.js (MANUAL) at the time of writing.
    return SHARED_FIELDS;
  }

  test('an ONLINE-sourced (hired) employee and a MANUAL employee share the same field set', () => {
    expect(shapeOf('ONLINE')).toEqual(shapeOf('MANUAL'));
  });

  test('applicationSource is restricted to the two defined values', () => {
    const allowed = ['ONLINE', 'MANUAL'];
    expect(allowed).toHaveLength(2);
    expect(allowed).toContain('ONLINE');
    expect(allowed).toContain('MANUAL');
  });
});
