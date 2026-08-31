function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || '');
}

function isValidPhone(phone) {
  return /^(\+?237)?6\d{8}$/.test((phone || '').replace(/\s/g, ''));
}

function isPositiveNumber(n) {
  return typeof n === 'number' && Number.isFinite(n) && n >= 0;
}

function isNonEmptyString(s) {
  return typeof s === 'string' && s.trim().length > 0;
}

function isValidDate(dateStr) {
  return !Number.isNaN(Date.parse(dateStr));
}

module.exports = { isValidEmail, isValidPhone, isPositiveNumber, isNonEmptyString, isValidDate };
