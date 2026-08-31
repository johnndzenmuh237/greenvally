const router = require('express').Router();
const classes = require('../controllers/classController');
const sessions = require('../controllers/sessionController');
const { requireAuth } = require('../middleware/auth');
const { ADMIN_ROLES, STAFF_ROLES, allowRoles } = require('../middleware/roles');

// Reference data (categories/classes/subjects/sessions/terms) is PUBLIC to
// read — the public website's Classes page and the online registration
// form both need it without requiring a login. Only mutations require auth.
router.get('/categories', classes.listCategories);
router.post('/categories', requireAuth, allowRoles(...ADMIN_ROLES), classes.createCategory);

router.get('/', classes.listClasses);
router.post('/', requireAuth, allowRoles(...ADMIN_ROLES), classes.createClass);
router.patch('/:id', requireAuth, allowRoles(...ADMIN_ROLES), classes.updateClass);
router.patch('/:id/archive', requireAuth, allowRoles(...ADMIN_ROLES), classes.archiveClass);
router.patch('/:id/assign-teacher', requireAuth, allowRoles(...ADMIN_ROLES), classes.assignTeacher);

router.get('/subjects/all', classes.listSubjects);
router.post('/subjects', requireAuth, allowRoles(...ADMIN_ROLES), classes.createSubject);

router.get('/sessions/all', sessions.listSessions);
router.post('/sessions', requireAuth, allowRoles(...ADMIN_ROLES), sessions.createSession);
router.get('/terms/all', sessions.listTerms);
router.post('/terms', requireAuth, allowRoles(...ADMIN_ROLES), sessions.createTerm);

module.exports = router;
