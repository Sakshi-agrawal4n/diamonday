/**
 * Promote an existing user to admin (gives access to /admin).
 * Usage: npm run make-admin -- you@example.com
 * The user must sign up on the site first.
 */
import { eq } from 'drizzle-orm';
import { db, closeConnection } from '../src/server/db/client';
import { user } from '../src/server/db/schema';

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  console.error('Usage: npm run make-admin -- <email>');
  process.exit(1);
}

const rows = await db.select({ id: user.id, email: user.email }).from(user).where(eq(user.email, email));
if (rows.length === 0) {
  console.error(`No user with email ${email}. Sign up at http://localhost:5173/signup first.`);
  await closeConnection();
  process.exit(1);
}
await db.update(user).set({ isAdmin: true }).where(eq(user.email, email));
console.log(`✓ ${email} is now an admin. Log out and back in, then open /admin`);
await closeConnection();
