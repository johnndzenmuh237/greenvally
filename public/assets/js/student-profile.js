import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { formatCurrency, formatDate, statusBadge, escapeHtml, qs } from './utils.js';

async function main() {
  await initPortalLayout({ portal: 'ADMIN', activeKey: 'students' });
  const id = new URLSearchParams(location.search).get('id');
  if (!id) { qs('#pageRoot').innerHTML = '<div class="empty-state">No student selected.</div>'; return; }

  const s = await api.get(`/students/${id}`);
  qs('#pageRoot').innerHTML = `
    <div class="card card-pad" style="margin-bottom:20px;display:flex;gap:20px;flex-wrap:wrap;align-items:center;">
      <span class="avatar" style="width:64px;height:64px;font-size:1.3rem;">${(s.firstName || '?')[0]}${(s.lastName || '')[0] || ''}</span>
      <div style="flex:1;min-width:200px;">
        <h2 style="margin-bottom:4px;">${escapeHtml(s.firstName)} ${escapeHtml(s.lastName)}</h2>
        <div class="mono text-muted">${s.studentId}</div>
        <div style="margin-top:6px;">${statusBadge(s.registrationStatus)}</div>
      </div>
      <div>
        <button id="transferBtn" class="btn btn-outline btn-sm">Transfer Class</button>
      </div>
    </div>

    <div class="tabs">
      <button class="tab-btn is-active" data-tab="personal">Personal</button>
      <button class="tab-btn" data-tab="financial">Financial</button>
      <button class="tab-btn" data-tab="attendance">Attendance</button>
      <button class="tab-btn" data-tab="documents">Documents</button>
    </div>

    <div data-tab-panel="personal" class="card card-pad">
      <div class="form-grid">
        <p><strong>Date of birth:</strong> ${formatDate(s.dateOfBirth)}</p>
        <p><strong>Gender:</strong> ${escapeHtml(s.gender)}</p>
        <p><strong>Nationality:</strong> ${escapeHtml(s.nationality || '—')}</p>
        <p><strong>Admission date:</strong> ${formatDate(s.admissionDate)}</p>
        <p class="form-row-full"><strong>Guardian:</strong> ${escapeHtml(s.guardian?.name)} (${escapeHtml(s.guardian?.relationship || '—')}) · ${escapeHtml(s.guardian?.phone)} · ${escapeHtml(s.guardian?.email || '—')}</p>
        <p class="form-row-full"><strong>Address:</strong> ${escapeHtml(s.guardian?.address || '—')}</p>
      </div>
    </div>

    <div data-tab-panel="financial" class="card card-pad hidden">
      <div class="invoice-summary">
        <div class="item"><div class="text-muted">Total Fees</div><div class="amt">${formatCurrency(s.financial.totalFees)}</div></div>
        <div class="item"><div class="text-muted">Paid</div><div class="amt">${formatCurrency(s.financial.totalPaid)}</div></div>
        <div class="item"><div class="text-muted">Outstanding</div><div class="amt">${formatCurrency(s.financial.outstanding)}</div></div>
      </div>
      <div class="table-wrap"><table><thead><tr><th>Invoice #</th><th>Total</th><th>Paid</th><th>Balance</th><th>Status</th></tr></thead>
      <tbody>${s.financial.invoices.map((i) => `<tr><td class="mono">${i.invoiceNumber}</td><td>${formatCurrency(i.totalAmount)}</td><td>${formatCurrency(i.amountPaid)}</td><td>${formatCurrency(i.balance)}</td><td>${statusBadge(i.status)}</td></tr>`).join('') || '<tr><td colspan="5"><div class="empty-state">No invoices yet.</div></td></tr>'}</tbody></table></div>
    </div>

    <div data-tab-panel="attendance" class="card card-pad hidden">
      <div class="stat-grid" style="grid-template-columns:repeat(3,1fr);">
        <div class="stat-card"><div class="label">Days Present</div><div class="value">${s.attendance.daysPresent}</div></div>
        <div class="stat-card"><div class="label">Days Absent</div><div class="value">${s.attendance.daysAbsent}</div></div>
        <div class="stat-card"><div class="label">Attendance %</div><div class="value">${s.attendance.attendancePercentage}%</div></div>
      </div>
    </div>

    <div data-tab-panel="documents" class="card card-pad hidden">
      ${(s.documents || []).length ? `<ul>${s.documents.map((d) => `<li><a href="${d.url}" target="_blank" rel="noopener">${escapeHtml(d.name)}</a></li>`).join('')}</ul>` : '<div class="empty-state">No documents uploaded.</div>'}
    </div>
  `;

  document.querySelectorAll('.tab-btn').forEach((btn) => btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    document.querySelectorAll('[data-tab-panel]').forEach((p) => p.classList.add('hidden'));
    document.querySelector(`[data-tab-panel="${btn.dataset.tab}"]`).classList.remove('hidden');
  }));

  qs('#transferBtn').addEventListener('click', async () => {
    const classes = await api.get('/classes');
    const options = classes.map((c) => `${c.id}::${c.name}`).join('\n');
    const choice = prompt(`Enter target class ID:\n${classes.map((c) => `${c.id} = ${c.name}`).join('\n')}`);
    if (!choice) return;
    await api.patch(`/students/${id}/class`, { classId: choice.trim() });
    location.reload();
  });
}

main();
