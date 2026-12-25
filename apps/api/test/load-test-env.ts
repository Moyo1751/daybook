/**
 * Runs before every e2e test file. Points the app at the test database
 * (daybook_test), never the development one.
 */
try {
  process.loadEnvFile('.env');
} catch {
  // No .env file (for example in CI): rely on real environment variables.
}

const testDatabaseUrl = process.env.TEST_DATABASE_URL;
if (!testDatabaseUrl) {
  throw new Error('TEST_DATABASE_URL is not set. Copy .env.example to .env.');
}

process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = testDatabaseUrl;
