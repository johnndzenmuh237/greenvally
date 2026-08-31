import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { formatCurrency, qs } from './utils.js';

async function main() {
  const profile = await initPortalLayout({ portal: 'ADMIN', activeKey: 'dashboard' });
  qs('#welcomeName') && (qs('#welcomeName').textContent = profile.name || profile.email);

  const grid = qs('#statGrid');
  grid.innerHTML = '<div class="spinner"></div>';

  try {
    const d = await api.get('/dashboard');
    grid.innerHTML = `
      ${statCard('Students', d.students.total)}
      ${statCard('Registered', d.students.registered)}
      ${statCard('Pending Applications', d.students.pendingApplications)}
      ${statCard('Fees Collected', formatCurrency(d.finance.feesCollected))}
      ${statCard('Outstanding', formatCurrency(d.finance.outstanding))}
      ${statCard('Fully Paid Students', d.finance.fullyPaidStudents)}
      ${statCard('Partially Paid', d.finance.partiallyPaidStudents)}
      ${statCard('Unpaid Students', d.finance.unpaidStudents)}
      ${statCard('Employees', d.employees.total)}
      ${statCard('Present Today', d.employees.presentToday)}
      ${statCard('Absent Today', d.employees.absentToday)}
      ${statCard('Late Today', d.employees.lateToday)}
      ${statCard('Payroll This Month', formatCurrency(d.payroll.thisMonth))}
    `;
  } catch {
    grid.innerHTML = '<div class="empty-state">Could not load dashboard data.</div>';
  }
}

function statCard(label, value) {
  return `<div class="stat-card"><div class="label">${label}</div><div class="value">${value}</div></div>`;
}

main();
