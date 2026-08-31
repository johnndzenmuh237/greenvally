const { auth, db } = require('../config/firebase');
const { COLLECTIONS } = require('../config/environment');

/**
 * Every protected route requires a valid Firebase ID token:
 *   Authorization: Bearer <idToken>
 * The frontend obtains this from the Firebase client SDK after sign-in.
 * We NEVER trust a role sent from the frontend — role always comes from
 * the user's own Firestore profile document, looked up here server-side.
 */
async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ error: 'Missing authentication token.' });

    const decoded = await auth.verifyIdToken(token, true);
    const userSnap = await db.collection(COLLECTIONS.USERS).doc(decoded.uid).get();
    if (!userSnap.exists) return res.status(401).json({ error: 'No account profile found for this login.' });

    const userData = userSnap.data();
    if (userData.status === 'SUSPENDED' || userData.status === 'DISABLED') {
      return res.status(403).json({ error: 'This account has been suspended. Contact the school administrator.' });
    }

    req.user = {
      uid: decoded.uid,
      email: decoded.email,
      role: userData.role,
      linkedStudentId: userData.linkedStudentId || null,
      linkedEmployeeId: userData.linkedEmployeeId || null,
      name: userData.name,
    };
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired session. Please log in again.' });
  }
}

module.exports = { requireAuth };
