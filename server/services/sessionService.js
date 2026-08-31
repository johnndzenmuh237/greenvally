const { db, FieldValue } = require('../config/firebase');
const { COLLECTIONS } = require('../config/environment');
const { AppError } = require('../middleware/error-handler');
const { writeAudit } = require('../utils/auditLogger');

async function listSessions() {
  const snap = await db.collection(COLLECTIONS.ACADEMIC_SESSIONS).orderBy('startDate', 'desc').get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

async function createSession({ name, startDate, endDate }, actor) {
  if (!name || !startDate || !endDate) throw new AppError('name, startDate and endDate are required.');
  const ref = await db.collection(COLLECTIONS.ACADEMIC_SESSIONS).add({
    name, startDate, endDate, status: 'ACTIVE', createdAt: FieldValue.serverTimestamp(),
  });
  await writeAudit({ user: actor, action: 'CREATE_SESSION', entity: COLLECTIONS.ACADEMIC_SESSIONS, entityId: ref.id, after: { name } });
  return { id: ref.id, name };
}

async function listTerms(sessionId) {
  let query = db.collection(COLLECTIONS.TERMS);
  if (sessionId) query = query.where('sessionId', '==', sessionId);
  const snap = await query.get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

async function createTerm({ sessionId, name, startDate, endDate }, actor) {
  if (!sessionId || !name) throw new AppError('sessionId and name are required.');
  const ref = await db.collection(COLLECTIONS.TERMS).add({
    sessionId, name, startDate, endDate, status: 'ACTIVE', createdAt: FieldValue.serverTimestamp(),
  });
  await writeAudit({ user: actor, action: 'CREATE_TERM', entity: COLLECTIONS.TERMS, entityId: ref.id, after: { name, sessionId } });
  return { id: ref.id, name };
}

module.exports = { listSessions, createSession, listTerms, createTerm };
