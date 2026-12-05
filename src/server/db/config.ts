/**
 * Database configuration loader
 *
 * Local setup (this project, exported from Airo):
 *   Credentials are read from environment variables, which are loaded
 *   automatically from the project's `.env` file:
 *     DATABASE_URL=mysql://user:pass@host:3306/dbname   (option A)
 *   or
 *     DB_HOST, DB_PORT, DB_USER, DB_PASS, DB_NAME          (option B)
 *     DB_SSL=false  -> disable SSL (default: false for localhost, true otherwise)
 *
 * Fallback (original Airo hosting):
 *   Reads from $NOMAD_TASK_DIR/config.json (defaults to /local/config.json).
 */
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import process, { env } from 'node:process';

export interface DatabaseCredentials {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
  ssl: boolean;
}

/** Load `.env` from the working directory into process.env (never overrides existing vars). */
export function loadLocalEnv(): void {
  const envPath = resolve(process.cwd(), '.env');
  if (existsSync(envPath) && typeof process.loadEnvFile === 'function') {
    try {
      process.loadEnvFile(envPath);
    } catch {
      /* ignore malformed .env — missing values are reported below */
    }
  }
}

function resolveSsl(host: string): boolean {
  const flag = env.DB_SSL?.trim().toLowerCase();
  if (flag === 'true' || flag === '1') return true;
  if (flag === 'false' || flag === '0') return false;
  return !['localhost', '127.0.0.1', '::1', 'mysql', 'db'].includes(host);
}

function fromEnv(): DatabaseCredentials | null {
  if (env.DATABASE_URL) {
    const url = new URL(env.DATABASE_URL);
    if (!url.protocol.startsWith('mysql')) {
      throw new Error('DATABASE_URL must be a mysql:// URL (this project uses MySQL)');
    }
    const host = url.hostname;
    return {
      host,
      port: url.port ? parseInt(url.port, 10) : 3306,
      user: decodeURIComponent(url.username),
      password: decodeURIComponent(url.password),
      database: url.pathname.replace(/^\//, ''),
      ssl: resolveSsl(host),
    };
  }
  if (env.DB_HOST && env.DB_USER && env.DB_NAME) {
    return {
      host: env.DB_HOST,
      port: parseInt(env.DB_PORT || '3306', 10),
      user: env.DB_USER,
      password: env.DB_PASS ?? env.DB_PASSWORD ?? '',
      database: env.DB_NAME,
      ssl: resolveSsl(env.DB_HOST),
    };
  }
  return null;
}

function fromAiroConfigFile(): DatabaseCredentials | null {
  const configPath = join(env.NOMAD_TASK_DIR || '/local', 'config.json');
  if (!existsSync(configPath)) return null;

  let config: { DATABASE?: { VALUE?: Record<string, unknown> } };
  try {
    config = JSON.parse(readFileSync(configPath, 'utf-8'));
  } catch {
    throw new Error(`Failed to parse ${configPath}: Invalid JSON format`);
  }
  const db = config.DATABASE?.VALUE;
  if (!db?.HOST || !db.PORT || !db.USERNAME || !db.PASSWORD || !db.NAME) {
    throw new Error('Invalid config.json: Missing required database credentials');
  }
  return {
    host: String(db.HOST),
    port: parseInt(String(db.PORT), 10),
    user: String(db.USERNAME),
    password: String(db.PASSWORD),
    database: String(db.NAME),
    ssl: true,
  };
}

/**
 * @returns Database connection credentials
 * @throws Error if no configuration is found
 */
export function getDatabaseCredentials(): DatabaseCredentials {
  loadLocalEnv();
  const creds = fromEnv() ?? fromAiroConfigFile();
  if (!creds) {
    throw new Error(
      'Database is not configured. Set DATABASE_URL (or DB_HOST/DB_USER/DB_PASS/DB_NAME) in your .env file. See SETUP.md.',
    );
  }
  return creds;
}
