/**
 * Firebase Admin initialization.
 * All server-side Firestore/Auth/Storage access goes through this module.
 * NEVER import firebase-admin directly anywhere else — always come through
 * here, so there is exactly one initialized app and one place credentials
 * are read from. Both the standalone Express server (server/server.js) and
 * every Vercel serverless function under /api import this same module.
 */
const admin = require('firebase-admin');

if (!admin.apps.length) {
  const privateKey = (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n');

  if (!process.env.FIREBASE_PROJECT_ID || !process.env.FIREBASE_CLIENT_EMAIL || !privateKey) {
    // eslint-disable-next-line no-console
    console.error(
      '[firebase] Missing FIREBASE_PROJECT_ID / FIREBASE_CLIENT_EMAIL / FIREBASE_PRIVATE_KEY env vars. ' +
        'Copy .env.example to .env and fill in your service account credentials.'
    );
  }

  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey,
    }),
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  });
}

const db = admin.firestore();
const auth = admin.auth();
const bucket = admin.storage().bucket();

// Ignore undefined properties instead of throwing — optional form fields
// often arrive as undefined and shouldn't crash a write.
db.settings({ ignoreUndefinedProperties: true });

module.exports = {
  admin,
  db,
  auth,
  bucket,
  FieldValue: admin.firestore.FieldValue,
  Timestamp: admin.firestore.Timestamp,
};
