const router = require('express').Router();
const ctrl = require('../controllers/employeeController'); // positions live alongside employee controller
const { requireAuth } = require('../middleware/auth');
const { ADMIN_ROLES, HR_ROLES, allowRoles } = require('../middleware/roles');

router.get('/', ctrl.listPositions); // public: powers the public Teachers page position labels
router.post('/', requireAuth, allowRoles(...HR_ROLES), ctrl.createPosition);
router.patch('/:id', requireAuth, allowRoles(...HR_ROLES), ctrl.updatePosition);

router.get('/departments/all', requireAuth, ctrl.listDepartments);
router.post('/departments', requireAuth, allowRoles(...HR_ROLES), ctrl.createDepartment);

module.exports = router;
