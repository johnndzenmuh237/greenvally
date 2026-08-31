import { initPortalLayout } from './layout.js';
import { qs } from './utils.js';

async function main() {
  await initPortalLayout({ portal: 'ADMIN', activeKey: 'reports' });
  qs('#pageRoot').innerHTML = `
    <div class="card-grid">
      <a class="feature-card" href="/admin/financial-reports.html"><div class="icon-badge">💰</div><h3>Financial Reports</h3><p class="text-muted">Fees collected, outstanding balances, payment breakdowns.</p></a>
      <a class="feature-card" href="/admin/attendance-reports.html"><div class="icon-badge">📅</div><h3>Attendance Reports</h3><p class="text-muted">Student and employee attendance summaries.</p></a>
      <a class="feature-card" href="/admin/employee-reports.html"><div class="icon-badge">👥</div><h3>Employee Reports</h3><p class="text-muted">Staff directory and position breakdowns.</p></a>
      <a class="feature-card" href="/admin/students.html"><div class="icon-badge">🎓</div><h3>Student Reports</h3><p class="text-muted">Full student directory with search and filters.</p></a>
    </div>`;
}
main();
