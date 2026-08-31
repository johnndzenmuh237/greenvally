/**
 * Initializes the Firebase client SDK (Auth only — all data access goes
 * through our own API, never directly from the browser to Firestore).
 * Other modules `import` from this file directly (not via <script> tag
 * order) so initialization is always guaranteed to run first.
 */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {
  getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged,
  sendPasswordResetEmail, updatePassword,
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import './config.js';

const app = initializeApp(window.SMS_CONFIG.FIREBASE);
const auth = getAuth(app);

export { auth, signInWithEmailAndPassword, signOut, onAuthStateChanged, sendPasswordResetEmail, updatePassword };
