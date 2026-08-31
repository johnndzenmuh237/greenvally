const { db } = require('../config/firebase');
const { COLLECTIONS } = require('../config/environment');

/**
 * Atomically generates the next sequential, human-readable ID for a given
 * prefix (e.g. "STU" -> STU-0001, STU-0002, ...) using a Firestore
 * transaction on counters/{prefix}. This guarantees Student IDs,
 * Application numbers, Employee IDs, Invoice/Receipt numbers are always
 * unique even under concurrent requests.
 */
async function nextId(prefix, pad = 4) {
  const ref = db.collection(COLLECTIONS.COUNTERS).doc(prefix);
  const next = await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const current = snap.exists ? snap.data().value || 0 : 0;
    const value = current + 1;
    tx.set(ref, { value }, { merge: true });
    return value;
  });
  return `${prefix}-${String(next).padStart(pad, '0')}`;
}

module.exports = { nextId };
