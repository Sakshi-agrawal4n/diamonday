/**
 * Drizzle Kit configuration for database migrations
 *
 * Usage:
 * - Generate migrations: npx drizzle-kit generate
 * - Apply migrations: npx drizzle-kit migrate
 *
 * Configuration source:
 * - Reads DATABASE_URL / DB_* from .env (see src/server/db/config.ts)
 */
import { defineConfig } from 'drizzle-kit';
import { getDatabaseCredentials } from './src/server/db/config';

const credentials = getDatabaseCredentials();

export default defineConfig({
  schema: './src/server/db/schema.ts',
  out: './drizzle',
  dialect: 'mysql',
  dbCredentials: {
    host: credentials.host,
    port: credentials.port,
    user: credentials.user,
    password: credentials.password,
    database: credentials.database,
    ...(credentials.ssl ? { ssl: { rejectUnauthorized: false } } : {}),
  },
  verbose: true,
  strict: false,
});
