# Installation Guide

This walks through everything needed to run the system locally, from a
blank Firebase account to a working login.

## 1. Prerequisites

- Node.js 18+ and npm
- A Google account (for Firebase)
- A Campay account for Mobile Money payments (https://www.campay.net) — free to create, live payments require KYC approval from Campay
- Git

## 2. Create the Firebase project

1. Go to https://console.firebase.google.com → **Add project** → name it (e.g. `green-valley-sms`).
2. Once created, go to **Build → Firestore Database → Create database**. Choose **Production mode** and a region close to your users (e.g. `europe-west1` for West/Central Africa).
3. Go to **Build → Authentication → Get started** → enable the **Email/Password** sign-in provider.
4. Go to **Project settings (⚙) → Service accounts → Generate new private key**. This downloads a JSON file — you'll need `project_id`, `client_email`, and `private_key` from it for the server `.env`.
5. Still in **Project settings → General**, scroll to "Your apps" → **Add app → Web (</>)**. Register it (no hosting needed) and copy the `firebaseConfig` object — you'll need this for the frontend.
6. (Optional, for file uploads) Go to **Build → Storage → Get started** to enable a storage bucket for registration/application documents.

## 3. Deploy Firestore rules and indexes

With the [Firebase CLI](https://firebase.google.com/docs/cli) installed:

```bash
npm install -g firebase-tools
firebase login
firebase init firestore   # point it at database/firestore.rules and database/firestore.indexes.json
firebase deploy --only firestore:rules,firestore:indexes
```

## 4. Configure environment variables

```bash
cp .env.example .env
```

Fill in:
- `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` — from the service account JSON (step 2.4). Keep the `\n` characters in the private key literal (don't convert to real newlines) — the app converts them automatically.
- `FIREBASE_STORAGE_BUCKET` — from step 2.6 (or leave as `your-project-id.appspot.com`).
- `CAMPAY_USERNAME`, `CAMPAY_PASSWORD` — from your Campay dashboard's app credentials (use **Sandbox** keys for development, **Live** keys only in production).
- `CLIENT_ORIGIN` — the URL(s) your frontend will be served from, comma-separated (e.g. `http://localhost:5500` for local dev, your real domain in production).

## 5. Install dependencies and seed demo data

```bash
npm install
npm run seed              # creates 50 students, 14 classes, 25+ staff, applications, payments
npm run create-admin -- "Your Name" you@school.com "ChangeMe123!"
```

## 6. Run the API

```bash
npm run dev     # nodemon, auto-restarts on change — http://localhost:4000
# or
npm start       # plain node
```

Visit `http://localhost:4000/api/health` — you should see `{"ok":true,...}`.

## 7. Configure and run the frontend

Open `assets/js/config.js` and fill in:
```js
window.SMS_CONFIG = {
  FIREBASE: { apiKey: '...', authDomain: '...', projectId: '...', storageBucket: '...', messagingSenderId: '...', appId: '...' }, // from step 2.5
  API_BASE_URL: 'http://localhost:4000/api',
  SCHOOL_NAME: 'Your School Name',
  CURRENCY: 'FCFA',
};
```

Serve the `public/` folder with any static server, for example:
```bash
npx serve public -p 5500
```
Then visit `http://localhost:5500/index.html`. Log in at `/login.html` with
the admin account you created in step 5.

## 8. Test the core flow

1. On the public site, submit a registration at `/registration.html`.
2. Log in as admin, go to **Students → Applications**, approve it — this
   generates a Student ID, creates a login, and issues a fee invoice automatically.
3. Log in as that student (temp password shown in the approval response /
   server logs during development) and pay part of the invoice via **Fees →
   Pay Now** — this triggers the real Campay sandbox flow.
4. Watch the admin **Dashboard** and **Financial Reports** update automatically.

See [docs/payments.md](docs/payments.md) for how to test payments without a
real phone number, and [docs/user-manual.md](docs/user-manual.md) for a full
walkthrough of every portal.
