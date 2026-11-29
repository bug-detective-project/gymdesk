import { describe, expect, it } from 'vitest';
import { addDays, addMonths } from './clock.js';
import { getKnex } from './db/knex.js';
import { dropEverything, migrate } from './db/migrations.js';
import { KINDS, normalizeKind } from './services/kinds.js';
import { useApi } from './test/api.js';

const REPAIR = '20261120120000_plan_kinds.js';

describe('a plan is monthly, annual or a pack, written one way', () => {
  const api = useApi({ database: true });

  it('the migration repairs the old spellings and then refuses any other', async () => {
    await dropEverything();
    await migrate({ before: REPAIR });
    const plan = (kind, name) => ({ name, kind, price_cents: 4900, discount_percent: 15, description: 'An older annual plan' });
    await getKnex()('plans').insert([plan('Annual', 'Founders Annual'), plan('ANNUAL ', 'Family Annual'), plan('yearly', 'Corporate Annual'), plan('annual', 'Annual Unlimited')]);

    await migrate();

    expect(await getKnex()('plans').orderBy('id').pluck('kind')).toEqual(['annual', 'annual', 'annual', 'annual']);
    await expect(getKnex()('plans').insert(plan('Yearly', 'One more'))).rejects.toThrow();
  });

  it('the sample chain has only the three kinds, and the old annual plans are annual', async () => {
    expect(await getKnex()('plans').distinct('kind').orderBy('kind').pluck('kind')).toEqual(['annual', 'monthly', 'pack']);
    const plans = (await api.get('/api/plans?archived=1')).body.plans;
    for (const name of ['Founders Annual', 'Corporate Annual', 'Family Annual']) {
      expect(plans.find((plan) => plan.name === name), name).toMatchObject({ kind: 'annual' });
    }
  });

  it('renewing a member of an old annual plan pays for one more year', async () => {
    const members = (await api.get('/api/members')).body.members.filter((member) => member.plan.name === 'Founders Annual');
    expect(members.length).toBeGreaterThan(0);
    const quote = (await api.get(`/api/payments/renewal-quote?memberId=${members[0].id}`)).body;
    expect(quote.kind).toBe('annual');
    expect(quote.paidThrough).toBe(addDays(addMonths(quote.dueOn, 12), -1));
  });

  it('the form\'s kind is read however it was typed, yearly included, and anything else is refused', async () => {
    const weekend = { name: 'Weekend Annual', priceCents: 3900, discountPercent: 10, description: 'Saturdays and Sundays, for a year.' };
    const created = await api.post('/api/plans', { ...weekend, kind: ' Yearly ' });
    expect(created.status).toBe(201);
    expect(created.body.plan).toMatchObject({ kind: 'annual', annualCents: 42120 });
    expect(await getKnex()('plans').where({ id: created.body.plan.id }).first()).toMatchObject({ kind: 'annual', discount_percent: 10 });
    const weekly = await api.post('/api/plans', { ...weekend, kind: 'weekly' });
    expect(weekly.status).toBe(422);
    expect(weekly.body.fields).toEqual({ kind: 'Choose monthly, annual or visit pack' });
  });

  it('the same kind written another way is not a change of kind', async () => {
    const pack = (await api.get('/api/plans')).body.plans.find((plan) => plan.kind === 'pack' && plan.members > 0);
    const same = await api.put(`/api/plans/${pack.id}`, { name: pack.name, kind: ' Pack ', priceCents: pack.priceCents, visits: pack.visits, validMonths: pack.validMonths, description: pack.description });
    expect(same.status).toBe(200);
  });

  it('normalizeKind folds case and spaces, reads yearly as annual and gives null for the rest', () => {
    expect(KINDS.map(normalizeKind)).toEqual(['monthly', 'annual', 'pack']);
    expect(['Annual', ' ANNUAL ', 'yearly', 'Yearly '].map(normalizeKind)).toEqual(['annual', 'annual', 'annual', 'annual']);
    expect(['weekly', '', undefined, 12].map(normalizeKind)).toEqual([null, null, null, null]);
  });
});
