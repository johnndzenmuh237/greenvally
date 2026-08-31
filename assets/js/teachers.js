import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { renderTable } from './crud-table.js';
import { escapeHtml, qs } from './utils.js';

async function main() {
  await initPortalLayout({ portal: 'ADMIN', activeKey: 'teachers' });
  const [employees, positions, classes] = await Promise.all([api.get('/employees'), api.get('/positions'), api.get('/classes')]);
  const teacherPos = positions.find((p) => p.name === 'Teacher');
  const teachers = employees.filter((e) => e.positionId === teacherPos?.id);
  const classByTeacher = {};
  classes.forEach((c) => { if (c.classTeacherId) classByTeacher[c.classTeacherId] = c.name; });

  qs('#pageRoot').innerHTML = '<div id="tableMount"></div>';
  renderTable(qs('#tableMount'), teachers, [
    { key: 'name', label: 'Name', render: (r) => `<a href="/admin/employee-profile.html?id=${r.id}">${escapeHtml(r.firstName)} ${escapeHtml(r.lastName)}</a>` },
    { key: 'employeeId', label: 'Employee ID', render: (r) => `<span class="mono">${r.employeeId}</span>` },
    { key: 'class', label: 'Assigned Class', render: (r) => escapeHtml(classByTeacher[r.id] || 'Unassigned') },
    { key: 'phone', label: 'Phone' },
    { key: 'status', label: 'Status' },
  ]);
}
main();
