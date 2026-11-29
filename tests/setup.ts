import { loadEnvConfig } from '@next/env';

loadEnvConfig(process.cwd());

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL must be configured to run the VELMAX test suite. Copy .env.example to .env and run the migrations/seed first.');
}
