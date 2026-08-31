/**
 * Central place for environment-derived config and Firestore collection
 * names, so nothing is hard-coded/duplicated across controllers, services,
 * api/ functions, and functions/ (Cloud Functions).
 */
require('dotenv').config();

const COLLECTIONS = {
  USERS: 'users',
  STUDENTS: 'students',
  STUDENT_APPLICATIONS: 'studentApplications',
  CLASSES: 'classes',
  CLASS_CATEGORIES: 'classCategories',
  SUBJECTS: 'subjects',
  ACADEMIC_SESSIONS: 'academicSessions',
  TERMS: 'terms',
  FEE_STRUCTURES: 'feeStructures',
  INVOICES: 'invoices',
  PAYMENTS: 'payments',
  STUDENT_ATTENDANCE: 'studentAttendance',
  EMPLOYEES: 'employees',
  EMPLOYEE_APPLICATIONS: 'employeeApplications',
  POSITIONS: 'positions',
  DEPARTMENTS: 'departments',
  EMPLOYEE_ATTENDANCE: 'employeeAttendance',
  SALARY_HISTORY: 'salaryHistory',
  PAYROLL_RUNS: 'payrollRuns',
  PAYROLL_ITEMS: 'payrollItems',
  NOTIFICATIONS: 'notifications',
  AUDIT_LOGS: 'auditLogs',
  SETTINGS: 'settings',
  COUNTERS: 'counters',
};

const ENV = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  CLIENT_ORIGINS: (process.env.CLIENT_ORIGIN || '').split(',').map((s) => s.trim()).filter(Boolean),
  CURRENCY: process.env.SCHOOL_CURRENCY || 'FCFA',
  TIMEZONE: process.env.DEFAULT_TIMEZONE || 'Africa/Douala',
};

module.exports = { COLLECTIONS, ENV };
