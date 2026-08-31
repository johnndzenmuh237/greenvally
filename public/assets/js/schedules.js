import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { renderTable } from './crud-table.js';
import { escapeHtml, qs } from './utils.js';

async function main() {
  await initPortalLayout({ portal: 'ADMIN', activeKey: 'schedules' });
  const [classes, employees, subjects] = await Promise.all([api.get('/classes'), api.get('/employees'), api.get('/classes/subjects/all')]);
  const empById = Object.fromEntries(employees.map((e) => [e.id, `${e.firstName} ${e.lastName}`]));

  qs('#pageRoot').innerHTML = `
    <p class="text-muted">Class ↔ teacher assignments. Subject-level timetabling can be layered on top of this once period/time-slot data is added.</p>
    <div id="tableMount"></div>`;
  renderTable(qs('#tableMount'), classes, [
    { key: 'name', label: 'Class' },
    { key: 'classTeacherId', label: 'Class Teacher', render: (r) => escapeHtml(empById[r.classTeacherId] || 'Unassigned') },
    { key: 'subjects', label: 'Subjects Offered', render: () => subjects.map((s) => escapeHtml(s.name)).join(', ') || '—' },
  ]);
}
main();
