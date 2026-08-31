import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { renderTable } from './crud-table.js';
import { formatCurrency, formatDateTime, qs } from './utils.js';

async function main() {
  const profile = await initPortalLayout({ portal: 'STUDENT', activeKey: 'payments' });
  const payments = await api.get(`/payments?studentId=${profile.student.id}`);
  qs('#pageRoot').innerHTML = '<div id="tableMount"></div>';
  renderTable(qs('#tableMount'), payments, [
    { key: 'receiptNumber', label: 'Receipt #', render: (r) => `<span class="mono">${r.receiptNumber}</span>` },
    { key: 'amount', label: 'Amount', render: (r) => formatCurrency(r.amount) },
    { key: 'paymentMethod', label: 'Method' },
    { key: 'paidAt', label: 'Date', render: (r) => formatDateTime(r.paidAt) },
    { key: 'actions', label: '', render: (r) => `<a class="btn btn-sm btn-outline" href="${window.SMS_CONFIG.API_BASE_URL}/payments/${r.id}/receipt" target="_blank">Receipt</a>` },
  ], { emptyMessage: 'No payments made yet.' });
}
main();
