import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { renderTable, openFormModal } from './crud-table.js';
import { statusBadge, formatDateTime, toast, qs, escapeHtml } from './utils.js';

async function load() {
  const apps = await api.get('/employees/applications');
  renderTable(qs('#tableMount'), apps, [
    { key: 'applicationNumber', label: 'Application #', render: (r) => `<span class="mono">${r.applicationNumber}</span>` },
    { key: 'name', label: 'Applicant', render: (r) => `${escapeHtml(r.firstName)} ${escapeHtml(r.lastName)}` },
    { key: 'positionAppliedFor', label: 'Position Applied' },
    { key: 'createdAt', label: 'Submitted', render: (r) => formatDateTime(r.createdAt) },
    { key: 'status', label: 'Status', render: (r) => statusBadge(r.status) },
    { key: 'actions', label: '', render: (r) => r.status === 'HIRED' ? '—' : `
      <div style="display:flex;gap:6px;flex-wrap:wrap;">
        ${r.status === 'RECEIVED' ? `<button class="btn btn-sm btn-outline" data-stage="${r.id}::SHORTLISTED">Shortlist</button>` : ''}
        ${r.status === 'SHORTLISTED' ? `<button class="btn btn-sm btn-outline" data-stage="${r.id}::INTERVIEW">Interview</button>` : ''}
        <button class="btn btn-sm btn-primary" data-hire="${r.id}">Hire</button>
        <button class="btn btn-sm btn-outline" data-stage="${r.id}::REJECTED">Reject</button>
      </div>` },
  ]);

  qs('#tableMount').querySelectorAll('[data-stage]').forEach((btn) => btn.addEventListener('click', async () => {
    const [id, status] = btn.dataset.stage.split('::');
    await api.patch(`/employees/applications/${id}/stage`, { status });
    toast('Application updated.', 'success');
    load();
  }));

  qs('#tableMount').querySelectorAll('[data-hire]').forEach((btn) => btn.addEventListener('click', async () => {
    const [positions, departments] = await Promise.all([api.get('/positions'), api.get('/positions/departments/all')]);
    openFormModal({
      title: 'Hire Applicant',
      fields: [
        { name: 'positionId', label: 'Position', type: 'select', required: true, options: positions.map((p) => ({ value: p.id, label: p.name })) },
        { name: 'departmentId', label: 'Department', type: 'select', options: departments.map((d) => ({ value: d.id, label: d.name })) },
        { name: 'basicSalary', label: 'Basic Salary (FCFA)', type: 'number', required: true },
        { name: 'allowances', label: 'Allowances (FCFA)', type: 'number' },
      ],
      submitLabel: 'Confirm Hire',
      onSubmit: async (v) => {
        const result = await api.post(`/employees/applications/${btn.dataset.hire}/hire`, { ...v, basicSalary: Number(v.basicSalary), allowances: Number(v.allowances) || 0 });
        toast(`Hired! Employee ID: ${result.employeeId}`, 'success');
        load();
      },
    });
  }));
}

async function main() {
  await initPortalLayout({ portal: 'ADMIN', activeKey: 'employee-applications' });
  qs('#pageRoot').innerHTML = '<div id="tableMount"></div>';
  await load();
}
main();
