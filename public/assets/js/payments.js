import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { renderTable, openFormModal } from './crud-table.js';
import { formatCurrency, formatDateTime, toast, qs } from './utils.js';

async function load() {
  const payments = await api.get('/payments');
  renderTable(qs('#tableMount'), payments, [
    { key: 'receiptNumber', label: 'Receipt #', render: (r) => `<span class="mono">${r.receiptNumber}</span>` },
    { key: 'amount', label: 'Amount', render: (r) => formatCurrency(r.amount) },
    { key: 'paymentMethod', label: 'Method' },
    { key: 'transactionReference', label: 'Reference', render: (r) => `<span class="mono" style="font-size:.78rem;">${r.transactionReference}</span>` },
    { key: 'paidAt', label: 'Date', render: (r) => formatDateTime(r.paidAt) },
    { key: 'actions', label: '', render: (r) => `<a class="btn btn-sm btn-outline" href="${(window.SMS_CONFIG.API_BASE_URL)}/payments/${r.id}/receipt" target="_blank">Receipt</a>` },
  ]);
}

async function main() {
  await initPortalLayout({ portal: 'ADMIN', activeKey: 'payments' });
  qs('#pageActions').innerHTML = `<button id="addBtn" class="btn btn-primary">Record Manual Payment</button>`;
  qs('#pageRoot').innerHTML = '<div id="tableMount"></div>';
  await load();

  qs('#addBtn').addEventListener('click', () => openFormModal({
    title: 'Record Manual Payment (Cash / Bank Transfer)',
    fields: [
      { name: 'invoiceId', label: 'Invoice ID', required: true, full: true },
      { name: 'amount', label: 'Amount (FCFA)', type: 'number', required: true, min: 1 },
      { name: 'paymentMethod', label: 'Method', type: 'select', required: true, options: [{ value: 'CASH', label: 'Cash' }, { value: 'BANK_TRANSFER', label: 'Bank Transfer' }] },
      { name: 'transactionReference', label: 'Reference (optional)' },
    ],
    onSubmit: async (v) => { await api.post('/payments/manual', { ...v, amount: Number(v.amount) }); toast('Payment recorded.', 'success'); load(); },
  }));
}
main();
