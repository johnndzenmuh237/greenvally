const router = require('express').Router();
const ctrl = require('../controllers/miscController');
const { requireAuth } = require('../middleware/auth');
const { ADMIN_ROLES, FINANCE_ROLES, HR_ROLES, allowRoles } = require('../middleware/roles');

router.get('/dashboard', requireAuth, allowRoles(...ADMIN_ROLES, ...FINANCE_ROLES, ...HR_ROLES), ctrl.getDashboard);

router.get('/reports/students', requireAuth, allowRoles(...ADMIN_ROLES), ctrl.reports.students);
router.get('/reports/financial', requireAuth, allowRoles(...ADMIN_ROLES, ...FINANCE_ROLES), ctrl.reports.financial);
router.get('/reports/employees', requireAuth, allowRoles(...ADMIN_ROLES, ...HR_ROLES), ctrl.reports.employees);
router.get('/reports/attendance', requireAuth, allowRoles(...ADMIN_ROLES, ...HR_ROLES), ctrl.reports.attendance);

router.get('/notifications', requireAuth, ctrl.listNotifications);
router.patch('/notifications/:id/read', requireAuth, ctrl.markNotificationRead);

router.get('/audit-logs', requireAuth, allowRoles(...ADMIN_ROLES), ctrl.listAuditLogs);

router.get('/settings', ctrl.getSettings); // public: powers the public site (school name/logo/contact)
router.patch('/settings', requireAuth, allowRoles(...ADMIN_ROLES), ctrl.updateSettings);

module.exports = router;
