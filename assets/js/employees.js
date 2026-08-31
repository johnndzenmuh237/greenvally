import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { renderTable, openFormModal } from './crud-table.js';
import { escapeHtml, toast, debounce, qs } from './utils.js';

let positions = [];
let departments = [];

async function load() {
  const employees = await api.get('/employees');
  const posById = Object.fromEntries(positions.map((p) => [p.id, p.name]));
  renderTable(qs('#tableMount'), employees, [
    { key: 'name', label: 'Name', render: (r) => `<a href="/admin/employee-profile.html?id=${r.id}">${escapeHtml(r.firstName)} ${escapeHtml(r.lastName)}</a>` },
    { key: 'employeeId', label: 'Employee ID', render: (r) => `<span class="mono">${r.employeeId}</span>` },
    { key: 'positionId', label: 'Position', render: (r) => escapeHtml(posById[r.positionId] || '—') },
    { key: 'applicationSource', label: 'Source' },
    { key: 'status', label: 'Status' },
  ]);
  return employees;
}

async function main() {
  await initPortalLayout({ portal: 'ADMIN', activeKey: 'employees' });
  [positions, departments] = await Promise.all([api.get('/positions'), api.get('/positions/departments/all')]);
  qs('#pageActions').innerHTML = `<button id="addBtn" class="btn btn-primary">Add Employee</button>`;
  qs('#pageRoot').innerHTML = `
    <div class="filters-bar"><div class="search-input-wrap"><input type="search" id="q" placeholder="Search name or ID…" /></div></div>
    <div id="tableMount"></div>`;
  const all = await load();

  qs('#q').addEventListener('input', debounce(async () => {
    const q = qs('#q').value.toLowerCase();
    const filtered = all.filter((e) => `${e.firstName} ${e.lastName} ${e.employeeId}`.toLowerCase().includes(q));
    const posById = Object.fromEntries(positions.map((p) => [p.id, p.name]));
    renderTable(qs('#tableMount'), filtered, [
      { key: 'name', label: 'Name', render: (r) => `<a href="/admin/employee-profile.html?id=${r.id}">${r.firstName} ${r.lastName}</a>` },
      { key: 'employeeId', label: 'Employee ID', render: (r) => `<span class="mono">${r.employeeId}</span>` },
      { key: 'positionId', label: 'Position', render: (r) => escapeHtml(posById[r.positionId] || '—') },
      { key: 'status', label: 'Status' },
    ]);
  }, 250));

  qs('#addBtn').addEventListener('click', () => openFormModal({
    title: 'Add Employee (Manual)',
    fields: [
      { name: 'firstName', label: 'First name', required: true },
      { name: 'lastName', label: 'Last name', required: true },
      { name: 'phone', label: 'Phone', required: true },
      { name: 'email', label: 'Email' },
      { name: 'positionId', label: 'Position', type: 'select', required: true, options: positions.map((p) => ({ value: p.id, label: p.name })) },
      { name: 'departmentId', label: 'Department', type: 'select', options: departments.map((d) => ({ value: d.id, label: d.name })) },
      { name: 'basicSalary', label: 'Basic Salary (FCFA)', type: 'number' },
    ],
    onSubmit: async (v) => { await api.post('/employees', { ...v, basicSalary: Number(v.basicSalary) || undefined }); toast('Employee created.', 'success'); load(); },
  }));
}
main();
