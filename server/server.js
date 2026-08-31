/**
 * Entry point for running the API as a normal always-on Node server
 * (Render, Railway, Fly.io, a VPS, etc.). On Vercel, api/index.js is used
 * instead and this file is not invoked — same `app` either way.
 */
const app = require('./app');

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`[server] School Management API running on port ${PORT} (${process.env.NODE_ENV || 'development'})`);
});
