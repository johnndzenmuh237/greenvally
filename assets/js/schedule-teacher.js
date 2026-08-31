import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { escapeHtml, qs } from './utils.js';

async function main() {
  const profile = await initPortalLayout({ portal: 'TEACHER', activeKey: 'schedule' });
  const [employee, classes, subjects] = await Promise.all([
    api.get(`/employees/${profile.employee.id}`), api.get('/classes'), api.get('/classes/subjects/all'),
  ]);
  const myClasses = classes.filter((c) => (employee.assignedClasses || []).includes(c.id));

  qs('#pageRoot').innerHTML = myClasses.length ? `
    <div class="table-wrap"><table><thead><tr><th>Class</th><th>Subjects</th></tr></thead><tbody>
      ${myClasses.map((c) => `<tr><td>${escapeHtml(c.name)}</td><td>${subjects.map((s) => escapeHtml(s.name)).join(', ') || '—'}</td></tr>`).join('')}
    </tbody></table></div>
    <p class="text-muted" style="margin-top:12px;">Period-by-period timetabling can be added once class time-slot data is configured by the admin.</p>`
    : '<div class="empty-state">No schedule yet — you have no assigned classes.</div>';
}
main();
