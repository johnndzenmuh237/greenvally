import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { renderTable, openFormModal } from './crud-table.js';
import { formatCurrency, escapeHtml, toast, qs } from './utils.js';

async function load() {
  const employees = await api.get('/employees');
  const rows = await Promise.all(employees.map(async (e) => {
    const history = await api.get(`/payroll/salary/${e.id}/history`);
    return { ...e, currentSalary: history[0] || null };
  }));

  renderTable(qs('#tableMount'), rows, [
    { key: 'name', label: 'Employee', render: (r) => `${escapeHtml(r.firstName)} ${escapeHtml(r.lastName)}` },
    { key: 'employeeId', label: 'ID', render: (r) => `<span class="mono">${r.employeeId}</span>` },
    { key: 'basic', label: 'Basic Salary', render: (r) => r.currentSalary ? formatCurrency(r.currentSalary.basicSalary) : '—' },
    { key: 'net', label: 'Net Salary', render: (r) => r.currentSalary ? formatCurrency(r.currentSalary.netSalary) : '—' },
    { key: 'actions', label: '', render: (r) => `<button class="btn btn-sm btn-outline" data-edit="${r.id}">${r.currentSalary ? 'Update' : 'Set'} Salary</button>` },
  ]);

  qs('#tableMount').querySelectorAll('[data-edit]').forEach((btn) => btn.addEventListener('click', () => {
    openFormModal({
      title: 'Update Salary',
      fields: [
        { name: 'basicSalary', label: 'Basic Salary (FCFA)', type: 'number', required: true },
        { name: 'allowances', label: 'Allowances (FCFA)', type: 'number' },
        { name: 'bonuses', label: 'Bonuses (FCFA)', type: 'number' },
        { name: 'deductions', label: 'Deductions (FCFA)', type: 'number' },
      ],
      onSubmit: async (v) => {
        await api.post('/payroll/salary', {
          employeeId: btn.dataset.edit, basicSalary: Number(v.basicSalary),
          allowances: Number(v.allowances) || 0, bonuses: Number(v.bonuses) || 0, deductions: Number(v.deductions) || 0,
        });
        toast('Salary updated (previous record preserved in history).', 'success');
        load();
      },
    });
  }));
}

async function main() {
  await initPortalLayout({ portal: 'ADMIN', activeKey: 'salaries' });
  qs('#pageRoot').innerHTML = '<div id="tableMount"></div>';
  await load();
}
main();
