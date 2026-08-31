const router = require('express').Router();
const payments = require('../controllers/paymentController');
const { requireAuth } = require('../middleware/auth');
const { FINANCE_ROLES, allowRoles } = require('../middleware/roles');
const { webhookLimiter } = require('../middleware/rate-limit');

// Student/parent initiates + polls their own payment.
router.post('/create', requireAuth, payments.create);
router.get('/verify/:campayReference', requireAuth, payments.verify);

// Campay calls this directly — no user session exists for a server-to-server
// webhook, so it cannot require our Firebase auth. Integrity instead comes
// from re-querying Campay's own status API for every call (see controller).
router.post('/webhook', webhookLimiter, payments.webhook);

// Accountant recording cash/bank-transfer payments.
router.post('/manual', requireAuth, allowRoles(...FINANCE_ROLES), payments.recordManualPayment);

router.get('/', requireAuth, payments.listPayments);
router.get('/:id/receipt', requireAuth, payments.downloadReceipt);

module.exports = router;
