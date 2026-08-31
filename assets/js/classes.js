import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { renderTable, openFormModal } from './crud-table.js';
import { escapeHtml, toast, qs } from './utils.js';

async function load() {
  const [classes, categories, employees] = await Promise.all([api.get('/classes'), api.get('/classes/categories'), api.get('/employees')]);
  const catById = Object.fromEntries(categories.map((c) => [c.id, c.name]));
  const empById = Object.fromEntries(employees.map((e) => [e.id, `${e.firstName} ${e.lastName}`]));

  renderTable(qs('#tableMount'), classes, [
    { key: 'name', label: 'Class' },
    { key: 'categoryId', label: 'Category', render: (r) => escapeHtml(catById[r.categoryId] || '—') },
    { key: 'capacity', label: 'Capacity' },
    { key: 'classTeacherId', label: 'Class Teacher', render: (r) => escapeHtml(empById[r.classTeacherId] || 'Unassigned') },
    { key: 'status', label: 'Status' },
    { key: 'actions', label: '', render: (r) => `<button class="btn btn-sm btn-outline" data-assign="${r.id}">Assign Teacher</button>` },
  ]);

  qs('#tableMount').querySelectorAll('[data-assign]').forEach((btn) => btn.addEventListener('click', () => {
    openFormModal({
      title: 'Assign Class Teacher',
      fields: [{ name: 'employeeId', label: 'Teacher', type: 'select', required: true, options: employees.map((e) => ({ value: e.id, label: `${e.firstName} ${e.lastName}` })) }],
      onSubmit: async (v) => { await api.patch(`/classes/${btn.dataset.assign}/assign-teacher`, v); toast('Teacher assigned.', 'success'); load(); },
    });
  }));
}

async function main() {
  await initPortalLayout({ portal: 'ADMIN', activeKey: 'classes' });
  qs('#pageActions').innerHTML = `<button id="addCategoryBtn" class="btn btn-outline">Add Category</button> <button id="addClassBtn" class="btn btn-primary">Add Class</button>`;
  qs('#pageRoot').innerHTML = '<div id="tableMount"></div>';
  await load();

  qs('#addCategoryBtn').addEventListener('click', () => {
    openFormModal({
      title: 'Add Class Category', fields: [{ name: 'name', label: 'Category name (e.g. Nursery)', required: true }],
      onSubmit: async (v) => { await api.post('/classes/categories', v); toast('Category created.', 'success'); load(); },
    });
  });

  qs('#addClassBtn').addEventListener('click', async () => {
    const categories = await api.get('/classes/categories');
    openFormModal({
      title: 'Add Class',
      fields: [
        { name: 'name', label: 'Class name (e.g. Class 5)', required: true },
        { name: 'categoryId', label: 'Category', type: 'select', required: true, options: categories.map((c) => ({ value: c.id, label: c.name })) },
        { name: 'capacity', label: 'Capacity', type: 'number' },
      ],
      onSubmit: async (v) => { await api.post('/classes', { ...v, capacity: Number(v.capacity) || null }); toast('Class created.', 'success'); load(); },
    });
  });
}

main();
