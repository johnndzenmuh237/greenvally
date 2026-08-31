const { db, FieldValue } = require('../config/firebase');
const { COLLECTIONS } = require('../config/environment');

/**
 * Records an immutable audit trail entry. Called from services after any
 * state-changing action. Audit logs are read-only via the API for every
 * role (see api/reports and the admin audit-logs page) — no update/delete
 * endpoint exists for this collection, and firestore.rules also denies
 * direct client writes to it.
 */
async function writeAudit({ user, action, entity, entityId, before = null, after = null, req = null }) {
  await db.collection(COLLECTIONS.AUDIT_LOGS).add({
    userId: user?.uid || 'system',
    userName: user?.name || 'System',
    userRole: user?.role || 'SYSTEM',
    action,
    entity,
    entityId: entityId || null,
    before,
    after,
    ip: req ? (req.headers['x-forwarded-for'] || req.socket?.remoteAddress || null) : null,
    userAgent: req ? req.headers['user-agent'] || null : null,
    timestamp: FieldValue.serverTimestamp(),
  });
}

module.exports = { writeAudit };
