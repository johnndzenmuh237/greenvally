import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { renderTable } from './crud-table.js';
import { formatCurrency, statusBadge, qs } from './utils.js';

async function main() {
  await initPortalLayout({ portal: 'ADMIN', activeKey: 'outstanding-fees' });
  const invoices = await api.get('/fees/invoices/outstanding');
  qs('#pageRoot').innerHTML = '<div id="tableMount"></div>';
  renderTable(qs('#tableMount'), invoices, [
    { key: 'invoiceNumber', label: 'Invoice #', render: (r) => `<span class="mono">${r.invoiceNumber}</span>` },
    { key: 'totalAmount', label: 'Total', render: (r) => formatCurrency(r.totalAmount) },
    { key: 'amountPaid', label: 'Paid', render: (r) => formatCurrency(r.amountPaid) },
    { key: 'balance', label: 'Outstanding', render: (r) => formatCurrency(r.balance) },
    { key: 'status', label: 'Status', render: (r) => statusBadge(r.status) },
    { key: 'actions', label: '', render: (r) => `<a class="btn btn-sm btn-outline" href="/admin/student-profile.html?id=${r.studentId}">View Student</a>` },
  ], { emptyMessage: 'No outstanding balances — everyone is fully paid.' });
}
main();
