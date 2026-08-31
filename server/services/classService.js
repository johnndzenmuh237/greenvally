const { db, FieldValue } = require('../config/firebase');
const { COLLECTIONS } = require('../config/environment');
const { AppError } = require('../middleware/error-handler');
const { writeAudit } = require('../utils/auditLogger');

// ---- Class categories (e.g. Nursery, Primary, Secondary — fully admin-defined) ----
async function listCategories() {
  const snap = await db.collection(COLLECTIONS.CLASS_CATEGORIES).orderBy('order', 'asc').get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}
async function createCategory({ name, order = 0 }, actor) {
  if (!name) throw new AppError('Category name is required.');
  const ref = await db.collection(COLLECTIONS.CLASS_CATEGORIES).add({ name, order, createdAt: FieldValue.serverTimestamp() });
  await writeAudit({ user: actor, action: 'CREATE_CLASS_CATEGORY', entity: COLLECTIONS.CLASS_CATEGORIES, entityId: ref.id, after: { name } });
  return { id: ref.id, name, order };
}

// ---- Classes ----
async function listClasses(categoryId) {
  let query = db.collection(COLLECTIONS.CLASSES);
  if (categoryId) query = query.where('categoryId', '==', categoryId);
  const snap = await query.get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

async function createClass({ name, categoryId, capacity, classTeacherId }, actor) {
  if (!name || !categoryId) throw new AppError('name and categoryId are required.');
  const ref = await db.collection(COLLECTIONS.CLASSES).add({
    name, categoryId, capacity: capacity || null, classTeacherId: classTeacherId || null,
    status: 'ACTIVE', createdAt: FieldValue.serverTimestamp(),
  });
  await writeAudit({ user: actor, action: 'CREATE_CLASS', entity: COLLECTIONS.CLASSES, entityId: ref.id, after: { name, categoryId } });
  return { id: ref.id, name, categoryId };
}

async function updateClass(id, fields, actor) {
  const allowed = ['name', 'capacity', 'classTeacherId', 'status'];
  const updates = {};
  for (const f of allowed) if (fields[f] !== undefined) updates[f] = fields[f];
  await db.collection(COLLECTIONS.CLASSES).doc(id).update(updates);
  await writeAudit({ user: actor, action: 'UPDATE_CLASS', entity: COLLECTIONS.CLASSES, entityId: id, after: updates });
}

async function archiveClass(id, actor) {
  await db.collection(COLLECTIONS.CLASSES).doc(id).update({ status: 'ARCHIVED' });
  await writeAudit({ user: actor, action: 'ARCHIVE_CLASS', entity: COLLECTIONS.CLASSES, entityId: id });
}

/** Assigns a teacher (employee) as the class teacher; also mirrors onto the employee's assignedClasses array. */
async function assignTeacher(classId, employeeId, actor) {
  const classRef = db.collection(COLLECTIONS.CLASSES).doc(classId);
  const empRef = db.collection(COLLECTIONS.EMPLOYEES).doc(employeeId);
  const [classSnap, empSnap] = await Promise.all([classRef.get(), empRef.get()]);
  if (!classSnap.exists) throw new AppError('Class not found.');
  if (!empSnap.exists) throw new AppError('Employee not found.');

  await db.runTransaction(async (tx) => {
    tx.update(classRef, { classTeacherId: employeeId });
    tx.update(empRef, { assignedClasses: FieldValue.arrayUnion(classId) });
  });
  await writeAudit({ user: actor, action: 'ASSIGN_TEACHER', entity: COLLECTIONS.CLASSES, entityId: classId, after: { employeeId } });
}

// ---- Subjects ----
async function listSubjects() {
  const snap = await db.collection(COLLECTIONS.SUBJECTS).get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}
async function createSubject({ name, classIds = [] }, actor) {
  if (!name) throw new AppError('Subject name is required.');
  const ref = await db.collection(COLLECTIONS.SUBJECTS).add({ name, classIds, createdAt: FieldValue.serverTimestamp() });
  await writeAudit({ user: actor, action: 'CREATE_SUBJECT', entity: COLLECTIONS.SUBJECTS, entityId: ref.id, after: { name } });
  return { id: ref.id, name };
}

module.exports = {
  listCategories, createCategory,
  listClasses, createClass, updateClass, archiveClass, assignTeacher,
  listSubjects, createSubject,
};
