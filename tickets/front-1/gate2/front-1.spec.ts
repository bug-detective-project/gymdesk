import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { LOCATIONS, MARCUS, chooseLocation } from '../../../support/app.ts';

/** The names the list shows, in order: each row links to its member by name. */
const names = (page: Page) => page.getByRole('table').getByRole('link').allTextContents();

test.describe('Ticket front-1: the Members screen finds a member by key tag', () => {
  test('the desk of Denver LoDo types Marcus Bell\'s key tag and finds him', async ({ page }) => {
    await chooseLocation(page, LOCATIONS.denver);
    await page.goto('/members');
    await expect(page.getByRole('link', { name: `${MARCUS.firstName} ${MARCUS.lastName}` })).toBeVisible();

    await page.getByRole('searchbox', { name: 'Search members' }).fill(MARCUS.keyTag);

    await expect.poll(() => names(page)).toEqual([`${MARCUS.firstName} ${MARCUS.lastName}`]);
  });

  test('part of the key tag, without the prefix, finds him too', async ({ page }) => {
    await chooseLocation(page, 'all');
    await page.goto('/members');
    await expect(page.getByRole('link', { name: `${MARCUS.firstName} ${MARCUS.lastName}` })).toBeVisible();

    await page.getByRole('searchbox', { name: 'Search members' }).fill(MARCUS.keyTag.replace('TG-', ''));

    await expect.poll(() => names(page)).toEqual([`${MARCUS.firstName} ${MARCUS.lastName}`]);
  });

  test('the search by name still works, accents and all', async ({ page }) => {
    await chooseLocation(page, 'all');
    await page.goto('/members');
    await page.getByRole('searchbox', { name: 'Search members' }).fill('angel');
    await expect.poll(() => names(page)).toEqual(['Ángel Ramírez']);
  });
});
