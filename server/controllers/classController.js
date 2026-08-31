const { asyncHandler } = require('../middleware/error-handler');
const svc = require('../services/classService');

module.exports = {
  listCategories: asyncHandler(async (req, res) => res.json(await svc.listCategories())),
  createCategory: asyncHandler(async (req, res) => res.status(201).json(await svc.createCategory(req.body, req.user))),

  listClasses: asyncHandler(async (req, res) => res.json(await svc.listClasses(req.query.categoryId))),
  createClass: asyncHandler(async (req, res) => res.status(201).json(await svc.createClass(req.body, req.user))),
  updateClass: asyncHandler(async (req, res) => { await svc.updateClass(req.params.id, req.body, req.user); res.json({ ok: true }); }),
  archiveClass: asyncHandler(async (req, res) => { await svc.archiveClass(req.params.id, req.user); res.json({ ok: true }); }),
  assignTeacher: asyncHandler(async (req, res) => { await svc.assignTeacher(req.params.id, req.body.employeeId, req.user); res.json({ ok: true }); }),

  listSubjects: asyncHandler(async (req, res) => res.json(await svc.listSubjects())),
  createSubject: asyncHandler(async (req, res) => res.status(201).json(await svc.createSubject(req.body, req.user))),
};
