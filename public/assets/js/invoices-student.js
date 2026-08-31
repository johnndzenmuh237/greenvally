import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { renderTable } from './crud-table.js';
import { formatCurrency, statusBadge, qs } from './utils.js';

async function main() {
  const profile = await initPortalLayout({ portal: 'STUDENT', activeKey: 'invoices' });
  const invoices = await api.get(`/fees/invoices?studentId=${profile.student.id}`);
  qs('#pageRoot').innerHTML = '<div id="tableMount"></div>';
  renderTable(qs('#tableMount'), invoices, [
    { key: 'invoiceNumber', label: 'Invoice #', render: (r) => `<span class="mono">${r.invoiceNumber}</span>` },
    { key: 'totalAmount', label: 'Total', render: (r) => formatCurrency(r.totalAmount) },
    { key: 'amountPaid', label: 'Paid', render: (r) => formatCurrency(r.amountPaid) },
    { key: 'balance', label: 'Balance', render: (r) => formatCurrency(r.balance) },
    { key: 'status', label: 'Status', render: (r) => statusBadge(r.status) },
  ]);
}
main();
