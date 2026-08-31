import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { renderTable } from './crud-table.js';
import { formatCurrency, escapeHtml, toast, qs } from './utils.js';

let classes = [];
let sessions = [];

async function load() {
  const structures = await api.get('/fees/structures');
  const classById = Object.fromEntries(classes.map((c) => [c.id, c.name]));
  const sessById = Object.fromEntries(sessions.map((s) => [s.id, s.name]));
  renderTable(qs('#tableMount'), structures, [
    { key: 'classId', label: 'Class', render: (r) => escapeHtml(classById[r.classId] || '—') },
    { key: 'academicSessionId', label: 'Session', render: (r) => escapeHtml(sessById[r.academicSessionId] || '—') },
    { key: 'feeItems', label: 'Items', render: (r) => (r.feeItems || []).map((i) => `${escapeHtml(i.label)}: ${formatCurrency(i.amount)}`).join(', ') },
    { key: 'total', label: 'Total', render: (r) => formatCurrency(r.total) },
  ]);
}

function openBuilder() {
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML = `
    <div class="modal">
      <div class="modal-head"><h3>Create Fee Structure</h3><button class="btn btn-ghost btn-sm" data-close>&times;</button></div>
      <form id="feeForm">
        <div class="form-grid">
          <div class="field"><label>Class</label><select name="classId" required>${classes.map((c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('')}</select></div>
          <div class="field"><label>Academic Session</label><select name="academicSessionId" required>${sessions.map((s) => `<option value="${s.id}">${escapeHtml(s.name)}</option>`).join('')}</select></div>
        </div>
        <div id="itemsList">
          <div class="form-grid item-row"><input name="itemLabel" placeholder="e.g. Tuition" required /><input name="itemAmount" type="number" placeholder="Amount" required /></div>
        </div>
        <button type="button" id="addItemRow" class="btn btn-outline btn-sm" style="margin:10px 0;">+ Add fee item</button>
        <div style="display:flex;gap:10px;justify-content:flex-end;">
          <button type="button" class="btn btn-outline" data-close>Cancel</button>
          <button type="submit" class="btn btn-primary">Create</button>
        </div>
      </form>
    </div>`;
  document.body.appendChild(backdrop);
  const close = () => backdrop.remove();
  backdrop.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', close));
  backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });

  backdrop.querySelector('#addItemRow').addEventListener('click', () => {
    const row = document.createElement('div');
    row.className = 'form-grid item-row';
    row.innerHTML = `<input name="itemLabel" placeholder="e.g. Examination" required /><input name="itemAmount" type="number" placeholder="Amount" required />`;
    backdrop.querySelector('#itemsList').appendChild(row);
  });

  backdrop.querySelector('#feeForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const labels = fd.getAll('itemLabel');
    const amounts = fd.getAll('itemAmount');
    const feeItems = labels.map((label, i) => ({ label, amount: Number(amounts[i]) }));
    try {
      await api.post('/fees/structures', { classId: fd.get('classId'), academicSessionId: fd.get('academicSessionId'), feeItems });
      toast('Fee structure created.', 'success');
      close();
      load();
    } catch { /* handled */ }
  });
}

async function main() {
  await initPortalLayout({ portal: 'ADMIN', activeKey: 'fee-structures' });
  [classes, sessions] = await Promise.all([api.get('/classes'), api.get('/classes/sessions/all')]);
  qs('#pageActions').innerHTML = `<button id="addBtn" class="btn btn-primary">Create Fee Structure</button>`;
  qs('#pageRoot').innerHTML = '<div id="tableMount"></div>';
  await load();
  qs('#addBtn').addEventListener('click', openBuilder);
}
main();
