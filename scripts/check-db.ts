/** Verifies the DB connection using the same config the app uses. */
import { getDatabaseCredentials } from '../src/server/db/config';
const c = getDatabaseCredentials();
console.log(`Connecting to mysql://${c.user}@${c.host}:${c.port}/${c.database} (ssl=${c.ssl}) ...`);
const { testConnection, closeConnection } = await import('../src/server/db/client');
const ok = await testConnection();
await closeConnection();
if (!ok) {
  console.error('✗ Could not connect. Is MySQL running (docker compose up -d) and are .env credentials correct?');
  process.exit(1);
}
console.log('✓ Database connection OK');
