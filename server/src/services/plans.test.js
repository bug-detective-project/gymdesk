import { describe, expect, it } from 'vitest';
import { getKnex } from '../db/knex.js';
import { useApi } from '../test/api.js';
import { getPlan, listPlans, savePlan } from './plans.js';

describe('the plans', () => {
  const api = useApi({ database: true });

  it('gives the member\'s plan, archived or not', async () => {
    const marcus = await api.member('Marcus', 'Bell');
    const gloria = await api.member('Gloria', 'Jensen');
    expect(await getPlan(marcus.id)).toMatchObject({ name: 'Monthly Unlimited', kind: 'monthly', price_cents: 4900 });
    expect(await getPlan(gloria.id)).toMatchObject({ name: 'Founders Monthly', price_cents: 2900 });
    expect((await getPlan(gloria.id)).archived_at).not.toBeNull();
  });

  it('reading a plan changes nothing in the database', async () => {
    const gloria = await api.member('Gloria', 'Jensen');
    const snapshot = async () => ({ members: await getKnex()('members').orderBy('id'), plans: await getKnex()('plans').orderBy('id') });
    const before = await snapshot();
    await getPlan(gloria.id);
    await getPlan(gloria.id);
    expect(await snapshot()).toEqual(before);
  });

  it('lists the plans on sale and, when asked, the archived ones after them', async () => {
    expect((await listPlans()).map((plan) => plan.name)).toEqual(['Monthly Unlimited', 'Annual Unlimited', 'Student Monthly', '10-Visit Pack', 'Day Pass']);
    const every = await listPlans({ archived: true });
    expect(every).toHaveLength(9);
    expect(every.slice(5).every((plan) => plan.archived_at !== null)).toBe(true);
    expect(every[0].members).toBe(33);
    // Anna van der Berg canceled: she has the annual plan on record and is not one of its members.
    expect(every[1].members).toBe(13);
  });

  it('stores the kind as one of the three, however it was typed', async () => {
    const saved = await savePlan({ name: 'Weekend Annual', kind: ' Annual ', priceCents: 3900, discountPercent: 10, description: 'Saturdays and Sundays, for a year.' });
    expect(saved.kind).toBe('annual');
    expect(await getKnex()('plans').where({ id: saved.id }).first()).toMatchObject({ kind: 'annual', discount_percent: 10 });
  });
});
