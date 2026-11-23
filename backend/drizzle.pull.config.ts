import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config as loadEnvironment } from 'dotenv';
import { defineConfig } from 'drizzle-kit';

loadEnvironment({ path: resolve(dirname(fileURLToPath(import.meta.url)), '../.env') });

const databaseUrl = process.env.SCHEMA_PULL_DATABASE_URL;
if (!databaseUrl) {
  throw new Error('SCHEMA_PULL_DATABASE_URL must be set in the project root .env file.');
}

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/introspection/schema.ts',
  out: './src/db/introspection',
  dbCredentials: { url: databaseUrl },
  schemaFilter: ['core', 'inventory', 'procurement'],
  introspect: { casing: 'preserve' },
});
