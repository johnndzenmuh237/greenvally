import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { renderTable } from './crud-table.js';
import { formatDate, statusBadge, qs } from './utils.js';

async function main() {
  const profile = await initPortalLayout({ portal: 'STUDENT', activeKey: 'attendance' });
  const student = await api.get(`/students/${profile.student.id}`);
  const records = await api.get(`/attendance/student?studentId=${profile.student.id}`);

  qs('#pageRoot').innerHTML = `
    <div class="stat-grid" style="grid-template-columns:repeat(3,1fr);margin-bottom:22px;">
      <div class="stat-card"><div class="label">Days Present</div><div class="value">${student.attendance.daysPresent}</div></div>
      <div class="stat-card"><div class="label">Days Absent</div><div class="value">${student.attendance.daysAbsent}</div></div>
      <div class="stat-card"><div class="label">Attendance %</div><div class="value">${student.attendance.attendancePercentage}%</div></div>
    </div>
    <div id="tableMount"></div>`;

  renderTable(qs('#tableMount'), records, [
    { key: 'date', label: 'Date', render: (r) => formatDate(r.date) },
    { key: 'status', label: 'Status', render: (r) => statusBadge(r.status) },
  ]);
}
main();
