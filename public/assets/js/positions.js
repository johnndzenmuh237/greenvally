import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { renderTable, openFormModal } from './crud-table.js';
import { formatCurrency, escapeHtml, toast, qs } from './utils.js';

async function load(departments) {
  const positions = await api.get('/positions');
  const deptById = Object.fromEntries(departments.map((d) => [d.id, d.name]));
  renderTable(qs('#tableMount'), positions, [
    { key: 'name', label: 'Position' },
    { key: 'departmentId', label: 'Department', render: (r) => escapeHtml(deptById[r.departmentId] || '—') },
    { key: 'defaultSalary', label: 'Default Salary', render: (r) => formatCurrency(r.defaultSalary) },
    { key: 'employeeCount', label: 'Employees' },
    { key: 'status', label: 'Status' },
  ]);
}

async function main() {
  await initPortalLayout({ portal: 'ADMIN', activeKey: 'positions' });
  const departments = await api.get('/positions/departments/all');
  qs('#pageActions').innerHTML = `<button id="addBtn" class="btn btn-primary">Add Position</button>`;
  qs('#pageRoot').innerHTML = '<div id="tableMount"></div>';
  await load(departments);

  qs('#addBtn').addEventListener('click', () => openFormModal({
    title: 'Add Position',
    fields: [
      { name: 'name', label: 'Position name', required: true },
      { name: 'departmentId', label: 'Department', type: 'select', options: departments.map((d) => ({ value: d.id, label: d.name })) },
      { name: 'defaultSalary', label: 'Default Salary (FCFA)', type: 'number' },
      { name: 'description', label: 'Description', type: 'textarea', full: true },
    ],
    onSubmit: async (v) => { await api.post('/positions', { ...v, defaultSalary: Number(v.defaultSalary) || 0 }); toast('Position created.', 'success'); load(departments); },
  }));
}
main();
