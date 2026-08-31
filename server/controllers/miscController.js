const { db, FieldValue } = require('../config/firebase');
const { COLLECTIONS } = require('../config/environment');
const { asyncHandler, AppError } = require('../middleware/error-handler');
const dashboardSvc = require('../services/dashboardService');
const reportSvc = require('../services/reportService');

// ---- Dashboard ----
const getDashboard = asyncHandler(async (req, res) => res.json(await dashboardSvc.adminDashboard()));

// ---- Reports ----
const buildReport = (fn) => asyncHandler(async (req, res) => {
  const rows = await fn(req.query);
  if (req.query.format === 'csv') {
    res.set('Content-Type', 'text/csv');
    res.set('Content-Disposition', 'attachment; filename="report.csv"');
    return res.send(reportSvc.toCsv(rows));
  }
  res.json(rows);
});
const reports = {
  students: buildReport(reportSvc.studentReport),
  financial: buildReport(reportSvc.financialReport),
  employees: buildReport(reportSvc.employeeReport),
  attendance: buildReport(reportSvc.attendanceReport),
};

// ---- Notifications ----
const listNotifications = asyncHandler(async (req, res) => {
  const { role, uid } = req.user;
  const [byRole, byUid] = await Promise.all([
    db.collection(COLLECTIONS.NOTIFICATIONS).where('toRole', '==', role).orderBy('createdAt', 'desc').limit(50).get(),
    db.collection(COLLECTIONS.NOTIFICATIONS).where('toUid', '==', uid).orderBy('createdAt', 'desc').limit(50).get(),
  ]);
  const merged = [...byRole.docs, ...byUid.docs].map((d) => ({ id: d.id, ...d.data() }));
  merged.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
  res.json(merged);
});

const markNotificationRead = asyncHandler(async (req, res) => {
  await db.collection(COLLECTIONS.NOTIFICATIONS).doc(req.params.id).update({ read: true });
  res.json({ ok: true });
});

// ---- Audit logs (read-only, no role can edit — spec §32) ----
const listAuditLogs = asyncHandler(async (req, res) => {
  const snap = await db.collection(COLLECTIONS.AUDIT_LOGS).orderBy('timestamp', 'desc').limit(500).get();
  res.json(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
});

// ---- Settings ----
const getSettings = asyncHandler(async (req, res) => {
  const snap = await db.collection(COLLECTIONS.SETTINGS).doc('school').get();
  res.json(snap.exists ? snap.data() : {});
});

const updateSettings = asyncHandler(async (req, res) => {
  const allowed = ['name', 'logoUrl', 'address', 'phone', 'email', 'website', 'currency', 'registrationOpen', 'notificationEmail'];
  const updates = {};
  for (const f of allowed) if (req.body[f] !== undefined) updates[f] = req.body[f];
  if (!Object.keys(updates).length) throw new AppError('No valid settings fields provided.');
  await db.collection(COLLECTIONS.SETTINGS).doc('school').set({ ...updates, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  res.json({ ok: true });
});

module.exports = { getDashboard, reports, listNotifications, markNotificationRead, listAuditLogs, getSettings, updateSettings };
