const router = require('express').Router();
const students = require('../controllers/studentController');
const applications = require('../controllers/applicationController');
const { requireAuth } = require('../middleware/auth');
const { ROLES, allowRoles, ADMIN_ROLES, STAFF_ROLES } = require('../middleware/roles');
const { publicWriteLimiter } = require('../middleware/rate-limit');

// ---- Public ----
router.post('/applications', publicWriteLimiter, applications.submit);

// ---- Admin: applications review ----
router.get('/applications', requireAuth, allowRoles(...ADMIN_ROLES), applications.list);
router.get('/applications/:id', requireAuth, allowRoles(...ADMIN_ROLES), applications.getOne);
router.patch('/applications/:id/decision', requireAuth, allowRoles(...ADMIN_ROLES), applications.decide);

// ---- Students directory & profile ----
router.get('/students', requireAuth, allowRoles(...STAFF_ROLES, ROLES.TEACHER), students.list);
router.get('/students/by-class', requireAuth, allowRoles(...STAFF_ROLES, ROLES.TEACHER), students.byClass);
router.get('/students/:id', requireAuth, students.getOne); // a STUDENT role can only fetch their own via req.user.linkedStudentId enforced client-side + firestore rules
router.patch('/students/:id', requireAuth, allowRoles(...ADMIN_ROLES), students.update);
router.patch('/students/:id/class', requireAuth, allowRoles(...ADMIN_ROLES), students.transfer);
router.patch('/students/:id/status', requireAuth, allowRoles(...ADMIN_ROLES), students.setStatus);

module.exports = router;
