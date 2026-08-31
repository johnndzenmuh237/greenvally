import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { renderTable, openFormModal } from './crud-table.js';
import { toast, qs } from './utils.js';

async function load() {
  const departments = await api.get('/positions/departments/all');
  renderTable(qs('#tableMount'), departments, [{ key: 'name', label: 'Department' }]);
}

async function main() {
  await initPortalLayout({ portal: 'ADMIN', activeKey: 'departments' });
  qs('#pageActions').innerHTML = `<button id="addBtn" class="btn btn-primary">Add Department</button>`;
  qs('#pageRoot').innerHTML = '<div id="tableMount"></div>';
  await load();
  qs('#addBtn').addEventListener('click', () => openFormModal({
    title: 'Add Department', fields: [{ name: 'name', label: 'Department name', required: true }],
    onSubmit: async (v) => { await api.post('/positions/departments', v); toast('Department created.', 'success'); load(); },
  }));
}
main();
