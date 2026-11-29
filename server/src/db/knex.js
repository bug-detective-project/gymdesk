import knexFactory from 'knex';
import { databaseUrl } from '../config.js';
import { closePool } from './pool.js';
import './types.js';

let instance;

/** The query builder over the same database the older routes reach through `query`. */
export function getKnex() {
  instance ??= knexFactory({ client: 'pg', connection: databaseUrl(), pool: { min: 0, max: 5 } });
  return instance;
}

/** Closes every connection: the builder's and the older pool's. */
export async function closeDatabase() {
  const open = instance;
  instance = undefined;
  await Promise.all([open?.destroy(), closePool()]);
}
