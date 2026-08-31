const API = window.SMS_CONFIG.API_BASE_URL;

async function main() {
  const root = document.getElementById('classesRoot');
  try {
    const [categories, classes] = await Promise.all([
      fetch(`${API}/classes/categories`).then((r) => r.json()),
      fetch(`${API}/classes`).then((r) => r.json()),
    ]);

    if (!categories.length) {
      root.innerHTML = '<div class="empty-state">Class information will be published here shortly.</div>';
      return;
    }

    root.innerHTML = categories.map((cat) => {
      const inCat = classes.filter((c) => c.categoryId === cat.id);
      return `
        <div style="margin-bottom:36px;">
          <h2>${cat.name}</h2>
          <div class="img-grid">
            ${inCat.map((c) => `
              <div class="feature-card">
                <div class="icon-badge">🏫</div>
                <h3>${c.name}</h3>
                <p class="text-muted">Capacity: ${c.capacity || '—'} students</p>
              </div>`).join('') || '<p class="text-muted">Classes coming soon.</p>'}
          </div>
        </div>`;
    }).join('');
  } catch {
    root.innerHTML = '<div class="empty-state">Could not load classes right now — please try again shortly.</div>';
  }
}
main();
