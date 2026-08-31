// =========================================================
//  AUTH-GUARD.JS — Firebase Auth guard for protected pages
//  Import as <script type="module"> on every dashboard/admin page.
//  Checks auth state, populates user data, wires logout button.
// =========================================================

import { auth, db } from './firebase-config.js';
import { onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { doc, getDoc } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

export function requireAuth(options = {}) {
  const { adminOnly = false, onUser = null } = options;

  onAuthStateChanged(auth, async user => {
    if (!user) {
      window.location.href = '/auth/login.html';
      return;
    }
    try {
      const snap = await getDoc(doc(db, 'users', user.uid));
      if (!snap.exists()) {
        window.location.href = '/auth/login.html';
        return;
      }
      const data = snap.data();

      if (adminOnly && data.role !== 'admin') {
        window.location.href = '/dashboard/dashboard.html';
        return;
      }

      // Populate any data-user-* elements
      document.querySelectorAll('[data-user-firstname]').forEach(el => el.textContent = data.firstName || '');
      document.querySelectorAll('[data-user-fullname]').forEach(el =>
        el.textContent = `${data.firstName || ''} ${data.lastName || ''}`.trim());
      document.querySelectorAll('[data-user-email]').forEach(el => el.textContent = data.email || '');

      if (typeof onUser === 'function') onUser(user, data);
    } catch (err) {
      console.error('Auth guard error:', err);
    }
  });

  // Logout buttons
  document.querySelectorAll('[data-logout]').forEach(btn => {
    btn.addEventListener('click', async () => {
      btn.disabled = true;
      await signOut(auth);
      window.location.href = '/auth/login.html';
    });
  });
}
