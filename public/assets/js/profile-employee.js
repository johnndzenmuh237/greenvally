import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { formatDate, escapeHtml, qs } from './utils.js';

async function main() {
  const profile = await initPortalLayout({ portal: 'EMPLOYEE', activeKey: 'profile' });
  const e = await api.get(`/employees/${profile.employee.id}`);

  qs('#pageRoot').innerHTML = `
    <div class="card card-pad" style="max-width:640px;">
      <div class="form-grid">
        <p><strong>Name:</strong> ${escapeHtml(e.firstName)} ${escapeHtml(e.lastName)}</p>
        <p><strong>Employee ID:</strong> <span class="mono">${e.employeeId}</span></p>
        <p><strong>Phone:</strong> ${escapeHtml(e.phone || '—')}</p>
        <p><strong>Email:</strong> ${escapeHtml(e.email || '—')}</p>
        <p><strong>Address:</strong> ${escapeHtml(e.address || '—')}</p>
        <p><strong>Employment date:</strong> ${formatDate(e.employmentDate)}</p>
        <p><strong>Application source:</strong> ${e.applicationSource}</p>
      </div>
    </div>`;
}
main();
