const { db, FieldValue } = require('../config/firebase');
const { COLLECTIONS } = require('../config/environment');
const nodemailer = require('nodemailer');

let transporter = null;
function getTransporter() {
  if (transporter) return transporter;
  if (!process.env.SMTP_HOST) return null;
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
  return transporter;
}

/**
 * Creates an in-app notification for a specific user (toUid) or an entire
 * role (toRole, e.g. all SCHOOL_ADMIN users). Optionally also emails it
 * when SMTP is configured — controllers don't need to know the difference.
 */
async function notify({ toUid = null, toRole = null, title, message, type = 'INFO', link = null, email = null }) {
  await db.collection(COLLECTIONS.NOTIFICATIONS).add({
    toUid,
    toRole,
    title,
    message,
    type,
    link,
    read: false,
    createdAt: FieldValue.serverTimestamp(),
  });

  const t = getTransporter();
  if (t && email) {
    try {
      await t.sendMail({
        from: process.env.SMTP_FROM || 'no-reply@school.local',
        to: email,
        subject: title,
        text: message,
      });
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error('[notificationService] email send failed:', e.message);
    }
  }
}

module.exports = { notify };
