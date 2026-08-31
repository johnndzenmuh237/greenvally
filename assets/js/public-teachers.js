const API = window.SMS_CONFIG.API_BASE_URL;

async function main() {
  const root = document.getElementById('teachersRoot');
  try {
    const [teachers, positions] = await Promise.all([
      fetch(`${API}/employees/public/teachers`).then((r) => r.json()),
      fetch(`${API}/positions`).then((r) => r.json()),
    ]);
    const posById = Object.fromEntries(positions.map((p) => [p.id, p.name]));
    const teacherOnly = teachers.filter((t) => posById[t.positionId] === 'Teacher');

    root.innerHTML = teacherOnly.length
      ? teacherOnly.map((t) => `
        <div class="feature-card text-center">
          <div class="ph-photo square" style="max-width:160px;margin:0 auto 12px;">
            <img src="${t.photoUrl || ''}" alt="${t.firstName} ${t.lastName}" onerror="this.remove()" />
            <svg class="ph-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0 2c-4.4 0-8 2.2-8 5v2h16v-2c0-2.8-3.6-5-8-5Z"/></svg>
          </div>
          <h3>${t.firstName} ${t.lastName}</h3>
          <p class="text-muted">${posById[t.positionId] || 'Teacher'}</p>
        </div>`).join('')
      : '<div class="empty-state">Teacher profiles will be published here shortly.</div>';
  } catch {
    root.innerHTML = '<div class="empty-state">Could not load teacher profiles right now.</div>';
  }
}
main();
