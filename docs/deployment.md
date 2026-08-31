# Deployment Guide

This deploys the system exactly as built: **Vercel** for both the static
frontend and the serverless API, **Firebase** for the database and auth.
(The same `server/app.js` also runs unmodified on Render/Railway/a VPS if
you'd rather have an always-on server than serverless — see the note at the
bottom.)

## 1. Push the code to GitHub

```bash
git init
git add .
git commit -m "Initial commit — greenvally"
git remote add origin <your-repo-url>
git push -u origin main
```

`.gitignore` already excludes `.env`, `node_modules`, and any service
account key — double-check nothing sensitive is staged before pushing.

## 2. Set up Firebase (if you haven't already)

Follow [installation.md](installation.md) steps 2–3 to create the Firebase
project, enable Firestore + Email/Password Auth, and deploy
`database/firestore.rules` + `database/firestore.indexes.json`.

## 3. Deploy the API + frontend to Vercel

1. Go to https://vercel.com → **Add New → Project** → import your GitHub repo.
2. Framework preset: **Other**. Vercel will detect `api/index.js` as a
   serverless function automatically and serve everything under `public/`
   and `assets/` as static files (see `vercel.json` for the routing rule
   that sends `/api/**` to that function).
3. Under **Environment Variables**, add every variable from your `.env`
   (Firebase service account values, Campay credentials, `CLIENT_ORIGIN`,
   etc.) — set `CLIENT_ORIGIN` to your Vercel production URL (and any
   custom domain) once you know it, then redeploy.
4. Click **Deploy**. Once it finishes, your API is live at
   `https://your-project.vercel.app/api/...` and the site at
   `https://your-project.vercel.app/index.html`.

## 4. Point the frontend at the deployed API

Edit `assets/js/config.js`:
```js
API_BASE_URL: 'https://your-project.vercel.app/api',
```
Commit and push — Vercel redeploys automatically on every push to `main`.

## 5. Add a custom domain (optional)

Vercel → your project → **Settings → Domains** → add your domain and follow
the DNS instructions. Once attached, update `CLIENT_ORIGIN` in your
environment variables to include the new domain, and update
`API_BASE_URL` in `config.js` if you're pointing the API at a subdomain.

## 6. Seed production data and create the first admin

Run these **once**, from your local machine, pointed at production
credentials (put the production `.env` values in a local `.env` temporarily,
or export them in your shell):

```bash
npm run seed            # optional — only if you want demo data in production too; most schools will skip this
npm run create-admin -- "Real Admin Name" admin@yourschool.com "A-Strong-Password!"
```

Log in at `https://your-domain/login.html` and change the password
immediately (Settings are in the admin portal).

## 7. Configure the Campay webhook

In your Campay dashboard, set the webhook URL to:
```
https://your-project.vercel.app/api/payments/webhook
```
Switch from Sandbox to Live credentials in your Vercel environment
variables once Campay approves your account for live collections, then
redeploy.

## 8. Verify everything end-to-end

- [ ] `/api/health` returns `{"ok":true}`
- [ ] Public site loads, ticker scrolls, hero animates, drawer opens on mobile width
- [ ] A test registration submits successfully and appears under **Admin → Applications**
- [ ] Approving it creates a Student ID + invoice
- [ ] A real (sandbox or live) Mobile Money payment updates the invoice status and produces a receipt
- [ ] Admin dashboard numbers change immediately after the above

## Alternative: deploying the API to Render/Railway instead of Vercel

The exact same `server/app.js` runs as a normal always-on Node server:

```bash
# Build command:  npm install
# Start command:  node server/server.js
```

Set the same environment variables in your host's dashboard. Point
`assets/js/config.js`'s `API_BASE_URL` at whatever URL that host gives you
(e.g. `https://your-api.onrender.com/api`), and update `CLIENT_ORIGIN`
accordingly. The frontend (`public/` + `assets/`) can still be hosted on
Vercel, Netlify, or Firebase Hosting independently — it only needs to know
the API's URL.
