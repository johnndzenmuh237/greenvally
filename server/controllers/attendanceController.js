const { asyncHandler } = require('../middleware/error-handler');
const svc = require('../services/attendanceService');

module.exports = {
  markStudent: asyncHandler(async (req, res) => { await svc.markStudentAttendance(req.body, req.user); res.json({ ok: true }); }),
  listStudent: asyncHandler(async (req, res) => res.json(await svc.listStudentAttendance(req.query))),

  checkIn: asyncHandler(async (req, res) => res.json(await svc.checkIn(req.user.linkedEmployeeId))),
  checkOut: asyncHandler(async (req, res) => res.json(await svc.checkOut(req.user.linkedEmployeeId))),
  markEmployee: asyncHandler(async (req, res) => { await svc.markEmployeeAttendance(req.body, req.user); res.json({ ok: true }); }),
  listEmployee: asyncHandler(async (req, res) => res.json(await svc.listEmployeeAttendance(req.query))),
  todaySummary: asyncHandler(async (req, res) => res.json(await svc.todaySummary())),
};
