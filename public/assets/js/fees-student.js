import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { formatCurrency, statusBadge, toast, qs } from './utils.js';

async function main() {
  const profile = await initPortalLayout({ portal: 'STUDENT', activeKey: 'fees' });
  await renderInvoices(profile.student.id);
}

async function renderInvoices(studentId) {
  const invoices = await api.get(`/fees/invoices?studentId=${studentId}`);
  qs('#pageRoot').innerHTML = invoices.length
    ? invoices.map((inv) => `
      <div class="card card-pad" style="margin-bottom:16px;">
        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;">
          <div><span class="mono">${inv.invoiceNumber}</span></div>
          ${statusBadge(inv.status)}
        </div>
        <div class="invoice-summary">
          <div class="item"><div class="text-muted">Total</div><div class="amt">${formatCurrency(inv.totalAmount)}</div></div>
          <div class="item"><div class="text-muted">Paid</div><div class="amt">${formatCurrency(inv.amountPaid)}</div></div>
          <div class="item"><div class="text-muted">Balance</div><div class="amt">${formatCurrency(inv.balance)}</div></div>
        </div>
        ${inv.balance > 0 ? `<button class="btn btn-accent btn-block" data-pay="${inv.id}" data-balance="${inv.balance}">Pay Now (Mobile Money)</button>` : '<p class="text-muted" style="text-align:center;">This invoice is fully paid. Thank you!</p>'}
      </div>`).join('')
    : '<div class="empty-state">No invoices yet.</div>';

  qs('#pageRoot').querySelectorAll('[data-pay]').forEach((btn) => btn.addEventListener('click', () => openPayModal(btn.dataset.pay, Number(btn.dataset.balance), studentId)));
}

function openPayModal(invoiceId, balance, studentId) {
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML = `
    <div class="modal">
      <div class="modal-head"><h3>Pay School Fees</h3><button class="btn btn-ghost btn-sm" data-close>&times;</button></div>
      <p class="text-muted">Outstanding balance: <strong>${formatCurrency(balance)}</strong></p>
      <form id="payForm">
        <div class="field"><label>Amount to pay (FCFA)</label><input name="amount" type="number" min="1" max="${balance}" value="${balance}" required /></div>
        <div class="field"><label>Mobile Money number</label><input name="phone" placeholder="+237 6XX XXX XXX" required /></div>
        <button type="submit" class="btn btn-accent btn-block">Send Payment Prompt</button>
      </form>
      <div id="payStatus" class="text-muted" style="margin-top:14px;text-align:center;"></div>
    </div>`;
  document.body.appendChild(backdrop);
  const close = () => backdrop.remove();
  backdrop.querySelector('[data-close]').addEventListener('click', close);
  backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });

  backdrop.querySelector('#payForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(e.target).entries());
    const statusEl = backdrop.querySelector('#payStatus');
    e.target.querySelector('button').disabled = true;
    statusEl.textContent = 'Sending payment prompt to your phone…';

    try {
      const initiation = await api.post('/payments/create', { invoiceId, amount: Number(fd.amount), phone: fd.phone });
      statusEl.textContent = 'Approve the prompt on your phone now. Waiting for confirmation…';
      pollForSuccess(initiation.campayReference, invoiceId, statusEl, close, studentId);
    } catch {
      statusEl.textContent = 'Could not start the payment. Please try again.';
      e.target.querySelector('button').disabled = false;
    }
  });
}

async function pollForSuccess(campayReference, invoiceId, statusEl, close, studentId) {
  const maxAttempts = 24; // ~2 minutes at 5s intervals
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    await new Promise((r) => setTimeout(r, 5000));
    try {
      const result = await api.get(`/payments/verify/${campayReference}?invoiceId=${invoiceId}`);
      if (result.status === 'SUCCESSFUL') {
        statusEl.textContent = '✅ Payment confirmed! Updating your balance…';
        toast('Payment successful!', 'success');
        setTimeout(() => { close(); renderInvoices(studentId); }, 1200);
        return;
      }
      if (result.status === 'FAILED') {
        statusEl.textContent = '❌ Payment failed or was declined. Please try again.';
        return;
      }
    } catch { /* keep polling */ }
  }
  statusEl.textContent = 'Still waiting for confirmation — you can close this and check Payment History shortly.';
}

main();
