import { initPortalLayout } from './layout.js';
import { renderTable } from './crud-table.js';
import { api } from './api.js';
import { qs } from './utils.js';

async function main() {
  await initPortalLayout({ portal: 'ADMIN', activeKey: 'employee-reports' });
  qs('#pageActions').innerHTML = `<a class="btn btn-outline" href="${window.SMS_CONFIG.API_BASE_URL}/reports/employees?format=csv" target="_blank">Export CSV</a>`;
  qs('#pageRoot').innerHTML = '<div id="tableMount"></div>';
  const rows = await api.get('/reports/employees');
  renderTable(qs('#tableMount'), rows, [
    { key: 'employeeId', label: 'Employee ID', render: (r) => `<span class="mono">${r.employeeId}</span>` },
    { key: 'name', label: 'Name' },
    { key: 'status', label: 'Status' },
    { key: 'applicationSource', label: 'Source' },
  ]);
}
main();
