import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { formatCurrency, formatDateTime, qs } from './utils.js';

async function main() {
  const profile = await initPortalLayout({ portal: 'STUDENT', activeKey: 'receipts' });
  const payments = await api.get(`/payments?studentId=${profile.student.id}`);

  qs('#pageRoot').innerHTML = payments.length ? payments.map((p) => `
    <div class="card card-pad" style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
      <div>
        <div class="mono">${p.receiptNumber}</div>
        <div class="text-muted" style="font-size:.82rem;">${formatDateTime(p.paidAt)} · ${formatCurrency(p.amount)}</div>
      </div>
      <a class="btn btn-primary btn-sm" href="${window.SMS_CONFIG.API_BASE_URL}/payments/${p.id}/receipt" target="_blank">View / Print</a>
    </div>`).join('') : '<div class="empty-state">No receipts yet — make a payment to generate one.</div>';
}
main();
