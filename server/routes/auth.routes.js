const router = require('express').Router();
const ctrl = require('../controllers/authController');
const { requireAuth } = require('../middleware/auth');
const { ROLES, allowRoles } = require('../middleware/roles');

router.get('/me', requireAuth, ctrl.me);
router.post('/staff', requireAuth, allowRoles(ROLES.SUPER_ADMIN), ctrl.createStaffUser);
router.patch('/users/:uid/status', requireAuth, allowRoles(ROLES.SUPER_ADMIN), ctrl.setUserStatus);
router.get('/users', requireAuth, allowRoles(ROLES.SUPER_ADMIN, ROLES.SCHOOL_ADMIN), ctrl.listUsers);

module.exports = router;
