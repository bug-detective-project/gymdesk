import { describe, expect, it } from 'vitest';
import { useApi } from '../test/api.js';
import { getPlan, listPlans } from './plans.js';

describe('the plans', () => {
  const api = useApi({ database: true });

  it('gives the member\'s plan', async () => {
    const marcus = await api.member('Marcus', 'Bell');
    expect(await getPlan(marcus.id)).toMatchObject({ name: 'Monthly Unlimited', kind: 'monthly', price_cents: 4900 });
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
});
