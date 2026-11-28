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

export function closePool() {
  if (!pool) {
    return Promise.resolve();
  }
  const closing = pool.end();
  pool = null;
  return closing;
}
