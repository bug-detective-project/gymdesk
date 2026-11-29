import { readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { seedDatabase } from '../seed/index.js';
import { getKnex } from './knex.js';

const DIRECTORY = join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations');
const CONFIG = { directory: DIRECTORY, loadExtensions: ['.js'] };

/** The migrations, oldest first, by file name. */
export const MIGRATIONS = readdirSync(DIRECTORY)
  .filter((file) => file.endsWith('.js'))
  .sort();

/**
 * Applies the migrations that were not applied yet and keeps the data. With `before`, stops right
 * before that migration.
 */
export async function migrate({ before } = {}) {
  const knex = getKnex();
  if (!before) {
    await knex.migrate.latest(CONFIG);
    return;
  }
  for (;;) {
    const [, pending] = await knex.migrate.list(CONFIG);
    const next = pending[0]?.file;
    if (!next || next === before) {
      return;
    }
    await knex.migrate.up(CONFIG);
  }
}

/** Empties the database: every table, and the record of the migrations with them. */
export async function dropEverything() {
  await getKnex().raw('drop schema public cascade; create schema public;');
}

/** The sample chain from nothing: every migration, then the sample data counted from `today`. */
export async function resetDatabase(today) {
  await dropEverything();
  await migrate();
  await seedDatabase(today);
  // The tests reset the chain many times, and inside Bug Detective the database keeps its files in
  // memory: a checkpoint lets PostgreSQL reuse the log of the last reset instead of piling it up.
  await getKnex().raw('checkpoint');
}

/** True once the tables exist: the server creates the sample chain on its first start. */
export async function isInitialized() {
  const { rows } = await getKnex().raw(`select to_regclass('public.members') as members`);
  return rows[0].members !== null;
}
