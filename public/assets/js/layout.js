import { requireRole, logout, currentProfile } from './auth.js';
import { api } from './api.js';
import { initials, escapeHtml, formatDateTime } from './utils.js';

/**
 * Sidebar structure per portal (spec §38-40). Centralized here so adding
 * or renaming a nav item is a one-line change instead of editing dozens
 * of HTML files. `key` must match the `data-nav-key` on each page's
 * <body> tag so the active link highlights correctly.
 */
const NAV = {
  ADMIN: [
    { label: null, links: [{ key: 'dashboard', href: '/admin/dashboard.html', icon: '&#9632;', label: 'Dashboard' }] },
    { label: 'Students', links: [
      { key: 'students', href: '/admin/students.html', icon: '&#128101;', label: 'All Students' },
      { key: 'student-applications', href: '/admin/student-applications.html', icon: '&#128203;', label: 'Applications' },
      { key: 'classes-students', href: '/admin/students.html#by-class', icon: '&#127979;', label: 'Classes' },
      { key: 'student-attendance', href: '/admin/student-attendance.html', icon: '&#128197;', label: 'Attendance' },
    ]},
    { label: 'Academics', links: [
      { key: 'classes', href: '/admin/classes.html', icon: '&#127891;', label: 'Classes' },
      { key: 'subjects', href: '/admin/subjects.html', icon: '&#128218;', label: 'Subjects' },
      { key: 'academic-sessions', href: '/admin/academic-sessions.html', icon: '&#128197;', label: 'Academic Sessions' },
      { key: 'terms', href: '/admin/terms.html', icon: '&#128198;', label: 'Terms' },
    ]},
    { label: 'Finance', links: [
      { key: 'fee-structures', href: '/admin/fee-structures.html', icon: '&#128176;', label: 'Fee Structures' },
      { key: 'invoices', href: '/admin/invoices.html', icon: '&#129534;', label: 'Invoices' },
      { key: 'payments', href: '/admin/payments.html', icon: '&#128179;', label: 'Payments' },
      { key: 'outstanding-fees', href: '/admin/outstanding-fees.html', icon: '&#9888;', label: 'Outstanding Fees' },
      { key: 'installments', href: '/admin/installments.html', icon: '&#128202;', label: 'Installments' },
      { key: 'financial-reports', href: '/admin/financial-reports.html', icon: '&#128200;', label: 'Financial Reports' },
    ]},
    { label: 'Employees', links: [
      { key: 'employees', href: '/admin/employees.html', icon: '&#128188;', label: 'All Employees' },
      { key: 'employee-applications', href: '/admin/employee-applications.html', icon: '&#128203;', label: 'Applications' },
      { key: 'teachers', href: '/admin/teachers.html', icon: '&#127979;', label: 'Teachers' },
      { key: 'positions', href: '/admin/positions.html', icon: '&#127942;', label: 'Positions' },
      { key: 'departments', href: '/admin/departments.html', icon: '&#127970;', label: 'Departments' },
      { key: 'employee-attendance', href: '/admin/employee-attendance.html', icon: '&#128197;', label: 'Attendance' },
    ]},
    { label: 'Payroll', links: [
      { key: 'salaries', href: '/admin/salaries.html', icon: '&#128181;', label: 'Salary Management' },
      { key: 'payroll', href: '/admin/payroll.html', icon: '&#128179;', label: 'Payroll' },
      { key: 'salary-history', href: '/admin/salary-history.html', icon: '&#128337;', label: 'Salary History' },
    ]},
    { label: 'Reports', links: [
      { key: 'reports', href: '/admin/reports.html', icon: '&#128202;', label: 'All Reports' },
      { key: 'employee-reports', href: '/admin/employee-reports.html', icon: '&#128203;', label: 'Employee Reports' },
      { key: 'attendance-reports', href: '/admin/attendance-reports.html', icon: '&#128197;', label: 'Attendance Reports' },
    ]},
    { label: null, links: [
      { key: 'notifications', href: '/admin/notifications.html', icon: '&#128276;', label: 'Notifications' },
      { key: 'audit-logs', href: '/admin/audit-logs.html', icon: '&#128272;', label: 'Audit Logs' },
      { key: 'settings', href: '/admin/settings.html', icon: '&#9881;', label: 'Settings' },
    ]},
  ],
  TEACHER: [
    { label: null, links: [
      { key: 'dashboard', href: '/teacher/dashboard.html', icon: '&#9632;', label: 'Dashboard' },
      { key: 'classes', href: '/teacher/classes.html', icon: '&#127891;', label: 'My Classes' },
      { key: 'students', href: '/teacher/students.html', icon: '&#128101;', label: 'My Students' },
      { key: 'attendance', href: '/teacher/attendance.html', icon: '&#128197;', label: 'Attendance' },
      { key: 'schedule', href: '/teacher/schedule.html', icon: '&#128336;', label: 'Schedule' },
      { key: 'profile', href: '/teacher/profile.html', icon: '&#128100;', label: 'My Profile' },
    ]},
  ],
  EMPLOYEE: [
    { label: null, links: [
      { key: 'dashboard', href: '/employee/dashboard.html', icon: '&#9632;', label: 'Dashboard' },
      { key: 'attendance', href: '/employee/attendance.html', icon: '&#128197;', label: 'Attendance' },
      { key: 'schedule', href: '/employee/schedule.html', icon: '&#128336;', label: 'Schedule' },
      { key: 'salary', href: '/employee/salary.html', icon: '&#128181;', label: 'Salary' },
      { key: 'profile', href: '/employee/profile.html', icon: '&#128100;', label: 'My Profile' },
    ]},
  ],
  STUDENT: [
    { label: null, links: [
      { key: 'dashboard', href: '/student/dashboard.html', icon: '&#9632;', label: 'Dashboard' },
      { key: 'fees', href: '/student/fees.html', icon: '&#128176;', label: 'Fees' },
      { key: 'invoices', href: '/student/invoices.html', icon: '&#129534;', label: 'Invoices' },
      { key: 'payments', href: '/student/payments.html', icon: '&#128179;', label: 'Payment History' },
      { key: 'receipts', href: '/student/receipts.html', icon: '&#128196;', label: 'Receipts' },
      { key: 'attendance', href: '/student/attendance.html', icon: '&#128197;', label: 'Attendance' },
      { key: 'documents', href: '/student/documents.html', icon: '&#128193;', label: 'Documents' },
      { key: 'profile', href: '/student/profile.html', icon: '&#128100;', label: 'My Profile' },
    ]},
  ],
};

