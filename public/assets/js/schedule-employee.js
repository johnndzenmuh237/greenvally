import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { escapeHtml, qs } from './utils.js';

async function main() {
  const profile = await initPortalLayout({ portal: 'EMPLOYEE', activeKey: 'schedule' });
  const employee = await api.get(`/employees/${profile.employee.id}`);

  qs('#pageRoot').innerHTML = `
    <div class="card card-pad" style="max-width:520px;">
      <p><strong>Employment type:</strong> ${escapeHtml(employee.employmentType || '—')}</p>
      <p><strong>Employment date:</strong> ${employee.employmentDate || '—'}</p>
      <p class="text-muted">Detailed shift/period scheduling can be configured by HR once time-slot data is added for your position.</p>
    </div>`;
}
main();
