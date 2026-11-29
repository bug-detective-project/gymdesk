import { describe, expect, it } from 'vitest';
import { useApi } from '../test/api.js';

describe('the plans of the chain', () => {
  const api = useApi({ database: true });
  const weekend = { name: 'Weekend Annual', kind: ' Annual ', priceCents: 3900, discountPercent: 10, description: 'Saturdays and Sundays, for a year.' };

  it('lists the plans on sale and, when asked, the archived ones', async () => {
    const onSale = await api.get('/api/plans');
    expect(onSale.status).toBe(200);
    expect(onSale.body.plans.map((plan) => plan.name)).toEqual(['Monthly Unlimited', 'Annual Unlimited', 'Student Monthly', '10-Visit Pack', 'Day Pass']);
    expect(onSale.body.plans[1]).toMatchObject({ kind: 'annual', priceCents: 4900, discountPercent: 15, annualCents: 49980, archived: false });
    expect(onSale.body.plans[3]).toMatchObject({ kind: 'pack', visits: 10, validMonths: 6 });

    const every = await api.get('/api/plans?archived=1');
    expect(every.body.plans).toHaveLength(9);
    expect(every.body.plans.filter((plan) => plan.archived).map((plan) => plan.name)).toEqual(['Founders Monthly', 'Founders Annual', 'Corporate Annual', 'Family Annual']);
    expect(every.body.plans.find((plan) => plan.name === 'Founders Annual')).toMatchObject({ members: 2, annualCents: 29580 });
  });

  it('saves a plan and stores its kind as one of the three', async () => {
    const created = await api.post('/api/plans', weekend);
    expect(created.status).toBe(201);
    expect(created.body.plan).toMatchObject({ name: 'Weekend Annual', kind: 'annual', annualCents: 42120, members: 0 });

    const changed = await api.put(`/api/plans/${created.body.plan.id}`, { ...weekend, kind: 'annual', priceCents: 4100 });
    expect(changed.status).toBe(200);
    expect(changed.body.plan).toMatchObject({ priceCents: 4100, annualCents: 44280 });
  });

  it('refuses an unknown kind with 422', async () => {
    const answer = await api.post('/api/plans', { ...weekend, kind: 'weekly' });
    expect(answer.status).toBe(422);
    expect(answer.body.fields).toEqual({ kind: 'Choose monthly, annual or visit pack' });
  });

  it('refuses a plan with a blank description or a pack with no visits', async () => {
    const blank = await api.post('/api/plans', { ...weekend, description: '   ' });
    expect(blank.status).toBe(422);
    expect(blank.body.fields).toEqual({ description: 'Enter a description: it is what the desk reads to the member' });
    const pack = await api.post('/api/plans', { name: '5-Visit Pack', kind: 'pack', priceCents: 7000, description: 'Five visits.' });
    expect(pack.body.fields).toEqual({ visits: 'Enter how many visits the pack has' });
  });

  it('refuses to change the kind of a plan that has members', async () => {
    const pack = (await api.get('/api/plans')).body.plans[3];
    const answer = await api.put(`/api/plans/${pack.id}`, { name: pack.name, kind: 'monthly', priceCents: pack.priceCents, description: pack.description });
    expect(answer.status).toBe(422);
    expect(answer.body.fields).toEqual({ kind: 'A plan that has members keeps its kind' });
    // The same kind written another way is not a change.
    const same = await api.put(`/api/plans/${pack.id}`, { name: pack.name, kind: ' Pack ', priceCents: pack.priceCents, visits: 10, validMonths: 6, description: pack.description });
    expect(same.status).toBe(200);
    expect((await api.get('/api/billing/summary')).status).toBe(200);
  });

  it('archives and restores a plan, keeping its members', async () => {
    const archived = await api.post('/api/plans/2/archive');
    expect(archived.status).toBe(200);
    expect(archived.body.plan).toMatchObject({ name: 'Annual Unlimited', archived: true, members: 13 });
    expect((await api.get('/api/plans')).body.plans.map((plan) => plan.name)).not.toContain('Annual Unlimited');

    const restored = await api.post('/api/plans/2/restore');
    expect(restored.body.plan).toMatchObject({ archived: false, members: 13 });
    expect((await api.post('/api/plans/999/archive')).status).toBe(404);
  });
});
