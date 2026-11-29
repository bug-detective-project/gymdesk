import { expect, test } from '@playwright/test';
import type { APIRequestContext } from '@playwright/test';
import { membersOnPlan } from '../../../support/app.ts';

// This Gate 2 starts from support/legacy-kinds.sql (the database as it was before the kinds were
// repaired), after the player's own `npm run db:migrate`. It judges by what the API answers.

const KINDS = ['monthly', 'annual', 'pack'];
const OLD_ANNUAL = ['Founders Annual', 'Corporate Annual', 'Family Annual'];

interface Plan {
  id: number;
  name: string;
  kind: string;
}

async function everyPlan(request: APIRequestContext): Promise<Plan[]> {
  const response = await request.get('/api/plans?archived=1');
  expect(response.status()).toBe(200);
  return ((await response.json()) as { plans: Plan[] }).plans;
}

/** The last day one year of a plan paid from `due` covers: the same date a year later (or the end of a shorter month), less one day. */
function oneYearFrom(due: string): string {
  const [year, month, day] = due.split('-').map(Number);
  const lastOfMonth = new Date(Date.UTC(year + 1, month, 0)).getUTCDate();
  const end = new Date(Date.UTC(year + 1, month - 1, Math.min(day, lastOfMonth)));
  end.setUTCDate(end.getUTCDate() - 1);
  return end.toISOString().slice(0, 10);
}

test.describe('Ticket back-2: the plans have one of three kinds, old records included', () => {
  test('after the migration every plan is monthly, annual or a pack, and the three old annual plans are annual', async ({ request }) => {
    const plans = await everyPlan(request);
    expect(plans).toHaveLength(9);
    expect(plans.filter((plan) => !KINDS.includes(plan.kind)).map((plan) => `${plan.name}: ${JSON.stringify(plan.kind)}`)).toEqual([]);
    for (const name of OLD_ANNUAL) {
      expect(plans.find((plan) => plan.name === name)?.kind, name).toBe('annual');
    }
  });

  test('renewing a member of each old annual plan pays for one more year', async ({ request }) => {
    for (const name of OLD_ANNUAL) {
      const [member] = await membersOnPlan(request, name);
      expect(member, `a member on ${name}`).toBeTruthy();
      const quote = await (await request.get(`/api/payments/renewal-quote?memberId=${member.id}`)).json();
      expect(quote.kind, name).toBe('annual');
      expect(quote.paidThrough, name).toBe(oneYearFrom(quote.dueOn));
    }
  });

  test('a plan typed as "Yearly" is stored as annual or refused on its kind, and nothing else gets in', async ({ request }) => {
    const answer = await request.post('/api/plans', {
      data: { name: 'Weekend Annual', kind: 'Yearly', priceCents: 3900, discountPercent: 10, description: 'Saturdays and Sundays, for a year.' },
    });
    if (answer.status() === 201) {
      expect((await answer.json()).plan.kind).toBe('annual');
    } else {
      expect(answer.status()).toBe(422);
      expect((await answer.json()).fields).toHaveProperty('kind');
    }
    const weekly = await request.post('/api/plans', {
      data: { name: 'Weekend Weekly', kind: 'weekly', priceCents: 900, description: 'Saturdays and Sundays.' },
    });
    expect(weekly.status()).toBe(422);
    expect((await everyPlan(request)).filter((plan) => !KINDS.includes(plan.kind))).toEqual([]);
  });
});
