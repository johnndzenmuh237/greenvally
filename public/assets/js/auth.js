import { auth, signInWithEmailAndPassword, signOut, onAuthStateChanged, sendPasswordResetEmail } from './firebase.js';
import { api } from './api.js';
import { toast } from './utils.js';

const HOME_BY_ROLE = {
  SUPER_ADMIN: '/admin/dashboard.html',
  SCHOOL_ADMIN: '/admin/dashboard.html',
  ACCOUNTANT: '/admin/dashboard.html',
  HR: '/admin/dashboard.html',
  TEACHER: '/teacher/dashboard.html',
  STUDENT: '/student/dashboard.html',
};

/** Call on login.html — signs in, fetches the role-bearing profile, redirects. */
export async function login(email, password) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  const profile = await api.get('/auth/me');
  sessionStorage.setItem('sms_profile', JSON.stringify(profile));
  window.location.href = HOME_BY_ROLE[profile.role] || '/index.html';
  return { cred, profile };
}

export async function logout() {
  await signOut(auth);
  sessionStorage.removeItem('sms_profile');
  window.location.href = '/login.html';
}

export async function requestPasswordReset(email) {
  await sendPasswordResetEmail(auth, email);
  toast('Password reset email sent. Check your inbox.', 'success');
}

/**
 * Guards a portal page: waits for Firebase auth state, verifies the
 * caller's role is one of `allowedRoles`, and redirects to /login.html
 * otherwise. Returns the profile so the page script can render it.
 * Usage (top of every dashboard page's module script):
 *   const profile = await requireRole(['SUPER_ADMIN','SCHOOL_ADMIN']);
 */
export function requireRole(allowedRoles) {
  return new Promise((resolve) => {
    onAuthStateChanged(auth, async (user) => {
      if (!user) {
        window.location.href = '/login.html';
        return;
      }
      try {
        const profile = await api.get('/auth/me');
        sessionStorage.setItem('sms_profile', JSON.stringify(profile));
        if (allowedRoles && !allowedRoles.includes(profile.role)) {
          toast('You do not have access to that page.', 'error');
          window.location.href = HOME_BY_ROLE[profile.role] || '/login.html';
          return;
        }
        resolve(profile);
      } catch (e) {
        window.location.href = '/login.html';
      }
    });
  });
}

export function currentProfile() {
  try { return JSON.parse(sessionStorage.getItem('sms_profile') || 'null'); } catch { return null; }
}
