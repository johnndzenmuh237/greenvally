import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { renderTable } from './crud-table.js';
import { statusBadge, escapeHtml, qs } from './utils.js';

async function main() {
  const profile = await initPortalLayout({ portal: 'TEACHER', activeKey: 'students' });
  const [employee, classes] = await Promise.all([api.get(`/employees/${profile.employee.id}`), api.get('/classes')]);
  const classById = Object.fromEntries(classes.map((c) => [c.id, c.name]));
  const assigned = employee.assignedClasses || [];

  const allStudents = await Promise.all(assigned.map((cid) => api.get(`/students?classId=${cid}`)));
  const students = allStudents.flat();

  qs('#pageRoot').innerHTML = '<div id="tableMount"></div>';
  renderTable(qs('#tableMount'), students, [
    { key: 'name', label: 'Name', render: (r) => `${escapeHtml(r.firstName)} ${escapeHtml(r.lastName)}` },
    { key: 'studentId', label: 'Student ID', render: (r) => `<span class="mono">${r.studentId}</span>` },
    { key: 'classId', label: 'Class', render: (r) => escapeHtml(classById[r.classId] || '—') },
    { key: 'registrationStatus', label: 'Status', render: (r) => statusBadge(r.registrationStatus) },
  ], { emptyMessage: 'No students in your assigned classes yet.' });
}
main();
