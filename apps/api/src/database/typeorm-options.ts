import { join } from 'node:path';
import type { DataSourceOptions } from 'typeorm';

/**
 * TypeORM settings shared by the running app (via TypeOrmModule) and the
 * migration CLI (via data-source.ts), so both always agree.
 */
export function buildTypeOrmOptions(databaseUrl: string): DataSourceOptions {
  return {
    type: 'postgres',
    url: databaseUrl,
    // The schema is only ever changed by reviewed migrations, never by
    // TypeORM guessing from entity classes.
    synchronize: false,
    migrationsRun: false,
    entities: [join(__dirname, '..', '**', '*.entity.{ts,js}')],
    migrations: [join(__dirname, 'migrations', '*.{ts,js}')],
    migrationsTableName: 'typeorm_migrations',
  };
}
