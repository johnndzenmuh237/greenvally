const API = window.SMS_CONFIG.API_BASE_URL;

async function loadOptions() {
  const [sessions, classes] = await Promise.all([
    fetch(`${API}/classes/sessions/all`).then((r) => r.json()),
    fetch(`${API}/classes`).then((r) => r.json()),
  ]);
  const sessionSelect = document.getElementById('sessionSelect');
  const classSelect = document.getElementById('classSelect');

  sessionSelect.innerHTML = '<option value="">Select…</option>' + sessions.map((s) => `<option value="${s.id}">${s.name}</option>`).join('');
  classSelect.innerHTML = '<option value="">Select…</option>' + classes.map((c) => `<option value="${c.id}">${c.name}</option>`).join('');
}

async function main() {
  await loadOptions();

  document.getElementById('regForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('submitBtn');
    btn.disabled = true;
    btn.textContent = 'Submitting…';

    const fd = new FormData(e.target);
    const body = Object.fromEntries(fd.entries());

    try {
      const res = await fetch(`${API}/applications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Submission failed.');

      document.getElementById('regForm').classList.add('hidden');
      document.getElementById('successPanel').classList.remove('hidden');
      document.getElementById('appNumber').textContent = data.applicationNumber;
    } catch (err) {
      alert(err.message || 'Something went wrong. Please try again.');
      btn.disabled = false;
      btn.textContent = 'Submit Application';
    }
  });
}
main();
