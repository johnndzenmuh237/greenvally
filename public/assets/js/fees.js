import { initPortalLayout } from './layout.js';
import { qs } from './utils.js';

async function main() {
  await initPortalLayout({ portal: 'ADMIN', activeKey: 'fee-structures' });
  qs('#pageRoot').innerHTML = `
    <div class="card-grid">
      <a class="feature-card" href="/admin/fee-structures.html"><div class="icon-badge">🏗️</div><h3>Fee Structures</h3><p class="text-muted">Configure tuition and other fees per class/session.</p></a>
      <a class="feature-card" href="/admin/invoices.html"><div class="icon-badge">🧾</div><h3>Invoices</h3><p class="text-muted">All generated student invoices.</p></a>
      <a class="feature-card" href="/admin/payments.html"><div class="icon-badge">💳</div><h3>Payments</h3><p class="text-muted">Recorded and verified payments.</p></a>
      <a class="feature-card" href="/admin/outstanding-fees.html"><div class="icon-badge">⚠️</div><h3>Outstanding Fees</h3><p class="text-muted">Students with an unpaid balance.</p></a>
      <a class="feature-card" href="/admin/installments.html"><div class="icon-badge">📊</div><h3>Installments</h3><p class="text-muted">Multi-part payment tracking.</p></a>
      <a class="feature-card" href="/admin/financial-reports.html"><div class="icon-badge">📈</div><h3>Financial Reports</h3><p class="text-muted">Full financial breakdowns and CSV export.</p></a>
    </div>`;
}
main();
