import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { renderTable, openFormModal } from './crud-table.js';
import { toast, qs } from './utils.js';

async function load() {
  const subjects = await api.get('/classes/subjects/all');
  renderTable(qs('#tableMount'), subjects, [{ key: 'name', label: 'Subject' }]);
}

async function main() {
  await initPortalLayout({ portal: 'ADMIN', activeKey: 'subjects' });
  qs('#pageActions').innerHTML = `<button id="addBtn" class="btn btn-primary">Add Subject</button>`;
  qs('#pageRoot').innerHTML = '<div id="tableMount"></div>';
  await load();
  qs('#addBtn').addEventListener('click', () => openFormModal({
    title: 'Add Subject', fields: [{ name: 'name', label: 'Subject name', required: true }],
    onSubmit: async (v) => { await api.post('/classes/subjects', v); toast('Subject created.', 'success'); load(); },
  }));
}
main();
