/**
 * Small, dependency-free helpers shared by every page script.
 * Exported as ES module functions AND attached to window.SMSUtils so
 * plain (non-module) inline scripts can use them too.
 */
export function formatCurrency(amount, currency) {
  const c = currency || (window.SMS_CONFIG && window.SMS_CONFIG.CURRENCY) || 'FCFA';
  const n = Number(amount || 0);
  return `${n.toLocaleString('en-US')} ${c}`;
}

export function formatDate(value) {
  if (!value) return '—';
  const d = value?.toDate ? value.toDate() : new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatDateTime(value) {
  if (!value) return '—';
  const d = value?.toDate ? value.toDate() : new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function initials(first, last) {
  return `${(first || '?')[0] || ''}${(last || '')[0] || ''}`.toUpperCase();
}

const STATUS_BADGE = {
  NOT_PAID: 'badge-danger', PARTIALLY_PAID: 'badge-warning', FULLY_PAID: 'badge-success', OVERPAID: 'badge-info',
  PENDING: 'badge-warning', APPROVED: 'badge-success', REJECTED: 'badge-danger', REGISTERED: 'badge-info',
  ACTIVE: 'badge-success', SUSPENDED: 'badge-warning', GRADUATED: 'badge-info', WITHDRAWN: 'badge-neutral',
  PRESENT: 'badge-success', ABSENT: 'badge-danger', LATE: 'badge-warning', LEAVE: 'badge-neutral',
  RECEIVED: 'badge-info', SHORTLISTED: 'badge-info', INTERVIEW: 'badge-warning', HIRED: 'badge-success', PAID: 'badge-success',
};
export function statusBadge(status) {
  const cls = STATUS_BADGE[status] || 'badge-neutral';
  const label = (status || '').replace(/_/g, ' ');
  return `<span class="badge ${cls}">${label}</span>`;
}

export function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function debounce(fn, wait = 300) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), wait); };
}

export function toast(message, type = 'info') {
  let region = document.querySelector('.toast-region');
  if (!region) {
    region = document.createElement('div');
    region.className = 'toast-region';
    document.body.appendChild(region);
  }
  const el = document.createElement('div');
  el.className = `toast ${type === 'success' ? 'toast-success' : type === 'error' ? 'toast-error' : ''}`;
  el.textContent = message;
  region.appendChild(el);
  setTimeout(() => el.remove(), 4200);
}

export function qs(sel, root = document) { return root.querySelector(sel); }
export function qsa(sel, root = document) { return Array.from(root.querySelectorAll(sel)); }

window.SMSUtils = { formatCurrency, formatDate, formatDateTime, initials, statusBadge, escapeHtml, debounce, toast, qs, qsa };
