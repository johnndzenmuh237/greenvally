import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { escapeHtml, statusBadge, toast, qs } from './utils.js';

async function load() {
  const today = new Date().toISOString().slice(0, 10);
  const [summary, employees, records] = await Promise.all([
    api.get('/attendance/employee/today-summary'),
    api.get('/employees'),
    api.get(`/attendance/employee?date=${today}`),
  ]);
  const recByEmp = Object.fromEntries(records.map((r) => [r.employeeId, r.status]));

  qs('#pageRoot').innerHTML = `
    <div class="stat-grid" style="margin-bottom:22px;">
      <div class="stat-card"><div class="label">Total Employees</div><div class="value">${summary.totalEmployees}</div></div>
      <div class="stat-card"><div class="label">Present</div><div class="value">${summary.present}</div></div>
      <div class="stat-card"><div class="label">Absent</div><div class="value">${summary.absent}</div></div>
      <div class="stat-card"><div class="label">Late</div><div class="value">${summary.late}</div></div>
    </div>
    <div class="table-wrap"><table><thead><tr><th>Employee</th><th>ID</th><th>Status</th></tr></thead><tbody>
      ${employees.map((e) => `
        <tr>
          <td>${escapeHtml(e.firstName)} ${escapeHtml(e.lastName)}</td>
          <td class="mono">${e.employeeId}</td>
          <td><select data-emp="${e.id}">
            ${['PRESENT', 'ABSENT', 'LATE', 'LEAVE', 'HALF_DAY'].map((s) => `<option value="${s}" ${recByEmp[e.id] === s ? 'selected' : ''}>${s.replace('_', ' ')}</option>`).join('')}
          </select></td>
        </tr>`).join('')}
    </tbody></table></div>
    <button id="saveBtn" class="btn btn-primary" style="margin-top:14px;">Save Attendance</button>`;

  qs('#saveBtn').addEventListener('click', async () => {
    const today2 = new Date().toISOString().slice(0, 10);
    const selects = Array.from(document.querySelectorAll('[data-emp]'));
    await Promise.all(selects.map((sel) => api.post('/attendance/employee/mark', { employeeId: sel.dataset.emp, date: today2, status: sel.value })));
    toast('Attendance saved.', 'success');
    load();
  });
}

async function main() {
  await initPortalLayout({ portal: 'ADMIN', activeKey: 'employee-attendance' });
  await load();
}
main();
