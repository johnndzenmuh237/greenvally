import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { formatCurrency, formatDate, qs } from './utils.js';

async function main() {
  const profile = await initPortalLayout({ portal: 'EMPLOYEE', activeKey: 'salary' });
  const history = await api.get(`/payroll/salary/${profile.employee.id}/history`);

  if (!history.length) { qs('#pageRoot').innerHTML = '<div class="empty-state">Your salary has not been set yet. Contact HR.</div>'; return; }
  const current = history[0];

  qs('#pageRoot').innerHTML = `
    <div class="invoice-summary" style="max-width:640px;">
      <div class="item"><div class="text-muted">Basic Salary</div><div class="amt">${formatCurrency(current.basicSalary)}</div></div>
      <div class="item"><div class="text-muted">Allowances</div><div class="amt">${formatCurrency(current.allowances)}</div></div>
      <div class="item"><div class="text-muted">Net Salary</div><div class="amt">${formatCurrency(current.netSalary)}</div></div>
    </div>
    <h3 style="margin-top:24px;">History</h3>
    <div class="table-wrap"><table><thead><tr><th>Effective</th><th>Basic</th><th>Net</th></tr></thead><tbody>
      ${history.map((h) => `<tr><td>${formatDate(h.effectiveDate)}</td><td>${formatCurrency(h.basicSalary)}</td><td>${formatCurrency(h.netSalary)}</td></tr>`).join('')}
    </tbody></table></div>`;
}
main();
