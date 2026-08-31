import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { formatCurrency, formatDate, escapeHtml, qs } from './utils.js';

async function main() {
  await initPortalLayout({ portal: 'ADMIN', activeKey: 'employees' });
  const id = new URLSearchParams(location.search).get('id');
  if (!id) { qs('#pageRoot').innerHTML = '<div class="empty-state">No employee selected.</div>'; return; }

  const e = await api.get(`/employees/${id}`);
  qs('#pageRoot').innerHTML = `
    <div class="card card-pad" style="margin-bottom:20px;display:flex;gap:20px;flex-wrap:wrap;align-items:center;">
      <span class="avatar" style="width:64px;height:64px;font-size:1.3rem;">${(e.firstName || '?')[0]}${(e.lastName || '')[0] || ''}</span>
      <div>
        <h2 style="margin-bottom:4px;">${escapeHtml(e.firstName)} ${escapeHtml(e.lastName)}</h2>
        <div class="mono text-muted">${e.employeeId} · Source: ${e.applicationSource}</div>
      </div>
    </div>
    <div class="form-grid">
      <div class="card card-pad">
        <h3>Employment</h3>
        <p><strong>Employment date:</strong> ${formatDate(e.employmentDate)}</p>
        <p><strong>Type:</strong> ${escapeHtml(e.employmentType || '—')}</p>
        <p><strong>Phone:</strong> ${escapeHtml(e.phone || '—')}</p>
        <p><strong>Email:</strong> ${escapeHtml(e.email || '—')}</p>
        <p><strong>Qualifications:</strong> ${escapeHtml(e.qualifications || '—')}</p>
      </div>
      <div class="card card-pad">
        <h3>Attendance</h3>
        <p><strong>Days present:</strong> ${e.attendance.daysPresent}</p>
        <p><strong>Attendance %:</strong> ${e.attendance.attendancePercentage}%</p>
      </div>
      <div class="card card-pad form-row-full">
        <h3>Salary History</h3>
        <div class="table-wrap"><table><thead><tr><th>Effective</th><th>Basic</th><th>Net</th></tr></thead><tbody>
          ${e.salaryHistory.map((h) => `<tr><td>${formatDate(h.effectiveDate)}</td><td>${formatCurrency(h.basicSalary)}</td><td>${formatCurrency(h.netSalary)}</td></tr>`).join('') || '<tr><td colspan="3"><div class="empty-state">No salary set yet.</div></td></tr>'}
        </tbody></table></div>
      </div>
    </div>`;
}
main();
