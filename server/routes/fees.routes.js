const router = require('express').Router();
const fees = require('../controllers/feeController');
const { requireAuth } = require('../middleware/auth');
const { ADMIN_ROLES, FINANCE_ROLES, allowRoles } = require('../middleware/roles');

router.get('/structures', requireAuth, fees.listFeeStructures);
router.post('/structures', requireAuth, allowRoles(...ADMIN_ROLES), fees.createFeeStructure);

router.get('/invoices', requireAuth, fees.listInvoices);
router.get('/invoices/outstanding', requireAuth, allowRoles(...FINANCE_ROLES), fees.listOutstanding);
router.get('/invoices/:id', requireAuth, fees.getInvoice);
router.post('/invoices', requireAuth, allowRoles(...FINANCE_ROLES), fees.createInvoice);

module.exports = router;
