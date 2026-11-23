import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config as loadEnvironment } from 'dotenv';
import { Pool } from 'pg';
import { PostgresAlertRepository } from '../repositories/alert-repository.js';
import { LowStockAlertService } from '../services/low-stock-alert-service.js';
import { EmailSender } from '../notifications/emailSender.js';

const rootEnvPath = resolve(dirname(fileURLToPath(import.meta.url)), '../../../.env');
loadEnvironment({ path: rootEnvPath });
loadEnvironment({ path: resolve(dirname(fileURLToPath(import.meta.url)), '../../.env') });

export async function runCheckLowStock(options?: { force?: boolean }) {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is required to run low-stock alert job.');
  }

  const pool = new Pool({ connectionString: databaseUrl });
  try {
    const repository = new PostgresAlertRepository(pool);
    const emailSender = new EmailSender();
    const service = new LowStockAlertService(repository, emailSender);

    const result = await service.checkAndDispatchAlerts(options);
    return result;
  } finally {
    await pool.end();
  }
}

// Allow direct CLI invocation
if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const force = process.argv.includes('--force');
  console.log(`Running low-stock check job (force: ${force})...`);
  runCheckLowStock({ force })
    .then((result) => {
      console.log('Low-stock check completed successfully:');
      console.log(JSON.stringify(result, null, 2));
      process.exit(0);
    })
    .catch((err) => {
      console.error('Low-stock check failed:', err);
      process.exit(1);
    });
}
