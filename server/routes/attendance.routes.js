const router = require('express').Router();
const ctrl = require('../controllers/attendanceController');
const { requireAuth } = require('../middleware/auth');
const { ADMIN_ROLES, HR_ROLES, ROLES, allowRoles } = require('../middleware/roles');

router.post('/student/mark', requireAuth, allowRoles(...ADMIN_ROLES, ROLES.TEACHER), ctrl.markStudent);
router.get('/student', requireAuth, ctrl.listStudent);

router.post('/employee/check-in', requireAuth, allowRoles(ROLES.TEACHER, ...HR_ROLES), ctrl.checkIn);
router.post('/employee/check-out', requireAuth, allowRoles(ROLES.TEACHER, ...HR_ROLES), ctrl.checkOut);
router.post('/employee/mark', requireAuth, allowRoles(...HR_ROLES), ctrl.markEmployee);
router.get('/employee', requireAuth, allowRoles(...HR_ROLES, ROLES.TEACHER), ctrl.listEmployee);
router.get('/employee/today-summary', requireAuth, allowRoles(...ADMIN_ROLES, ...HR_ROLES), ctrl.todaySummary);

module.exports = router;
