const router = require('express').Router();
const ctrl = require('../controllers/payrollController');
const { requireAuth } = require('../middleware/auth');
const { ADMIN_ROLES, HR_ROLES, FINANCE_ROLES, allowRoles } = require('../middleware/roles');

router.post('/salary', requireAuth, allowRoles(...HR_ROLES), ctrl.updateSalary);
router.get('/salary/:employeeId/history', requireAuth, allowRoles(...HR_ROLES, ...FINANCE_ROLES), ctrl.salaryHistory);

router.post('/runs', requireAuth, allowRoles(...ADMIN_ROLES, ...HR_ROLES), ctrl.generate);
router.get('/runs', requireAuth, allowRoles(...ADMIN_ROLES, ...HR_ROLES, ...FINANCE_ROLES), ctrl.listRuns);
router.get('/runs/:runId/items', requireAuth, allowRoles(...ADMIN_ROLES, ...HR_ROLES, ...FINANCE_ROLES), ctrl.listItems);
router.patch('/items/:itemId/approve', requireAuth, allowRoles(...ADMIN_ROLES, ...FINANCE_ROLES), ctrl.approveItem);
router.patch('/items/:itemId/pay', requireAuth, allowRoles(...ADMIN_ROLES, ...FINANCE_ROLES), ctrl.payItem);

module.exports = router;
