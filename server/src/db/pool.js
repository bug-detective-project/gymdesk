import pg from 'pg';
import { databaseUrl } from '../config.js';
import './types.js';

let pool = null;

function getPool() {
  if (!pool) {
    pool = new pg.Pool({ connectionString: databaseUrl() });
  }
  return pool;
}

// Runs a SQL text with its parameters ($1, $2, ...) and gives back what pg gives: { rows, rowCount }.
export function query(text, params) {
  return getPool().query(text, params);
}

// Runs `work` inside a transaction. `work` gets a query function with the same shape as `query`;
// everything it did is undone when it throws.
export function withTransaction(work) {
  return getPool()
    .connect()
    .then((client) => {
      const run = (text, params) => client.query(text, params);
      return client
        .query('BEGIN')
        .then(() => work(run))
        .then((result) => client.query('COMMIT').then(() => result))
        .catch((error) => client.query('ROLLBACK').then(() => Promise.reject(error)))
        .finally(() => client.release());
    });
}

export function closePool() {
  if (!pool) {
    return Promise.resolve();
  }
  const closing = pool.end();
  pool = null;
  return closing;
}
