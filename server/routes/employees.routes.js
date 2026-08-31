const router = require('express').Router();
const ctrl = require('../controllers/employeeController');
const { requireAuth } = require('../middleware/auth');
const { ADMIN_ROLES, HR_ROLES, allowRoles } = require('../middleware/roles');
const { publicWriteLimiter } = require('../middleware/rate-limit');

// Public application form + trimmed public teacher directory
router.post('/applications', publicWriteLimiter, ctrl.submitApplication);
router.get('/public/teachers', ctrl.publicTeachers);

// HR review pipeline
router.get('/applications', requireAuth, allowRoles(...HR_ROLES), ctrl.listApplications);
router.patch('/applications/:id/stage', requireAuth, allowRoles(...HR_ROLES), ctrl.updateApplicationStage);
router.post('/applications/:id/hire', requireAuth, allowRoles(...HR_ROLES), ctrl.hire);

// Employee directory
router.get('/', requireAuth, allowRoles(...HR_ROLES), ctrl.list);
router.get('/:id', requireAuth, ctrl.getOne);
router.post('/', requireAuth, allowRoles(...HR_ROLES), ctrl.createManual);
router.patch('/:id', requireAuth, allowRoles(...HR_ROLES), ctrl.update);

module.exports = router;
