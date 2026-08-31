require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');

const { ENV } = require('./config/environment');
const { errorHandler } = require('./middleware/error-handler');
const { apiLimiter } = require('./middleware/rate-limit');

const authRoutes = require('./routes/auth.routes');
const studentsRoutes = require('./routes/students.routes');
const classesRoutes = require('./routes/classes.routes');
const feesRoutes = require('./routes/fees.routes');
const paymentsRoutes = require('./routes/payments.routes');
const attendanceRoutes = require('./routes/attendance.routes');
const employeesRoutes = require('./routes/employees.routes');
const positionsRoutes = require('./routes/positions.routes');
const payrollRoutes = require('./routes/payroll.routes');
const miscRoutes = require('./routes/misc.routes');

const app = express();

// ---- Security & plumbing ----
app.use(helmet());
app.use(compression());
app.use(morgan(ENV.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(
  cors({
    origin: ENV.CLIENT_ORIGINS.length ? ENV.CLIENT_ORIGINS : true,
    credentials: true,
  })
);

// Campay webhook needs the raw body available if signature verification is
// added later; JSON parsing is otherwise fine since we re-verify via API call.
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/api', apiLimiter);

// ---- Health check (used by hosting platforms + uptime monitors) ----
app.get('/api/health', (req, res) => res.json({ ok: true, time: new Date().toISOString() }));

// ---- Feature routers ----
app.use('/api/auth', authRoutes);
app.use('/api', studentsRoutes); // exposes /api/students, /api/applications
app.use('/api/classes', classesRoutes);
app.use('/api/fees', feesRoutes);
app.use('/api/payments', paymentsRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/employees', employeesRoutes);
app.use('/api/positions', positionsRoutes);
app.use('/api/payroll', payrollRoutes);
app.use('/api', miscRoutes); // exposes /api/dashboard, /api/reports/*, /api/notifications, /api/audit-logs, /api/settings

// ---- 404 + error handling ----
app.use('/api', (req, res) => res.status(404).json({ error: 'Endpoint not found.' }));
app.use(errorHandler);

module.exports = app;
