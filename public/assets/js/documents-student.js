import { initPortalLayout } from './layout.js';
import { api } from './api.js';
import { escapeHtml, qs } from './utils.js';

async function main() {
  const profile = await initPortalLayout({ portal: 'STUDENT', activeKey: 'documents' });
  const student = await api.get(`/students/${profile.student.id}`);

  qs('#pageRoot').innerHTML = (student.documents || []).length
    ? `<div class="card card-pad"><ul>${student.documents.map((d) => `<li style="margin-bottom:8px;"><a href="${d.url}" target="_blank" rel="noopener">${escapeHtml(d.name)}</a></li>`).join('')}</ul></div>`
    : '<div class="empty-state">No documents on file. Contact the school office if you need to submit one.</div>';
}
main();
