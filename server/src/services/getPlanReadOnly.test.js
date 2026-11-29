import { describe, expect, it } from 'vitest';
import { getKnex } from '../db/knex.js';
import { useApi } from '../test/api.js';
import { getPlan } from './plans.js';

describe('reading the plan of a member changes nothing', () => {
  const api = useApi({ database: true });

  it('gives the plan the member has, even one that is no longer sold', async () => {
    const gloria = await api.member('Gloria', 'Jensen');
    expect(await getPlan(gloria.id)).toMatchObject({ name: 'Founders Monthly', price_cents: 2900 });
    expect((await getPlan(gloria.id)).archived_at).not.toBeNull();
  });

  it('leaves the members and the plans as they were', async () => {
    const gloria = await api.member('Gloria', 'Jensen');
    const snapshot = async () => ({ members: await getKnex()('members').orderBy('id'), plans: await getKnex()('plans').orderBy('id') });
    const before = await snapshot();
    await getPlan(gloria.id);
    await getPlan(gloria.id);
    expect(await snapshot()).toEqual(before);
  });

  it('opening the profile twice keeps Founders Monthly and its 2900 a month', async () => {
    const gloria = await api.member('Gloria', 'Jensen');
    await api.get(`/api/members/${gloria.id}`);
    const { body } = await api.get(`/api/members/${gloria.id}`);
    expect(body.plan).toMatchObject({ name: 'Founders Monthly', priceCents: 2900, archived: true });
    expect(body.nextPayment).toMatchObject({ amountCents: 2900 });
    expect(await api.member('Gloria', 'Jensen')).toMatchObject({ plan: { name: 'Founders Monthly' } });
  });
});
