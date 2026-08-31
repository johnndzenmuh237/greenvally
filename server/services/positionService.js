const { db, FieldValue } = require('../config/firebase');
const { COLLECTIONS } = require('../config/environment');
const { AppError } = require('../middleware/error-handler');
const { writeAudit } = require('../utils/auditLogger');

async function listPositions() {
  const [posSnap, empSnap] = await Promise.all([
    db.collection(COLLECTIONS.POSITIONS).get(),
    db.collection(COLLECTIONS.EMPLOYEES).where('status', '==', 'ACTIVE').get(),
  ]);
  const counts = {};
  empSnap.docs.forEach((d) => {
    const pid = d.data().positionId;
    counts[pid] = (counts[pid] || 0) + 1;
  });
  return posSnap.docs.map((d) => ({ id: d.id, ...d.data(), employeeCount: counts[d.id] || 0 }));
}

async function createPosition({ name, departmentId, description, defaultSalary }, actor) {
  if (!name) throw new AppError('Position name is required.');
  const ref = await db.collection(COLLECTIONS.POSITIONS).add({
    name, departmentId: departmentId || null, description: description || '', defaultSalary: defaultSalary || 0,
    status: 'ACTIVE', createdAt: FieldValue.serverTimestamp(),
  });
  await writeAudit({ user: actor, action: 'CREATE_POSITION', entity: COLLECTIONS.POSITIONS, entityId: ref.id, after: { name } });
  return { id: ref.id, name };
}

async function updatePosition(id, fields, actor) {
  const allowed = ['name', 'departmentId', 'description', 'defaultSalary', 'status'];
  const updates = {};
  for (const f of allowed) if (fields[f] !== undefined) updates[f] = fields[f];
  await db.collection(COLLECTIONS.POSITIONS).doc(id).update(updates);
  await writeAudit({ user: actor, action: 'UPDATE_POSITION', entity: COLLECTIONS.POSITIONS, entityId: id, after: updates });
}

async function listDepartments() {
  const snap = await db.collection(COLLECTIONS.DEPARTMENTS).get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

async function createDepartment({ name }, actor) {
  if (!name) throw new AppError('Department name is required.');
  const ref = await db.collection(COLLECTIONS.DEPARTMENTS).add({ name, createdAt: FieldValue.serverTimestamp() });
  await writeAudit({ user: actor, action: 'CREATE_DEPARTMENT', entity: COLLECTIONS.DEPARTMENTS, entityId: ref.id, after: { name } });
  return { id: ref.id, name };
}

module.exports = { listPositions, createPosition, updatePosition, listDepartments, createDepartment };
