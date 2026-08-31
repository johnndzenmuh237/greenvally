import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { renderTable } from './crud-table.js';
import { formatDateTime, escapeHtml, qs } from './utils.js';

async function main() {
  await initPortalLayout({ portal: 'ADMIN', activeKey: 'audit-logs' });
  const logs = await api.get('/audit-logs');
  qs('#pageRoot').innerHTML = '<div id="tableMount"></div>';
  renderTable(qs('#tableMount'), logs, [
    { key: 'timestamp', label: 'When', render: (r) => formatDateTime(r.timestamp) },
    { key: 'userName', label: 'User', render: (r) => `${escapeHtml(r.userName)} <span class="text-muted">(${r.userRole})</span>` },
    { key: 'action', label: 'Action' },
    { key: 'entity', label: 'Entity' },
    { key: 'entityId', label: 'Entity ID', render: (r) => `<span class="mono" style="font-size:.78rem;">${r.entityId || '—'}</span>` },
  ], { pageSize: 25 });
}
main();
