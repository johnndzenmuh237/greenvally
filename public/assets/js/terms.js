import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { renderTable, openFormModal } from './crud-table.js';
import { formatDate, escapeHtml, toast, qs } from './utils.js';

async function load(sessions) {
  const sessById = Object.fromEntries(sessions.map((s) => [s.id, s.name]));
  const terms = await api.get('/classes/terms/all');
  renderTable(qs('#tableMount'), terms, [
    { key: 'name', label: 'Term' },
    { key: 'sessionId', label: 'Session', render: (r) => escapeHtml(sessById[r.sessionId] || '—') },
    { key: 'startDate', label: 'Start', render: (r) => formatDate(r.startDate) },
    { key: 'endDate', label: 'End', render: (r) => formatDate(r.endDate) },
  ]);
}

async function main() {
  await initPortalLayout({ portal: 'ADMIN', activeKey: 'terms' });
  const sessions = await api.get('/classes/sessions/all');
  qs('#pageActions').innerHTML = `<button id="addBtn" class="btn btn-primary">Add Term</button>`;
  qs('#pageRoot').innerHTML = '<div id="tableMount"></div>';
  await load(sessions);
  qs('#addBtn').addEventListener('click', () => openFormModal({
    title: 'Add Term',
    fields: [
      { name: 'sessionId', label: 'Academic Session', type: 'select', required: true, options: sessions.map((s) => ({ value: s.id, label: s.name })) },
      { name: 'name', label: 'Term name (e.g. Term 2)', required: true },
      { name: 'startDate', label: 'Start Date', type: 'date' },
      { name: 'endDate', label: 'End Date', type: 'date' },
    ],
    onSubmit: async (v) => { await api.post('/classes/terms', v); toast('Term created.', 'success'); load(sessions); },
  }));
}
main();
