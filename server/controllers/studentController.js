const { asyncHandler } = require('../middleware/error-handler');
const studentService = require('../services/studentService');

const list = asyncHandler(async (req, res) => {
  const { classId, registrationStatus, academicSessionId, gender, q } = req.query;
  const students = await studentService.listStudents({ classId, registrationStatus, academicSessionId, gender, q });
  res.json(students);
});

const byClass = asyncHandler(async (req, res) => {
  res.json(await studentService.studentsByClass());
});

const getOne = asyncHandler(async (req, res) => {
  res.json(await studentService.getStudentProfile(req.params.id));
});

const update = asyncHandler(async (req, res) => {
  await studentService.updateStudent(req.params.id, req.body, req.user);
  res.json({ ok: true });
});

const transfer = asyncHandler(async (req, res) => {
  await studentService.transferClass(req.params.id, req.body.classId, req.user);
  res.json({ ok: true });
});

const setStatus = asyncHandler(async (req, res) => {
  await studentService.setRegistrationStatus(req.params.id, req.body.registrationStatus, req.user);
  res.json({ ok: true });
});

module.exports = { list, byClass, getOne, update, transfer, setStatus };
