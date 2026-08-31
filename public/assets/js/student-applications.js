import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { renderTable } from './crud-table.js';
import { statusBadge, formatDateTime, toast, qs, escapeHtml } from './utils.js';

async function load() {
  const apps = await api.get('/applications');
  const mount = qs('#tableMount');
  renderTable(mount, apps, [
    { key: 'applicationNumber', label: 'Application #', render: (r) => `<span class="mono">${r.applicationNumber}</span>` },
    { key: 'name', label: 'Student', render: (r) => `${escapeHtml(r.student.firstName)} ${escapeHtml(r.student.lastName)}` },
    { key: 'guardian', label: 'Guardian', render: (r) => `${escapeHtml(r.guardian.name)} · ${escapeHtml(r.guardian.phone)}` },
    { key: 'createdAt', label: 'Submitted', render: (r) => formatDateTime(r.createdAt) },
    { key: 'status', label: 'Status', render: (r) => statusBadge(r.status) },
    { key: 'actions', label: '', render: (r) => r.status === 'PENDING'
        ? `<div style="display:flex;gap:6px;"><button class="btn btn-sm btn-primary" data-approve="${r.id}">Approve</button><button class="btn btn-sm btn-outline" data-reject="${r.id}">Reject</button></div>`
        : '—' },
  ]);

  mount.querySelectorAll('[data-approve]').forEach((btn) => btn.addEventListener('click', () => decide(btn.dataset.approve, 'APPROVED')));
  mount.querySelectorAll('[data-reject]').forEach((btn) => btn.addEventListener('click', () => decide(btn.dataset.reject, 'REJECTED')));
}

async function decide(id, decision) {
  if (!confirm(`${decision === 'APPROVED' ? 'Approve' : 'Reject'} this application?`)) return;
  try {
    const result = await api.patch(`/applications/${id}/decision`, { decision });
    if (decision === 'APPROVED') {
      toast(`Approved. Student ID: ${result.studentId}${result.invoice ? ` · Invoice generated: ${result.invoice.totalAmount.toLocaleString()} FCFA` : ''}`, 'success');
    } else {
      toast('Application rejected.', 'success');
    }
    load();
  } catch { /* toast already shown by api.js */ }
}

async function main() {
  await initPortalLayout({ portal: 'ADMIN', activeKey: 'student-applications' });
  qs('#pageRoot').innerHTML = '<div id="tableMount"></div>';
  await load();
}

main();
