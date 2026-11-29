import { expect, test } from '@playwright/test';
import type { APIRequestContext } from '@playwright/test';
import { MARCUS, memberNamed, membersOnPlan } from '../../../support/app.ts';

/** The Annual Unlimited plan of the sample chain: 4900 a month, 15% off, so 49980 a year. */
async function annualPlanId(request: APIRequestContext): Promise<number> {
  const plans = ((await (await request.get('/api/plans')).json()) as { plans: { id: number; name: string; annualCents: number | null }[] }).plans;
  const annual = plans.find((plan) => plan.name === 'Annual Unlimited');
  expect(annual?.annualCents, 'the price of the annual plan as its card shows it').toBe(49980);
  return annual!.id;
}

test.describe('Ticket back-1: the annual plan is priced the same on every route', () => {
  test('signing up for the annual plan costs 49980', async ({ request }) => {
    const planId = await annualPlanId(request);
    const quote = await (await request.get(`/api/members/quote?planId=${planId}`)).json();
    expect(quote.dueCents).toBe(49980);
  });

  test('Marcus Bell, paid through December, changes to annual on Dec 3: 45396 after a credit of 4584', async ({ request }) => {
    const planId = await annualPlanId(request);
    const marcus = await memberNamed(request, MARCUS.firstName, MARCUS.lastName);
    const quote = await (await request.get(`/api/members/${marcus.id}/plan-quote?planId=${planId}`)).json();
    expect(quote.lines.find((line: { label: string }) => line.label.startsWith('Credit')).cents).toBe(-4584);
    expect(quote.dueCents).toBe(45396);

    const changed = await request.post(`/api/members/${marcus.id}/plan`, { data: { planId, method: 'card' } });
    expect(changed.status()).toBe(200);
    expect((await changed.json()).payment.amountCents).toBe(45396);
  });

  test('renewing a member of the annual plan costs 49980 for one more year', async ({ request }) => {
    const annual = (await membersOnPlan(request, 'Annual Unlimited')).filter((member) => member.status === 'overdue' || member.status === 'grace' || member.status === 'active');
    expect(annual.length).toBeGreaterThan(0);
    const quote = await (await request.get(`/api/payments/renewal-quote?memberId=${annual[0].id}`)).json();
    expect(quote.dueCents).toBe(49980);
  });

  test('the three routes agree for the same plan', async ({ request }) => {
    const planId = await annualPlanId(request);
    const monthly = (await membersOnPlan(request, 'Monthly Unlimited')).find((member) => member.status === 'overdue');
    expect(monthly, 'a monthly member whose paid days are over, so no credit applies').toBeTruthy();
    const annual = (await membersOnPlan(request, 'Annual Unlimited'))[0];
    const signup = (await (await request.get(`/api/members/quote?planId=${planId}`)).json()).dueCents;
    const change = (await (await request.get(`/api/members/${monthly!.id}/plan-quote?planId=${planId}`)).json()).dueCents;
    const renewal = (await (await request.get(`/api/payments/renewal-quote?memberId=${annual.id}`)).json()).dueCents;
    expect([signup, change, renewal]).toEqual([49980, 49980, 49980]);
  });
});
