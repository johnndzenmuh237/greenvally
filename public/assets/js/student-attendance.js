import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { escapeHtml, toast, qs } from './utils.js';

async function main() {
  await initPortalLayout({ portal: 'ADMIN', activeKey: 'student-attendance' });
  const classes = await api.get('/classes');
  const today = new Date().toISOString().slice(0, 10);

  qs('#pageRoot').innerHTML = `
    <div class="filters-bar">
      <select id="classSelect"><option value="">Select a class…</option>${classes.map((c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('')}</select>
      <input type="date" id="dateSelect" value="${today}" />
    </div>
    <div id="rosterMount"></div>`;

  async function loadRoster() {
    const classId = qs('#classSelect').value;
    const date = qs('#dateSelect').value;
    if (!classId) { qs('#rosterMount').innerHTML = ''; return; }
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
            <td>
              <select data-student="${s.id}">
                ${['PRESENT', 'ABSENT', 'LATE', 'LEAVE'].map((st) => `<option value="${st}" ${byStudent[s.id] === st ? 'selected' : ''}>${st}</option>`).join('')}
              </select>
            </td>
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
}

main();
