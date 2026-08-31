import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { formatCurrency, formatDate, escapeHtml, qs } from './utils.js';

async function main() {
  await initPortalLayout({ portal: 'ADMIN', activeKey: 'salary-history' });
  const employees = await api.get('/employees');

  qs('#pageRoot').innerHTML = `
    <div class="filters-bar">
      <select id="empSelect"><option value="">Select an employee…</option>${employees.map((e) => `<option value="${e.id}">${escapeHtml(e.firstName)} ${escapeHtml(e.lastName)} (${e.employeeId})</option>`).join('')}</select>
    </div>
    <div id="historyMount"></div>`;

  qs('#empSelect').addEventListener('change', async (e) => {
    const id = e.target.value;
    if (!id) { qs('#historyMount').innerHTML = ''; return; }
    const history = await api.get(`/payroll/salary/${id}/history`);
    qs('#historyMount').innerHTML = history.length ? `
      <div class="table-wrap"><table><thead><tr><th>Effective Date</th><th>Basic</th><th>Allowances</th><th>Deductions</th><th>Net</th></tr></thead><tbody>
        ${history.map((h) => `<tr><td>${formatDate(h.effectiveDate)}</td><td>${formatCurrency(h.basicSalary)}</td><td>${formatCurrency(h.allowances)}</td><td>${formatCurrency(h.deductions)}</td><td><strong>${formatCurrency(h.netSalary)}</strong></td></tr>`).join('')}
      </tbody></table></div>` : '<div class="empty-state">No salary history yet.</div>';
  });
}
main();
