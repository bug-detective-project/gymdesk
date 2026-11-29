import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(import.meta.dirname, '..');
const sql = readFileSync(join(import.meta.dirname, 'legacy-kinds.sql'), 'utf8');
const lines = sql.split('\n');
const REPAIR = '20261120120000_plan_kinds.js';

/** The migration files of main, oldest first (main is a branch of the same repository; in a clone without it, origin/main). */
function migrationsOfMain(): string[] {
  const list = (ref: string): string =>
    execFileSync('git', ['ls-tree', '--name-only', `${ref}:server/src/migrations`], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  let names: string;
  try {
    names = list('main');
  } catch {
    names = list('origin/main');
  }
  return names
    .split('\n')
    .filter((name) => name.endsWith('.js'))
    .sort();
}

describe('the database the plan kinds ticket starts from', () => {
  it('starts from nothing: whatever the database held is dropped first', () => {
    expect(lines.filter((line) => line !== '' && !line.startsWith('--')).slice(0, 2)).toEqual(['DROP SCHEMA IF EXISTS public CASCADE;', 'CREATE SCHEMA public;']);
  });

  it('records as applied every migration of main that comes before the repair, and not the repair', () => {
    const before = migrationsOfMain().filter((name) => name < REPAIR);
    expect(migrationsOfMain()).toContain(REPAIR);
    expect(before.length).toBeGreaterThan(2);
    const applied = [...sql.matchAll(/INSERT INTO public\.knex_migrations \([^)]*\) VALUES \(\d+, '([^']+)'/g)].map((match) => match[1]);
    expect(applied).toEqual(before);
  });

  it('has the old annual plans with the spellings the ticket lists, and no rule on the column yet', () => {
    const plans = lines.filter((line) => line.startsWith('INSERT INTO public.plans '));
    expect(plans).toHaveLength(9);
    for (const [name, kind] of [
      ['Founders Annual', 'Annual'],
      ['Corporate Annual', 'yearly'],
      ['Family Annual', 'ANNUAL '],
    ]) {
      expect(plans.some((line) => line.includes(`'${name}', '${kind}'`))).toBe(true);
    }
    expect(sql).not.toContain('plans_kind_check');
  });

  it('has members on those plans, so their renewal can be asked for', () => {
    expect(lines.filter((line) => line.startsWith('INSERT INTO public.members ')).length).toBe(80);
  });

  it('is plain SQL the pg driver runs: no psql commands', () => {
    expect(lines.filter((line) => line.startsWith('\\'))).toEqual([]);
  });
});
