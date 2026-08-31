/**
 * Role-based access control.
 * Usage: router.get('/x', requireAuth, allowRoles('SUPER_ADMIN', 'SCHOOL_ADMIN'), handler)
 */
const ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  SCHOOL_ADMIN: 'SCHOOL_ADMIN',
  ACCOUNTANT: 'ACCOUNTANT',
  HR: 'HR',
  TEACHER: 'TEACHER',
  STUDENT: 'STUDENT',
};

const ADMIN_ROLES = [ROLES.SUPER_ADMIN, ROLES.SCHOOL_ADMIN];
const STAFF_ROLES = [ROLES.SUPER_ADMIN, ROLES.SCHOOL_ADMIN, ROLES.ACCOUNTANT, ROLES.HR];
const FINANCE_ROLES = [ROLES.SUPER_ADMIN, ROLES.SCHOOL_ADMIN, ROLES.ACCOUNTANT];
const HR_ROLES = [ROLES.SUPER_ADMIN, ROLES.SCHOOL_ADMIN, ROLES.HR];

function allowRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'You do not have permission to perform this action.' });
    }
    next();
  };
}

module.exports = { ROLES, ADMIN_ROLES, STAFF_ROLES, FINANCE_ROLES, HR_ROLES, allowRoles };
