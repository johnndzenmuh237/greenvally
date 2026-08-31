import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { formatDate, toast, qs } from './utils.js';

async function main() {
  const profile = await initPortalLayout({ portal: 'STUDENT', activeKey: 'profile' });
  const s = await api.get(`/students/${profile.student.id}`);

  qs('#pageRoot').innerHTML = `
    <div class="card card-pad" style="max-width:620px;">
      <div class="form-grid">
        <p><strong>Full name:</strong> ${s.firstName} ${s.lastName}</p>
        <p><strong>Student ID:</strong> <span class="mono">${s.studentId}</span></p>
        <p><strong>Date of birth:</strong> ${formatDate(s.dateOfBirth)}</p>
        <p><strong>Gender:</strong> ${s.gender}</p>
      </div>
      <hr style="border:none;border-top:1px solid var(--slate-200);margin:18px 0;" />
      <h3>Guardian Contact</h3>
      <form id="guardianForm">
        <div class="form-grid">
          <div class="field"><label>Guardian phone</label><input name="phone" value="${s.guardian?.phone || ''}" /></div>
          <div class="field"><label>Guardian email</label><input name="email" value="${s.guardian?.email || ''}" /></div>
          <div class="field form-row-full"><label>Address</label><input name="address" value="${s.guardian?.address || ''}" /></div>
        </div>
        <p class="text-muted" style="font-size:.8rem;">Note: this updates your contact details only. Name, DOB and class changes must go through the school office.</p>
      </form>
    </div>`;

  qs('#guardianForm').addEventListener('input', () => {}); // read-only display for now; office-mediated edits
}
main();
