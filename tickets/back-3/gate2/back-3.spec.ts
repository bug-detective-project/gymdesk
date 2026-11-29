import { expect, test } from '@playwright/test';
import { chooseLocation, members, membersOnPlan, profileOf } from '../../../support/app.ts';

test.describe('Ticket back-3: opening a profile changes nothing', () => {
  test('a member on Founders Monthly keeps the plan and the 2900 a month after the profile is opened twice', async ({ request }) => {
    const founders = await membersOnPlan(request, 'Founders Monthly');
    expect(founders.length).toBeGreaterThan(0);
    const member = founders[0];

    await profileOf(request, member.id);
    const profile = await profileOf(request, member.id);

    expect(profile.plan.name).toBe('Founders Monthly');
    expect(profile.nextPayment?.amountCents).toBe(2900);
    const again = (await members(request)).find((one) => one.id === member.id);
    expect(again?.plan.name).toBe('Founders Monthly');
  });

  test('every member of an archived plan is still on it after each profile is opened', async ({ request }) => {
    const plans = ((await (await request.get('/api/plans?archived=1')).json()) as { plans: { name: string; archived: boolean }[] }).plans;
    const archived = plans.filter((plan) => plan.archived).map((plan) => plan.name);
    const onArchived = (await members(request)).filter((member) => archived.includes(member.plan.name));
    expect(onArchived.length).toBeGreaterThan(1);
    for (const member of onArchived) {
      await profileOf(request, member.id);
    }
    const after = await members(request);
    for (const member of onArchived) {
      expect(after.find((one) => one.id === member.id)?.plan.name, `${member.firstName} ${member.lastName}`).toBe(member.plan.name);
    }
  });

  test('the profile screen shows Founders Monthly after a reload', async ({ page, request }) => {
    const member = (await membersOnPlan(request, 'Founders Monthly'))[0];
    await chooseLocation(page, 'all');
    await page.goto(`/members/${member.id}`);
    await expect(page.getByText('Founders Monthly').first()).toBeVisible();
    await page.reload();
    await expect(page.getByText('Founders Monthly').first()).toBeVisible();
    await expect(page.getByText('Monthly Unlimited')).toHaveCount(0);
  });
});
