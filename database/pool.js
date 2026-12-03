import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const { Pool } = pg;

export function getDbConfig(overrideDatabase) {
  if (process.env.DATABASE_URL && !overrideDatabase) {
    return {
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.PGSSL === 'true' ? { rejectUnauthorized: false } : false
    };
  }

  if (process.env.DATABASE_URL && overrideDatabase) {
    const url = new URL(process.env.DATABASE_URL);
    url.pathname = `/${overrideDatabase}`;
    return {
      connectionString: url.toString(),
      ssl: process.env.PGSSL === 'true' ? { rejectUnauthorized: false } : false
    };
  }

  return {
    host: process.env.PGHOST || 'localhost',
    port: Number(process.env.PGPORT || 5432),
    user: process.env.PGUSER || 'postgres',
    password: process.env.PGPASSWORD ?? '',
    database: overrideDatabase || process.env.PGDATABASE || 'uit_tracker'
  };
}

export const pool = new Pool(getDbConfig());
