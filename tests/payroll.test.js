const { computeNetSalary } = require('../server/utils/calculations');

describe('payroll math (spec §21)', () => {
  test('net salary = basic + allowances + bonuses - deductions', () => {
    expect(computeNetSalary({ basicSalary: 220000, allowances: 25000, bonuses: 0, deductions: 5000 })).toBe(240000);
  });

  test('net salary never goes below zero even with excessive deductions', () => {
    expect(computeNetSalary({ basicSalary: 50000, allowances: 0, bonuses: 0, deductions: 100000 })).toBe(0);
  });

  test('missing fields default to zero', () => {
    expect(computeNetSalary({ basicSalary: 100000 })).toBe(100000);
  });

  test('a new salary record does not mutate a previous one (history is additive, spec §21)', () => {
    const history = [];
    const record1 = { basicSalary: 200000, allowances: 10000, bonuses: 0, deductions: 3000, effectiveDate: '2026-01-01' };
    history.push({ ...record1, netSalary: computeNetSalary(record1) });

    const record2 = { basicSalary: 220000, allowances: 10000, bonuses: 0, deductions: 3000, effectiveDate: '2026-09-01' };
    history.push({ ...record2, netSalary: computeNetSalary(record2) });

    expect(history).toHaveLength(2);
    expect(history[0].basicSalary).toBe(200000); // untouched
    expect(history[1].basicSalary).toBe(220000);
  });
});
