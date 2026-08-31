import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { renderTable, filterRows } from './crud-table.js';
import { statusBadge, debounce, qs, escapeHtml } from './utils.js';

async function main() {
  await initPortalLayout({ portal: 'ADMIN', activeKey: 'students' });

  const [students, classes] = await Promise.all([api.get('/students'), api.get('/classes')]);
  const classById = Object.fromEntries(classes.map((c) => [c.id, c.name]));
  let filtered = students;

  qs('#pageActions').innerHTML = `<a href="/admin/student-applications.html" class="btn btn-primary">Review Applications</a>`;

  qs('#pageRoot').innerHTML = `
    <div class="filters-bar">
      <div class="search-input-wrap"><input type="search" id="q" placeholder="Search name, ID or phone…" /></div>
      <select id="classFilter"><option value="">All classes</option>${classes.map((c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('')}</select>
      <select id="statusFilter">
        <option value="">All statuses</option>
        ${['PENDING', 'REGISTERED', 'ACTIVE', 'SUSPENDED', 'GRADUATED', 'WITHDRAWN'].map((s) => `<option value="${s}">${s}</option>`).join('')}
      </select>
    </div>
    <div id="tableMount"></div>`;

  const mount = qs('#tableMount');
  const columns = [
    { key: 'photo', label: '', render: (r) => `<span class="avatar">${(r.firstName || '?')[0]}${(r.lastName || '')[0] || ''}</span>` },
    { key: 'name', label: 'Name', render: (r) => `<a href="/admin/student-profile.html?id=${r.id}">${escapeHtml(r.firstName)} ${escapeHtml(r.lastName)}</a>` },
    { key: 'studentId', label: 'Student ID', render: (r) => `<span class="mono">${r.studentId}</span>` },
    { key: 'classId', label: 'Class', render: (r) => escapeHtml(classById[r.classId] || '—') },
    { key: 'gender', label: 'Gender' },
    { key: 'registrationStatus', label: 'Status', render: (r) => statusBadge(r.registrationStatus) },
  ];
  const table = renderTable(mount, filtered, columns);

  function applyFilters() {
    let rows = students;
    const cls = qs('#classFilter').value;
    const status = qs('#statusFilter').value;
    if (cls) rows = rows.filter((r) => r.classId === cls);
    if (status) rows = rows.filter((r) => r.registrationStatus === status);
    rows = filterRows(rows, qs('#q').value, ['firstName', 'lastName', 'studentId']);
    table.redraw(rows);
  }

  qs('#q').addEventListener('input', debounce(applyFilters, 250));
  qs('#classFilter').addEventListener('change', applyFilters);
  qs('#statusFilter').addEventListener('change', applyFilters);
}

main();
