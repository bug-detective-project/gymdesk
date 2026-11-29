import { expect, test } from '@playwright/test';
import type { APIRequestContext } from '@playwright/test';
import { LOCATIONS, LUIS, chooseLocation, memberNamed, membersOnPlan } from '../../../support/app.ts';

interface Facts {
  id: number;
  firstName: string;
  lastName: string;
  keyTag: string;
  visitsLeft: number | null;
  visitedToday: boolean;
}

/** What the turnstile's lookup tells the screen about one key tag. */
async function factsOf(request: APIRequestContext, keyTag: string): Promise<Facts> {
  const response = await request.get(`/api/checkins/lookup?q=${encodeURIComponent(keyTag)}`);
  expect(response.status()).toBe(200);
  return ((await response.json()) as { members: Facts[] }).members[0];
}

test.describe('Ticket front-2: the turnstile tells zero visits apart from no limit', () => {
  test('Luis Herrera, a pack with no visits left, gets a red answer and no check-in button', async ({ page, request }) => {
    const luis = await memberNamed(request, LUIS.firstName, LUIS.lastName);
    expect(luis.visitsLeft).toBe(0);
    await chooseLocation(page, LOCATIONS.denver);
    await page.goto(`/?q=${encodeURIComponent(luis.keyTag)}`);

    const answer = page.getByRole('region', { name: 'Answer' });
    await expect(answer.getByRole('heading', { name: 'Luis Herrera' })).toBeVisible();
    await expect(answer).toContainText('Denied');
    await expect(answer).toContainText('no visits left');
    await expect(answer.getByRole('button', { name: 'Check in' })).toHaveCount(0);
  });

  test('a pack with visits left is still let in', async ({ page, request }) => {
    // `active` leaves out the pack that ran out of time with visits still in it.
    const packs = (await membersOnPlan(request, '10-Visit Pack')).filter((member) => member.status === 'active' && (member.visitsLeft ?? 0) > 1);
    expect(packs.length).toBeGreaterThan(0);
    await chooseLocation(page, LOCATIONS.denver);
    await page.goto(`/?q=${encodeURIComponent(packs[0].keyTag)}`);

    const answer = page.getByRole('region', { name: 'Answer' });
    await expect(answer).toContainText('Allowed');
    await expect(answer.getByRole('button', { name: 'Check in' })).toBeVisible();
  });

  test('a member on an unlimited plan, paid up, is let in', async ({ page, request }) => {
    const marcus = await memberNamed(request, 'Marcus', 'Bell');
    expect(marcus.visitsLeft).toBeNull();
    await chooseLocation(page, LOCATIONS.denver);
    await page.goto(`/?q=${encodeURIComponent(marcus.keyTag)}`);
    await expect(page.getByRole('region', { name: 'Answer' })).toContainText('Allowed');
  });

  test('a day pass that already came in today, with no visits left, may come back in', async ({ page, request }) => {
    const passes = await membersOnPlan(request, 'Day Pass');
    const facts = await Promise.all(passes.map((member) => factsOf(request, member.keyTag)));
    const back = facts.find((member) => member.visitedToday && member.visitsLeft === 0);
    expect(back, 'a day pass bought and used today').toBeTruthy();
    await chooseLocation(page, LOCATIONS.denver);
    await page.goto(`/?q=${encodeURIComponent(back!.keyTag)}`);

    const answer = page.getByRole('region', { name: 'Answer' });
    await expect(answer).toContainText('Allowed');
    await expect(answer).toContainText('already in today');
  });
});
