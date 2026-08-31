// =========================================================
//  FIREBASE CONFIG — paste your project keys below ONCE.
//  Every page in this project imports from this single file.
//
//  HOW TO GET YOUR KEYS:
//  1. Go to https://console.firebase.google.com
//  2. Open your project → Project Settings (gear icon)
//  3. Scroll to "Your apps" → Web app → "SDK setup and configuration"
//  4. Copy the firebaseConfig object values into the fields below.
//
//  HOW TO SET AN ADMIN ACCOUNT:
//  Add the email address(es) that should have admin access to the
//  ADMIN_EMAILS array below. When a user registers with one of those
//  emails, they are automatically given the admin role.
// =========================================================

import { initializeApp }   from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth }         from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { getFirestore }    from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

// ⬇⬇⬇  REPLACE ALL VALUES IN THIS OBJECT  ⬇⬇⬇
const firebaseConfig = {
  apiKey:            "PASTE_YOUR_API_KEY_HERE",
  authDomain:        "PASTE_YOUR_PROJECT_ID.firebaseapp.com",
  projectId:         "PASTE_YOUR_PROJECT_ID",
  storageBucket:     "PASTE_YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "PASTE_YOUR_MESSAGING_SENDER_ID",
  appId:             "PASTE_YOUR_APP_ID"
};
// ⬆⬆⬆  END OF CONFIG BLOCK  ⬆⬆⬆

// Admin emails: anyone registering with these emails gets admin access.
// Change 'admin@vaultex.com' to your own real email address.
export const ADMIN_EMAILS = [
  'admin@vaultex.com'
];

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db   = getFirestore(app);

// Default dashboard data written to Firestore when a new user registers.
// Admin can update every field here for each user in real-time.
export const DEFAULT_DASHBOARD = {
  balance:       0,
  balanceChange: 0,
  deposited30d:  0,
  stakingRewards:0,
  withdrawn30d:  0,
  allocation: { btc: 0, eth: 0, altcoins: 0, stablecoins: 0 },
  transactions:  [],
  announcement:  ''   // optional message from admin shown on user dashboard
};
