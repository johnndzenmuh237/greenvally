/**
 * Vercel serverless entry point. Vercel auto-detects an exported Express
 * app in api/*.js and wraps it in a serverless function. vercel.json routes
 * every /api/** request here, so the whole server/app.js router tree (all
 * of auth, students, classes, fees, payments, attendance, employees,
 * positions, payroll, reports, notifications, audit-logs, settings) is
 * served from this single function — one cold start, one consistent
 * middleware chain, instead of 30+ near-duplicate serverless functions.
 *
 * On a traditional host (Render/Railway/VPS) the exact same app.js is run
 * via `node server/server.js` instead — nothing about the business logic
 * changes between the two deployment targets.
 */
module.exports = require('../server/app');
