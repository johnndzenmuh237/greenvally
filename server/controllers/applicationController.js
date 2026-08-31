const { asyncHandler } = require('../middleware/error-handler');
const registrationService = require('../services/registrationService');

const submit = asyncHandler(async (req, res) => {
  const result = await registrationService.submitApplication(req.body);
  res.status(201).json(result);
});

const list = asyncHandler(async (req, res) => {
  res.json(await registrationService.listApplications(req.query.status));
});

const getOne = asyncHandler(async (req, res) => {
  res.json(await registrationService.getApplication(req.params.id));
});

const decide = asyncHandler(async (req, res) => {
  const result = await registrationService.decideApplication({
    applicationId: req.params.id,
    decision: req.body.decision,
    note: req.body.note,
    reviewer: req.user,
  });
  res.json(result);
});

module.exports = { submit, list, getOne, decide };
