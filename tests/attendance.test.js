const { computeAttendancePercentage } = require('../server/utils/calculations');

describe('attendance percentage (spec §35)', () => {
  test('present / total * 100', () => {
    expect(computeAttendancePercentage(9, 10)).toBe(90);
  });

  test('zero total working days does not throw or divide by zero', () => {
    expect(computeAttendancePercentage(0, 0)).toBe(0);
  });

  test('cannot exceed 100%', () => {
    expect(computeAttendancePercentage(12, 10)).toBe(100); // defensive, shouldn't happen but must not break a dashboard
  });

  test('rounds to one decimal place', () => {
    expect(computeAttendancePercentage(1, 3)).toBeCloseTo(33.3, 1);
  });
});