const ROLE_GROUPS = {
  ADMIN: ['SUPER_ADMIN', 'SCHOOL_ADMIN', 'ACCOUNTANT', 'HR'],
  TEACHER: ['TEACHER'],
  STUDENT: ['STUDENT'],
  EMPLOYEE: ['TEACHER'], // non-teaching employees currently sign in via the same TEACHER role; portal reuses this shell
};

function renderSidebar(portal, activeKey) {
  const groups = NAV[portal] || [];
  return groups.map((g) => `
    <div class="nav-group">
      ${g.label ? `<div class="nav-group-label">${g.label}</div>` : ''}
      ${g.links.map((l) => `<a class="nav-link ${l.key === activeKey ? 'is-active' : ''}" href="${l.href}"><span class="icon">${l.icon}</span> ${l.label}</a>`).join('')}
    </div>
  `).join('');
}

function wireDrawer() {
  const sidebar = document.getElementById('appSidebar');
  const backdrop = document.getElementById('sidebarBackdrop');
  const toggles = document.querySelectorAll('[data-drawer-target="#appSidebar"]');

  const open = () => { sidebar?.classList.add('is-open'); backdrop?.classList.add('is-open'); document.body.style.overflow = 'hidden'; };
  const close = () => { sidebar?.classList.remove('is-open'); backdrop?.classList.remove('is-open'); document.body.style.overflow = ''; };

  toggles.forEach((btn) => btn.addEventListener('click', () => (sidebar?.classList.contains('is-open') ? close() : open())));
  backdrop?.addEventListener('click', close);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  // Close drawer automatically after navigating (mobile UX).
  document.querySelectorAll('#appSidebar .nav-link').forEach((a) => a.addEventListener('click', close));
}

async function wireNotifications(profile) {
  const bell = document.getElementById('notifBell');
  const panel = document.getElementById('notifPanel');
  if (!bell || !panel) return;

  bell.addEventListener('click', async (e) => {
    e.stopPropagation();
    const isOpen = !panel.classList.contains('hidden');
    if (isOpen) { panel.classList.add('hidden'); return; }
    panel.classList.remove('hidden');
    panel.innerHTML = '<div class="notif-item">Loading…</div>';
    try {
      const items = await api.get('/notifications');
      panel.innerHTML = items.length
        ? items.slice(0, 20).map((n) => `
            <div class="notif-item ${n.read ? '' : 'unread'}">
              <div class="title">${escapeHtml(n.title)}</div>
              <div>${escapeHtml(n.message)}</div>
              <div class="text-muted" style="margin-top:4px;font-size:.75rem;">${formatDateTime(n.createdAt)}</div>
            </div>`).join('')
        : '<div class="notif-item text-muted">No notifications yet.</div>';
    } catch {
      panel.innerHTML = '<div class="notif-item text-muted">Could not load notifications.</div>';
    }
  });
  document.addEventListener('click', () => panel.classList.add('hidden'));
}

/**
 * Call this at the top of every portal page's module script:
 *   const profile = await initPortalLayout({ portal: 'ADMIN', activeKey: 'dashboard' });
 * It guards the route (redirects to /login.html if unauthorized), injects
 * the sidebar links, wires the mobile drawer + notification bell + logout,
 * and returns the signed-in user's profile.
 */
export async function initPortalLayout({ portal, activeKey }) {
  const profile = await requireRole(ROLE_GROUPS[portal]);

  const navEl = document.getElementById('sidebarNav');
  if (navEl) navEl.innerHTML = renderSidebar(portal, activeKey);

  const nameEl = document.getElementById('userName');
  const avatarEl = document.getElementById('userAvatar');
  if (nameEl) nameEl.textContent = profile.name || profile.email;
  if (avatarEl) avatarEl.textContent = initials(...(profile.name || profile.email || '?').split(' '));

  document.getElementById('logoutBtn')?.addEventListener('click', (e) => { e.preventDefault(); logout(); });

  wireDrawer();
  wireNotifications(profile);
  return profile;
}

export { currentProfile };
