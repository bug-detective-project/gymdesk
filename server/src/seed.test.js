import { afterAll, describe, expect, it } from 'vitest';
import { addMonths } from './clock.js';
import { closeDatabase, getKnex } from './db/knex.js';
import { resetDatabase } from './db/migrations.js';
import { TODAY } from './test/api.js';
import { useTestDatabase } from './test/database.js';

describe('the sample chain', () => {
  useTestDatabase();
  afterAll(closeDatabase);
  const knex = () => getKnex();
  const member = (first, last) => knex()('members').where({ first_name: first, last_name: last }).first();

  it('seeds 3 locations, 9 plans and 80 members', async () => {
    expect(await knex()('locations').orderBy('id').select('name', 'capacity')).toEqual([
      { name: 'Denver LoDo', capacity: 120 },
      { name: 'Boulder', capacity: 90 },
      { name: 'Fort Collins', capacity: 80 },
    ]);
    expect(await knex()('plans').whereNull('archived_at').orderBy('id').pluck('name')).toEqual([
      'Monthly Unlimited',
      'Annual Unlimited',
      'Student Monthly',
      '10-Visit Pack',
      'Day Pass',
    ]);
    expect(await knex()('plans').whereNotNull('archived_at').orderBy('id').pluck('name')).toEqual([
      'Founders Monthly',
      'Founders Annual',
      'Corporate Annual',
      'Family Annual',
    ]);
    expect(await knex()('plans').distinct('kind').orderBy('kind').pluck('kind')).toEqual(['annual', 'monthly', 'pack']);
    expect(Number((await knex()('members').count().first()).count)).toBe(80);
  });

  it('every member has a plan, a home location and a unique key tag', async () => {
    const members = await knex()('members').select('plan_id', 'loc_id', 'key_tag', 'email');
    expect(members.every((row) => row.plan_id && row.loc_id)).toBe(true);
    expect(members.every((row) => /^TG-\d{6}$/.test(row.key_tag))).toBe(true);
    expect(new Set(members.map((row) => row.key_tag)).size).toBe(80);
    expect(new Set(members.map((row) => row.email)).size).toBe(80);
  });

  it('every payment has a method, a day and the price of something the chain sells', async () => {
    const payments = await knex()('payments').select('method', 'paid_on', 'due_on', 'amount_cents');
    expect(payments.length).toBeGreaterThan(80);
    expect(payments.every((row) => ['card', 'cash', 'transfer'].includes(row.method) && row.paid_on && row.due_on)).toBe(true);
    expect(payments.every((row) => Number.isInteger(row.amount_cents) && row.amount_cents > 0)).toBe(true);
  });

  it('no pack member has a last paid day and no unlimited member has visits left', async () => {
    const rows = await knex()('members').join('plans', 'plans.id', 'members.plan_id').select('plans.kind', 'members.paid_through', 'members.visits_left');
    for (const row of rows) {
      if (row.kind === 'pack') {
        expect(row.paid_through).toBeNull();
        expect(row.visits_left).toBeGreaterThanOrEqual(0);
      } else {
        expect(row.paid_through).not.toBeNull();
        expect(row.visits_left).toBeNull();
      }
    }
  });

  it('the members of the mocks are in the state the mocks show', async () => {
    expect(await member('Marcus', 'Bell')).toMatchObject({ key_tag: 'TG-204817', paid_through: '2026-12-31', joined_on: '2023-03-14' });
    expect(await member('Hannah', 'Kim')).toMatchObject({ paid_through: '2026-11-19' });
    expect(await member('Owen', 'Park')).toMatchObject({ paid_through: '2026-11-27' });
    expect(await member('Chloé', 'Martin')).toMatchObject({ paid_through: '2026-11-23' });
    expect(await member('Grace', 'Okafor')).toMatchObject({ visits_left: 4, pack_expires_on: addMonths('2026-10-12', 6) });
    expect(await member('Luis', 'Herrera')).toMatchObject({ visits_left: 0 });
    expect(await member('Sofia', 'de la Cruz')).toMatchObject({ frozen_until: '2027-01-04' });
    expect((await member('Anna', 'van der Berg')).canceled_on).not.toBeNull();
    expect(await member('Dmitri', 'Volkov')).toMatchObject({ visits_left: 0, pack_expires_on: TODAY });
    for (const [first, last] of [['Zoë', 'Castellanos'], ['Liam', 'O\'Brien'], ['Ángel', 'Ramírez'], ['Elena', 'Ramos'], ['Inés', 'Álvarez']]) {
      expect(await member(first, last), `${first} ${last}`).toBeDefined();
    }
  });

  it('the history is the one the screens of the mocks need', async () => {
    const marcus = await member('Marcus', 'Bell');
    const luis = await member('Luis', 'Herrera');
    // Marcus has not come in today, and came 14 times in the last 30 days.
    expect(Number((await knex()('visits').where({ member_id: marcus.id, day: TODAY }).count().first()).count)).toBe(0);
    expect(Number((await knex()('visits').where({ member_id: marcus.id }).where('day', '>', '2026-11-03').countDistinct('day').first()).count)).toBe(14);
    expect((await knex()('visits').where({ member_id: luis.id }).max('day').first()).max).toBe('2026-11-28');
    // 12 people are in Denver LoDo now.
    expect(Number((await knex()('visits').where({ loc_id: 1, day: TODAY }).whereNull('checked_out_at').count().first()).count)).toBe(12);
    // 6 members went to two locations in the last seven days.
    const { rows } = await knex().raw(
      `select count(*) from (select member_id from visits where day > '2026-11-26' group by member_id having count(distinct loc_id) > 1) both_places`,
    );
    expect(Number(rows[0].count)).toBe(6);
    // The six members of the three old annual plans.
    const old = await knex()('members').join('plans', 'plans.id', 'members.plan_id').whereIn('plans.name', ['Founders Annual', 'Corporate Annual', 'Family Annual']).count().first();
    expect(Number(old.count)).toBe(6);
  });

  it('resetting twice gives the same data', async () => {
    const snapshot = async () => ({
      members: await knex()('members').orderBy('id').select(),
      visits: Number((await knex()('visits').count().first()).count),
      payments: await knex()('payments').orderBy('id').select('member_id', 'due_on', 'paid_on', 'amount_cents'),
    });
    const first = await snapshot();
    await resetDatabase(TODAY);
    expect(await snapshot()).toEqual(first);
  });
});
