import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { qs } from './utils.js';

async function main() {
  const profile = await initPortalLayout({ portal: 'TEACHER', activeKey: 'dashboard' });
  const employee = await api.get(`/employees/${profile.employee.id}`);
  const classes = await api.get('/classes');
  const myClasses = classes.filter((c) => (employee.assignedClasses || []).includes(c.id));

  const today = new Date().toISOString().slice(0, 10);
  const attToday = await api.get(`/attendance/employee?employeeId=${employee.id}&date=${today}`);
  const checkedIn = attToday.some((a) => a.checkIn);

  qs('#pageRoot').innerHTML = `
    <div class="welcome-banner">
      <h1>Welcome, ${employee.firstName}!</h1>
      <p style="color:rgba(255,255,255,.85);margin:0;">Employee ID: <strong class="mono">${employee.employeeId}</strong></p>
    </div>

    <div class="stat-grid">
      <div class="stat-card"><div class="label">Assigned Classes</div><div class="value">${myClasses.length}</div></div>
      <div class="stat-card"><div class="label">Today's Status</div><div class="value" style="font-size:1.1rem;">${checkedIn ? 'Checked In' : 'Not Checked In'}</div></div>
      <div class="stat-card"><div class="label">Attendance %</div><div class="value">${employee.attendance.attendancePercentage}%</div></div>
    </div>

    <div class="quick-actions">
      <a class="quick-action" href="/teacher/classes.html"><span class="icon">🏫</span><span class="label">My Classes</span></a>
      <a class="quick-action" href="/teacher/students.html"><span class="icon">👥</span><span class="label">My Students</span></a>
      <a class="quick-action" href="/teacher/attendance.html"><span class="icon">📅</span><span class="label">Attendance</span></a>
      <a class="quick-action" href="/teacher/profile.html"><span class="icon">👤</span><span class="label">My Profile</span></a>
    </div>
  `;
}
main();
