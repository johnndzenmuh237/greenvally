const { AppError } = require('./error-handler');

/**
 * Simple, dependency-free field validation. Usage:
 *   router.post('/x', validateBody(['name','email']), handler)
 * Keeps validation server-side and consistent — the frontend also
 * validates for UX, but this is what actually protects the database.
 */
function validateBody(requiredFields = []) {
  return (req, res, next) => {
    const missing = requiredFields.filter((f) => {
      const val = req.body ? req.body[f] : undefined;
      return val === undefined || val === null || val === '';
    });
    if (missing.length) {
      return next(new AppError(`Missing required field(s): ${missing.join(', ')}`));
    }
    next();
  };
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || '');
}

function isValidPhone(phone) {
  // Loose check for Cameroon-style numbers (with or without +237), adjustable.
  return /^(\+?237)?6\d{8}$/.test((phone || '').replace(/\s/g, ''));
}

function sanitizeString(str, maxLen = 500) {
  if (typeof str !== 'string') return str;
  return str.trim().slice(0, maxLen);
}

module.exports = { validateBody, isValidEmail, isValidPhone, sanitizeString };
