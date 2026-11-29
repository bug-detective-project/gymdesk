import { expect, test } from '@playwright/test';
import type { APIRequestContext, Page } from '@playwright/test';
import { LOCATIONS, chooseLocation, members, scan } from '../../../support/app.ts';

/**
 * Members the turnstile lets in who are in no gym right now: each one read adds one to the count.
 * (Someone who came and left today counts too; someone still inside would not add anything.)
 */
async function freeToEnter(request: APIRequestContext, count: number): Promise<{ name: string; keyTag: string }[]> {
  const candidates = (await members(request)).filter((member) => member.status === 'active' && member.plan.kind !== 'pack');
  const found: { name: string; keyTag: string }[] = [];
  for (const member of candidates) {
    const lookup = await request.get(`/api/checkins/lookup?q=${encodeURIComponent(member.keyTag)}`);
    const facts = ((await lookup.json()) as { members: { openVisitId: number | null }[] }).members[0];
    if (facts.openVisitId === null) {
      found.push({ name: `${member.firstName} ${member.lastName}`, keyTag: member.keyTag });
    }
    if (found.length === count) {
      break;
    }
  }
  expect(found).toHaveLength(count);
  return found;
}

/** Opens the turnstile of Denver LoDo and waits for what a tag needs: the count and the day of the gyms. */
async function openTurnstile(page: Page): Promise<number> {
  await chooseLocation(page, LOCATIONS.denver);
  await page.goto('/');
  await expect(page.getByTestId('present')).toHaveText(/^\d+$/);
  await expect(page.getByRole('region', { name: 'In the gym now' })).toContainText('Denver LoDo');
  return Number(await page.getByTestId('present').textContent());
}

test.describe('Ticket front-3: the present count follows every tag the reader reads', () => {
  test('two tags read one right after the other add two to the members in the gym', async ({ page, request }) => {
    const [first, second] = await freeToEnter(request, 2);
    const before = await openTurnstile(page);

    await scan(page, first.keyTag);
    await expect(page.getByText(`${first.name} is in.`)).toBeVisible();
    await scan(page, second.keyTag);
    await expect(page.getByText(`${second.name} is in.`)).toBeVisible();

    await expect(page.getByTestId('present')).toHaveText(String(before + 2));
  });

  test('three tags in a row add three', async ({ page, request }) => {
    const three = await freeToEnter(request, 3);
    const before = await openTurnstile(page);

    for (const member of three) {
      await scan(page, member.keyTag);
      await expect(page.getByText(`${member.name} is in.`)).toBeVisible();
    }

    await expect(page.getByTestId('present')).toHaveText(String(before + 3));
  });

  test('two tags read with no pause between them, as a couple at the turnstile, add two', async ({ page, request }) => {
    const [first, second] = await freeToEnter(request, 2);
    const before = await openTurnstile(page);

    await scan(page, first.keyTag);
    await scan(page, second.keyTag);

    await expect(page.getByTestId('present')).toHaveText(String(before + 2));
  });
});
