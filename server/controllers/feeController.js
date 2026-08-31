const { asyncHandler } = require('../middleware/error-handler');
const feeSvc = require('../services/feeService');
const { createInvoiceForStudent } = require('../services/invoiceService');

module.exports = {
  createFeeStructure: asyncHandler(async (req, res) => res.status(201).json(await feeSvc.createFeeStructure(req.body, req.user))),
  listFeeStructures: asyncHandler(async (req, res) => res.json(await feeSvc.listFeeStructures(req.query))),

  createInvoice: asyncHandler(async (req, res) => res.status(201).json(await createInvoiceForStudent(req.body))),
  listInvoices: asyncHandler(async (req, res) => res.json(await feeSvc.listInvoices(req.query))),
  getInvoice: asyncHandler(async (req, res) => res.json(await feeSvc.getInvoice(req.params.id))),
  listOutstanding: asyncHandler(async (req, res) => res.json(await feeSvc.listOutstanding())),
};
