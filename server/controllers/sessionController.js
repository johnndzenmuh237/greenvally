const { asyncHandler } = require('../middleware/error-handler');
const svc = require('../services/sessionService');

module.exports = {
  listSessions: asyncHandler(async (req, res) => res.json(await svc.listSessions())),
  createSession: asyncHandler(async (req, res) => res.status(201).json(await svc.createSession(req.body, req.user))),
  listTerms: asyncHandler(async (req, res) => res.json(await svc.listTerms(req.query.sessionId))),
  createTerm: asyncHandler(async (req, res) => res.status(201).json(await svc.createTerm(req.body, req.user))),
};
