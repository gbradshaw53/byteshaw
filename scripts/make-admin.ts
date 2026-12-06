/**
 * Makes an account a ByteShaw admin (roles: ["admin"] in users/{uid}, like Compshaw).
 *
 *   npm run make-admin -- you@example.com              (account must already exist)
 *   npm run make-admin -- you@example.com MyPassw0rd!  (creates it, or resets its password)
 *
 * Uses the Firebase settings in .env. Accounts made here have a verified email.
 */
import dotenv from 'dotenv';
import { initFirebaseAdmin, getAdminAuth, getDb, storageProblem } from '../server/firebaseAdmin';

dotenv.config();

async function main() {
  const [email, password] = process.argv.slice(2);
  if (!email || !email.includes('@')) throw new Error('Usage: npm run make-admin -- you@example.com [password]');
  if (password !== undefined && password.length < 8) throw new Error('Use a password of at least 8 characters.');

  initFirebaseAdmin();
  const auth = getAdminAuth();
  const db = getDb();
  if (!auth || !db) throw new Error(`Firebase isn't set up: ${storageProblem()}`);

  let user = await auth.getUserByEmail(email).catch(() => null);
  if (!user) {
    if (!password) throw new Error(`No account for ${email} yet. Add a password to create one: npm run make-admin -- ${email} <password>`);
    user = await auth.createUser({ email, password, emailVerified: true });
    console.log(`Created account ${email}.`);
  } else if (password) {
    await auth.updateUser(user.uid, { password, emailVerified: true });
    console.log(`Updated the password for ${email}.`);
  }

  await db.collection('users').doc(user.uid).set({ email, roles: ['admin'], updatedAt: new Date().toISOString() }, { merge: true });
  console.log(`${email} is now a ByteShaw admin. Sign in on /login, then switch on "Admin" in the top bar.`);
}

main().then(
  () => process.exit(0),
  (err) => {
    const msg = String(err?.message ?? err);
    console.error(msg.includes('CONFIGURATION_NOT_FOUND')
      ? 'Firebase sign-in isn’t switched on yet: Firebase console → Authentication → Get started, then enable Email/Password.'
      : msg);
    process.exit(1);
  },
);
