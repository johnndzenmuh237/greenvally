/**
 * Creates the very first SUPER_ADMIN login. Run once after deployment:
 *   node scripts/create-admin.js "Admin Name" admin@school.com "TempPass123!"
 */
require('dotenv').config();
const { auth, db, FieldValue } = require('../server/config/firebase');
const { COLLECTIONS } = require('../server/config/environment');

async function main() {
  const [, , name, email, password] = process.argv;
  if (!name || !email || !password) {
    console.error('Usage: node scripts/create-admin.js "Admin Name" admin@school.com "TempPass123!"');
    process.exit(1);
  }

  const userRecord = await auth.createUser({ email, password, displayName: name });
  await db.collection(COLLECTIONS.USERS).doc(userRecord.uid).set({
    name, email, role: 'SUPER_ADMIN', status: 'ACTIVE', mustChangePassword: true, createdAt: FieldValue.serverTimestamp(),
  });

  console.log(`✅ SUPER_ADMIN created.\n   Email: ${email}\n   Temp password: ${password}\n   UID: ${userRecord.uid}`);
  console.log('   Log in at /login.html and change the password immediately.');
  process.exit(0);
}

main().catch((err) => { console.error('Failed to create admin:', err.message); process.exit(1); });
