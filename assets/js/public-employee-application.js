const API = window.SMS_CONFIG.API_BASE_URL;

document.getElementById('empForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('submitBtn');
  btn.disabled = true;
  btn.textContent = 'Submitting…';

  const body = Object.fromEntries(new FormData(e.target).entries());
  try {
    const res = await fetch(`${API}/employees/applications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Submission failed.');

    document.getElementById('empForm').classList.add('hidden');
    document.getElementById('successPanel').classList.remove('hidden');
    document.getElementById('appNumber').textContent = data.applicationNumber;
  } catch (err) {
    alert(err.message || 'Something went wrong. Please try again.');
    btn.disabled = false;
    btn.textContent = 'Submit Application';
  }
});
