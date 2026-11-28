import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { closeDatabase, getKnex } from './db/knex.js';
import { MIGRATIONS, dropEverything, migrate } from './db/migrations.js';
import { useTestDatabase } from './test/database.js';

describe('the migrations', () => {
  useTestDatabase({ sample: false });
  let knex;

  beforeAll(() => {
    knex = getKnex();
  });
  afterAll(closeDatabase);

  it('builds the schema from the first migration to the last', async () => {
    await dropEverything();
    await migrate();
    const tables = await knex('information_schema.tables').where({ table_schema: 'public' }).pluck('table_name');
    expect(tables).toEqual(expect.arrayContaining(['locations', 'plans', 'members', 'payments', 'visits', 'denied_checkins']));
    const visits = await knex('information_schema.columns').where({ table_name: 'visits' }).pluck('column_name');
    expect(visits).toEqual(expect.arrayContaining(['checked_out_at', 'day']));
    const members = await knex('information_schema.columns').where({ table_name: 'members' }).pluck('column_name');
    expect(members).toEqual(expect.arrayContaining(['frozen_from', 'frozen_until']));
  });

  it('the plan kinds migration repairs odd spellings and then refuses them', async () => {
    await dropEverything();
    const last = MIGRATIONS.at(-1);
    await migrate({ before: last });
    const plan = (kind, name) => ({ name, kind, price_cents: 4900, discount_percent: 15, description: 'An older annual plan' });
    await knex('plans').insert([plan('Annual', 'Founders Annual'), plan('ANNUAL ', 'Family Annual'), plan('yearly', 'Corporate Annual'), plan('annual', 'Annual Unlimited')]);

    await migrate();

    expect(await knex('plans').orderBy('id').pluck('kind')).toEqual(['annual', 'annual', 'annual', 'annual']);
    await expect(knex('plans').insert(plan('Yearly', 'One more'))).rejects.toThrow(/plans_kind_check/);
  });

  it('the database sorts text in C order', async () => {
    const { rows } = await knex.raw('select datcollate from pg_database where datname = current_database()');
    expect(rows[0].datcollate).toBe('C');
  });
});
