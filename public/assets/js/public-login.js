import { login, requestPasswordReset } from './auth.js';
import { toast } from './utils.js';

document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('loginBtn');
  btn.disabled = true;
  btn.textContent = 'Logging in…';
  const fd = new FormData(e.target);
  try {
    await login(fd.get('email'), fd.get('password'));
  } catch (err) {
    toast('Invalid email or password.', 'error');
    btn.disabled = false;
    btn.textContent = 'Log In';
  }
});

document.getElementById('forgotBtn').addEventListener('click', async (e) => {
  e.preventDefault();
  const email = document.querySelector('[name="email"]').value;
  if (!email) { toast('Enter your email above first.', 'error'); return; }
  try { await requestPasswordReset(email); } catch { toast('Could not send reset email.', 'error'); }
});
