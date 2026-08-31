import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { formatCurrency, formatDateTime, statusBadge, escapeHtml, qs } from './utils.js';

async function main() {
  await initPortalLayout({ portal: 'ADMIN', activeKey: 'installments' });
  const [invoices, payments] = await Promise.all([api.get('/fees/invoices'), api.get('/payments')]);
  const paymentsByInvoice = {};
  payments.forEach((p) => { (paymentsByInvoice[p.invoiceId] = paymentsByInvoice[p.invoiceId] || []).push(p); });
  const multiInstallment = invoices.filter((i) => (paymentsByInvoice[i.id] || []).length > 1);

  qs('#pageRoot').innerHTML = multiInstallment.length
    ? multiInstallment.map((inv) => `
      <div class="card card-pad" style="margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <div><span class="mono">${inv.invoiceNumber}</span> — Total ${formatCurrency(inv.totalAmount)}</div>
          ${statusBadge(inv.status)}
        </div>
        <ul class="installment-list">
          ${(paymentsByInvoice[inv.id] || []).map((p) => `<li>${formatCurrency(p.amount)} — ${escapeHtml(p.paymentMethod)} — ${formatDateTime(p.paidAt)} <span class="mono text-muted">(${p.receiptNumber})</span></li>`).join('')}
        </ul>
      </div>`).join('')
    : '<div class="empty-state">No multi-installment invoices yet.</div>';
}
main();
