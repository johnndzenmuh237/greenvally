/**
 * Runtime configuration for the static frontend.
 * FILL THESE IN after creating your Firebase project and deploying the API
 * (see /docs/installation.md and /docs/deployment.md). This file is plain,
 * public JS served to the browser — it must only ever contain the Firebase
 * WEB config (which is not a secret, by Firebase's own design) and your
 * public API base URL. Never put service-account keys or Campay secrets here.
 */
window.SMS_CONFIG = {
  FIREBASE: {
    apiKey: 'REPLACE_WITH_FIREBASE_API_KEY',
    authDomain: 'REPLACE_WITH_PROJECT_ID.firebaseapp.com',
    projectId: 'REPLACE_WITH_PROJECT_ID',
    storageBucket: 'REPLACE_WITH_PROJECT_ID.appspot.com',
    messagingSenderId: 'REPLACE_WITH_SENDER_ID',
    appId: 'REPLACE_WITH_APP_ID',
  },
  API_BASE_URL: 'https://your-api.example.com/api',
  SCHOOL_NAME: 'Green Valley Bilingual Academy',
  CURRENCY: 'FCFA',
};
