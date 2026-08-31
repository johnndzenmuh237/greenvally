const { asyncHandler } = require('../middleware/error-handler');
const employeeSvc = require('../services/employeeService');
const applicationSvc = require('../services/employeeApplicationService');
const positionSvc = require('../services/positionService');

module.exports = {
  // PUBLIC — a trimmed-down teacher directory for the public website
  // (name + position only, no phone/salary/address).
  publicTeachers: asyncHandler(async (req, res) => {
    const all = await employeeSvc.listEmployees({});
    res.json(all.filter((e) => e.status === 'ACTIVE').map((e) => ({
      id: e.id, firstName: e.firstName, lastName: e.lastName, photoUrl: e.photoUrl, positionId: e.positionId,
    })));
  }),

  // Employees
  list: asyncHandler(async (req, res) => res.json(await employeeSvc.listEmployees(req.query))),
  getOne: asyncHandler(async (req, res) => res.json(await employeeSvc.getEmployeeProfile(req.params.id))),
  createManual: asyncHandler(async (req, res) => res.status(201).json(await employeeSvc.createEmployeeManually(req.body, req.user))),
  update: asyncHandler(async (req, res) => { await employeeSvc.updateEmployee(req.params.id, req.body, req.user); res.json({ ok: true }); }),

  // Applications
  submitApplication: asyncHandler(async (req, res) => res.status(201).json(await applicationSvc.submitApplication(req.body))),
  listApplications: asyncHandler(async (req, res) => res.json(await applicationSvc.listApplications(req.query.status))),
  updateApplicationStage: asyncHandler(async (req, res) => { await applicationSvc.updateApplicationStage(req.params.id, req.body.status, req.user); res.json({ ok: true }); }),
  hire: asyncHandler(async (req, res) => res.json(await applicationSvc.hireFromApplication({ applicationId: req.params.id, ...req.body }, req.user))),

  // Positions & departments
  listPositions: asyncHandler(async (req, res) => res.json(await positionSvc.listPositions())),
  createPosition: asyncHandler(async (req, res) => res.status(201).json(await positionSvc.createPosition(req.body, req.user))),
  updatePosition: asyncHandler(async (req, res) => { await positionSvc.updatePosition(req.params.id, req.body, req.user); res.json({ ok: true }); }),
  listDepartments: asyncHandler(async (req, res) => res.json(await positionSvc.listDepartments())),
  createDepartment: asyncHandler(async (req, res) => res.status(201).json(await positionSvc.createDepartment(req.body, req.user))),
};
