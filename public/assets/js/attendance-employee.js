import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { renderTable } from './crud-table.js';
import { formatDate, statusBadge, toast, qs } from './utils.js';

async function main() {
  const profile = await initPortalLayout({ portal: 'EMPLOYEE', activeKey: 'attendance' });
  const today = new Date().toISOString().slice(0, 10);
  const [todayRecArr, history] = await Promise.all([
    api.get(`/attendance/employee?employeeId=${profile.employee.id}&date=${today}`),
    api.get(`/attendance/employee?employeeId=${profile.employee.id}`),
  ]);
  const todayRec = todayRecArr[0];

  qs('#pageRoot').innerHTML = `
    <div class="card card-pad" style="max-width:420px;margin-bottom:24px;">
      <h3>Today</h3>
      <p class="text-muted">Status: ${todayRec ? todayRec.status : 'Not checked in'}</p>
      <div style="display:flex;gap:10px;">
        <button id="checkInBtn" class="btn btn-primary" ${todayRec?.checkIn ? 'disabled' : ''}>Check In</button>
        <button id="checkOutBtn" class="btn btn-outline" ${!todayRec?.checkIn || todayRec?.checkOut ? 'disabled' : ''}>Check Out</button>
      </div>
    </div>
    <h3>History</h3>
    <div id="tableMount"></div>`;

  renderTable(qs('#tableMount'), history, [
    { key: 'date', label: 'Date', render: (r) => formatDate(r.date) },
    { key: 'status', label: 'Status', render: (r) => statusBadge(r.status) },
  ]);

  qs('#checkInBtn').addEventListener('click', async () => { try { await api.post('/attendance/employee/check-in', {}); toast('Checked in.', 'success'); main(); } catch { /* handled */ } });
  qs('#checkOutBtn').addEventListener('click', async () => { try { await api.post('/attendance/employee/check-out', {}); toast('Checked out.', 'success'); main(); } catch { /* handled */ } });
}
main();
