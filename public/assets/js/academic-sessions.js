import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { renderTable, openFormModal } from './crud-table.js';
import { formatDate, toast, qs } from './utils.js';

async function load() {
  const sessions = await api.get('/classes/sessions/all');
  renderTable(qs('#tableMount'), sessions, [
    { key: 'name', label: 'Session' },
    { key: 'startDate', label: 'Start', render: (r) => formatDate(r.startDate) },
    { key: 'endDate', label: 'End', render: (r) => formatDate(r.endDate) },
    { key: 'status', label: 'Status' },
  ]);
}

async function main() {
  await initPortalLayout({ portal: 'ADMIN', activeKey: 'academic-sessions' });
  qs('#pageActions').innerHTML = `<button id="addBtn" class="btn btn-primary">Add Session</button>`;
  qs('#pageRoot').innerHTML = '<div id="tableMount"></div>';
  await load();
  qs('#addBtn').addEventListener('click', () => openFormModal({
    title: 'Add Academic Session',
    fields: [
      { name: 'name', label: 'Name (e.g. 2027/2028)', required: true },
      { name: 'startDate', label: 'Start Date', type: 'date', required: true },
      { name: 'endDate', label: 'End Date', type: 'date', required: true },
    ],
    onSubmit: async (v) => { await api.post('/classes/sessions', v); toast('Session created.', 'success'); load(); },
  }));
}
main();
