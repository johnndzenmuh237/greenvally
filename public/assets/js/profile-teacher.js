import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { formatDate, formatCurrency, escapeHtml, qs } from './utils.js';

async function main() {
  const profile = await initPortalLayout({ portal: 'TEACHER', activeKey: 'profile' });
  const e = await api.get(`/employees/${profile.employee.id}`);

  qs('#pageRoot').innerHTML = `
    <div class="card card-pad" style="max-width:640px;">
      <div class="form-grid">
        <p><strong>Name:</strong> ${escapeHtml(e.firstName)} ${escapeHtml(e.lastName)}</p>
        <p><strong>Employee ID:</strong> <span class="mono">${e.employeeId}</span></p>
        <p><strong>Phone:</strong> ${escapeHtml(e.phone || '—')}</p>
        <p><strong>Email:</strong> ${escapeHtml(e.email || '—')}</p>
        <p><strong>Employment date:</strong> ${formatDate(e.employmentDate)}</p>
        <p><strong>Qualifications:</strong> ${escapeHtml(e.qualifications || '—')}</p>
      </div>
      <hr style="border:none;border-top:1px solid var(--slate-200);margin:18px 0;" />
      <h3>Salary</h3>
      ${e.salaryHistory?.[0] ? `<p>Net salary: <strong>${formatCurrency(e.salaryHistory[0].netSalary)}</strong> (effective ${formatDate(e.salaryHistory[0].effectiveDate)})</p>` : '<p class="text-muted">Not yet set.</p>'}
    </div>`;
}
main();
