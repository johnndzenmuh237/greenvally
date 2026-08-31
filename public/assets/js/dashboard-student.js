import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { formatCurrency, statusBadge, initials, qs } from './utils.js';

async function main() {
  const profile = await initPortalLayout({ portal: 'STUDENT', activeKey: 'dashboard' });
  const student = await api.get(`/students/${profile.student.id}`);

  qs('#pageRoot').innerHTML = `
    <div class="welcome-banner">
      <h1>Welcome, ${student.firstName}!</h1>
      <p style="color:rgba(255,255,255,.85);margin:0;">Student ID: <strong class="mono">${student.studentId}</strong> · Registration: ${statusBadge(student.registrationStatus)}</p>
    </div>

    <div class="invoice-summary">
      <div class="item"><div class="text-muted">School Fees</div><div class="amt">${formatCurrency(student.financial.totalFees)}</div></div>
      <div class="item"><div class="text-muted">Paid</div><div class="amt">${formatCurrency(student.financial.totalPaid)}</div></div>
      <div class="item"><div class="text-muted">Outstanding</div><div class="amt">${formatCurrency(student.financial.outstanding)}</div></div>
    </div>

    <div class="quick-actions">
      <a class="quick-action" href="/student/fees.html"><span class="icon">💳</span><span class="label">Pay Fees</span></a>
      <a class="quick-action" href="/student/payments.html"><span class="icon">📜</span><span class="label">Payment History</span></a>
      <a class="quick-action" href="/student/receipts.html"><span class="icon">🧾</span><span class="label">Download Receipt</span></a>
      <a class="quick-action" href="/student/profile.html"><span class="icon">👤</span><span class="label">My Profile</span></a>
      <a class="quick-action" href="/student/attendance.html"><span class="icon">📅</span><span class="label">Attendance</span></a>
    </div>

    <h2 style="margin-top:32px;">Student ID Card</h2>
    <div class="id-card">
      <div class="head"><span class="mark" style="width:28px;height:28px;background:#e0a93a;color:#12203d;border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:.7rem;font-weight:800;">GV</span> Green Valley Academy</div>
      <div class="body">
        <div class="avatar" style="width:64px;height:64px;font-size:1.1rem;">${initials(student.firstName, student.lastName)}</div>
        <div>
          <strong>${student.firstName} ${student.lastName}</strong>
          <p class="mono text-muted" style="margin:2px 0;">${student.studentId}</p>
          <p class="text-muted" style="margin:0;font-size:.8rem;">Class of ${student.academicSessionId ? '2026/2027' : ''}</p>
        </div>
      </div>
    </div>
  `;
}
main();
