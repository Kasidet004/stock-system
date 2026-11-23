import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config as loadEnvironment } from 'dotenv';
import { defineConfig } from 'drizzle-kit';

loadEnvironment({ path: resolve(dirname(fileURLToPath(import.meta.url)), '../.env') });

const databaseUrl = process.env.MIGRATOR_DATABASE_URL || process.env.SCHEMA_PULL_DATABASE_URL;
if (!databaseUrl) {
  throw new Error('MIGRATOR_DATABASE_URL must be set in the project root .env file.');
}

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/stock-app-schema.ts',
  out: './migrations',
  dbCredentials: { url: databaseUrl },
  schemaFilter: ['stock_app'],
});
