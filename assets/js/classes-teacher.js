import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { escapeHtml, qs } from './utils.js';

async function main() {
  const profile = await initPortalLayout({ portal: 'TEACHER', activeKey: 'classes' });
  const [employee, classes, students] = await Promise.all([
    api.get(`/employees/${profile.employee.id}`),
    api.get('/classes'),
    api.get('/students'),
  ]);
  const myClasses = classes.filter((c) => (employee.assignedClasses || []).includes(c.id));

  qs('#pageRoot').innerHTML = myClasses.length ? `<div class="img-grid">${myClasses.map((c) => `
    <div class="feature-card">
      <div class="icon-badge">🏫</div>
      <h3>${escapeHtml(c.name)}</h3>
      <p class="text-muted">${students.filter((s) => s.classId === c.id).length} students</p>
      <a class="btn btn-outline btn-sm" href="/teacher/students.html">View Students</a>
    </div>`).join('')}</div>` : '<div class="empty-state">No classes assigned yet.</div>';
}
main();
