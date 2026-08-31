import { initPortalLayout } from './layout.js';
import { renderTable } from './crud-table.js';
import { api } from './api.js';
import { statusBadge, formatDate, qs } from './utils.js';

async function main() {
  await initPortalLayout({ portal: 'ADMIN', activeKey: 'attendance-reports' });
  qs('#pageActions').innerHTML = `<a class="btn btn-outline" href="${window.SMS_CONFIG.API_BASE_URL}/reports/attendance?format=csv" target="_blank">Export CSV</a>`;
  qs('#pageRoot').innerHTML = `<div class="filters-bar"><input type="date" id="dateFilter" /></div><div id="tableMount"></div>`;

  async function load() {
    const date = qs('#dateFilter').value;
    const rows = await api.get(`/reports/attendance${date ? `?date=${date}` : ''}`);
    renderTable(qs('#tableMount'), rows, [
      { key: 'date', label: 'Date', render: (r) => formatDate(r.date) },
      { key: 'id', label: 'Employee/Student ID', render: (r) => `<span class="mono">${r.employeeId || r.studentId || '—'}</span>` },
      { key: 'status', label: 'Status', render: (r) => statusBadge(r.status) },
    ]);
  }
  qs('#dateFilter').addEventListener('change', load);
  await load();
}
main();
