import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { escapeHtml, toast, qs } from './utils.js';

async function main() {
  const profile = await initPortalLayout({ portal: 'TEACHER', activeKey: 'attendance' });
  const employee = await api.get(`/employees/${profile.employee.id}`);
  const today = new Date().toISOString().slice(0, 10);
  const todayRec = (await api.get(`/attendance/employee?employeeId=${employee.id}&date=${today}`))[0];

  qs('#pageRoot').innerHTML = `
    <div class="card card-pad" style="max-width:420px;margin-bottom:24px;">
      <h3>Today's Attendance</h3>
      <p class="text-muted">Status: ${todayRec ? todayRec.status : 'Not checked in'}</p>
      <div style="display:flex;gap:10px;">
        <button id="checkInBtn" class="btn btn-primary" ${todayRec?.checkIn ? 'disabled' : ''}>Check In</button>
        <button id="checkOutBtn" class="btn btn-outline" ${!todayRec?.checkIn || todayRec?.checkOut ? 'disabled' : ''}>Check Out</button>
      </div>
    </div>

    <h3>Mark Class Attendance</h3>
    <div id="classAttendanceMount"></div>`;

  qs('#checkInBtn').addEventListener('click', async () => {
    try { await api.post('/attendance/employee/check-in', {}); toast('Checked in.', 'success'); main(); } catch { /* handled */ }
  });
  qs('#checkOutBtn').addEventListener('click', async () => {
    try { await api.post('/attendance/employee/check-out', {}); toast('Checked out.', 'success'); main(); } catch { /* handled */ }
  });

  const classes = await api.get('/classes');
  const myClasses = classes.filter((c) => (employee.assignedClasses || []).includes(c.id));

  if (!myClasses.length) {
    qs('#classAttendanceMount').innerHTML = '<div class="empty-state">No classes assigned yet.</div>';
    return;
  }

  qs('#classAttendanceMount').innerHTML = `
    <div class="filters-bar">
      <select id="classSelect">${myClasses.map((c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('')}</select>
      <input type="date" id="dateSelect" value="${today}" />
    </div>
    <div id="rosterMount"></div>`;

  async function loadRoster() {
    const classId = qs('#classSelect').value;
    const date = qs('#dateSelect').value;
    const [students, existing] = await Promise.all([
      api.get(`/students?classId=${classId}`),
      api.get(`/attendance/student?classId=${classId}&date=${date}`),
    ]);
    const byStudent = Object.fromEntries(existing.map((e) => [e.studentId, e.status]));

    qs('#rosterMount').innerHTML = `
      <div class="table-wrap"><table><thead><tr><th>Student</th><th>ID</th><th>Status</th></tr></thead><tbody>
        ${students.map((s) => `
          <tr>
            <td>${escapeHtml(s.firstName)} ${escapeHtml(s.lastName)}</td>
            <td class="mono">${s.studentId}</td>
            <td><select data-student="${s.id}">${['PRESENT', 'ABSENT', 'LATE', 'LEAVE'].map((st) => `<option value="${st}" ${byStudent[s.id] === st ? 'selected' : ''}>${st}</option>`).join('')}</select></td>
          </tr>`).join('')}
      </tbody></table></div>
      <button id="saveAttendance" class="btn btn-primary" style="margin-top:14px;">Save Attendance</button>`;

    qs('#saveAttendance').addEventListener('click', async () => {
      const rows = Array.from(document.querySelectorAll('[data-student]'));
      await Promise.all(rows.map((sel) => api.post('/attendance/student/mark', { studentId: sel.dataset.student, classId, date, status: sel.value })));
      toast('Attendance saved.', 'success');
    });
  }

  qs('#classSelect').addEventListener('change', loadRoster);
  qs('#dateSelect').addEventListener('change', loadRoster);
  await loadRoster();
}
main();
