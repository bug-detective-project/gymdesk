import pg from 'pg';
import { afterEach, beforeAll, beforeEach, vi } from 'vitest';
import { databaseUrl } from '../config.js';
import { dropEverything, resetDatabase } from '../db/migrations.js';
import { TODAY } from './api.js';

/** The tests never touch the database of DATABASE_URL: they use this one, on the same server. */
const TEST_DATABASE = 'gymdesk_test';

/** The address of the test database, created the first time it is asked for. */
async function testDatabaseUrl(serverUrl) {
  const url = new URL(serverUrl);
  const client = new pg.Client({ connectionString: url.toString() });
  await client.connect();
  try {
    const found = await client.query('select 1 from pg_database where datname = $1', [TEST_DATABASE]);
    if (found.rowCount === 0) {
      // template0, so the test database sorts text as the server was created to (C).
      await client.query(`create database ${TEST_DATABASE} template template0`);
    }
  } finally {
    await client.end();
  }
  url.pathname = `/${TEST_DATABASE}`;
  return url.toString();
}

/**
 * Points the code under test at the test database, on the fixed day of the tests. With `sample`
 * (the default) every test starts from the sample chain; without it, from an empty database.
 */
export function useTestDatabase({ sample = true } = {}) {
  let url;

  beforeAll(async () => {
    url = await testDatabaseUrl(databaseUrl());
  });
  beforeEach(async () => {
    vi.stubEnv('DATABASE_URL', url);
    vi.stubEnv('GYMDESK_TODAY', TODAY);
    if (sample) {
      await resetDatabase(TODAY);
    } else {
      await dropEverything();
    }
  });
  afterEach(() => {
    vi.unstubAllEnvs();
  });
}
