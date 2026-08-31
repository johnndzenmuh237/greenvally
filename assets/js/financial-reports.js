import { initPortalLayout } from './layout.js';
import { renderTable } from './crud-table.js';
import { api } from './api.js';
import { formatCurrency, statusBadge, qs } from './utils.js';

async function main() {
  await initPortalLayout({ portal: 'ADMIN', activeKey: 'financial-reports' });
  qs('#pageActions').innerHTML = `<a class="btn btn-outline" href="${window.SMS_CONFIG.API_BASE_URL}/reports/financial?format=csv" target="_blank">Export CSV</a>`;
  qs('#pageRoot').innerHTML = '<div id="tableMount"></div>';
  const rows = await api.get('/reports/financial');
  renderTable(qs('#tableMount'), rows, [
    { key: 'invoiceNumber', label: 'Invoice #', render: (r) => `<span class="mono">${r.invoiceNumber}</span>` },
    { key: 'totalAmount', label: 'Total', render: (r) => formatCurrency(r.totalAmount) },
    { key: 'amountPaid', label: 'Paid', render: (r) => formatCurrency(r.amountPaid) },
    { key: 'balance', label: 'Balance', render: (r) => formatCurrency(r.balance) },
    { key: 'status', label: 'Status', render: (r) => statusBadge(r.status) },
  ]);
}
main();
