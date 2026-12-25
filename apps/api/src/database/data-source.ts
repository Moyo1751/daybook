import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { buildTypeOrmOptions } from './typeorm-options';

/**
 * Entry point for the TypeORM CLI (`pnpm migration:run` and friends).
 * The Nest app does not use this file; it builds its connection in
 * DatabaseModule from the same options.
 */
try {
  process.loadEnvFile('.env');
} catch {
  // No .env file (for example in CI): rely on real environment variables.
}

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error('DATABASE_URL is not set. Copy .env.example to .env.');
}

export default new DataSource(buildTypeOrmOptions(databaseUrl));
