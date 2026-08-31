const { asyncHandler } = require('../middleware/error-handler');
const svc = require('../services/payrollService');

module.exports = {
  updateSalary: asyncHandler(async (req, res) => res.status(201).json(await svc.updateSalary(req.body, req.user))),
  salaryHistory: asyncHandler(async (req, res) => res.json(await svc.getSalaryHistory(req.params.employeeId))),

  generate: asyncHandler(async (req, res) => res.status(201).json(await svc.generatePayroll(req.body, req.user))),
  approveItem: asyncHandler(async (req, res) => { await svc.approvePayrollItem(req.params.itemId, req.user); res.json({ ok: true }); }),
  payItem: asyncHandler(async (req, res) => { await svc.markPayrollItemPaid(req.params.itemId, req.user); res.json({ ok: true }); }),
  listRuns: asyncHandler(async (req, res) => res.json(await svc.listPayrollRuns())),
  listItems: asyncHandler(async (req, res) => res.json(await svc.listPayrollItems(req.params.runId))),
};
