import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { MARCUS, TODAY, chooseLocation, members } from '../../../support/app.ts';

/** Goes back to Members the way the desk does, through the menu: no reload of the page. */
async function backToMembers(page: Page): Promise<void> {
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: 'Members' }).click();
  await expect(page.getByRole('heading', { name: 'Members', level: 1 })).toBeVisible();
}

const rowOf = (page: Page, name: string) => page.getByRole('table').getByRole('row').filter({ has: page.getByRole('link', { name, exact: true }) });

test.describe('Ticket front-4: the members list follows what the profile changes', () => {
  test('after Marcus Bell changes to the annual plan, the list shows Annual Unlimited without a reload', async ({ page }) => {
    const name = `${MARCUS.firstName} ${MARCUS.lastName}`;
    await chooseLocation(page, 'all');
    await page.goto('/members');
    await expect(rowOf(page, name)).toContainText('Monthly Unlimited');

    await page.getByRole('link', { name, exact: true }).click();
    await page.getByRole('button', { name: 'Change plan' }).click();
    const dialog = page.getByRole('dialog', { name: 'Change plan' });
    await dialog.getByRole('combobox', { name: 'New plan' }).selectOption({ label: 'Annual Unlimited' });
    await expect(dialog.getByText('Credit for the days already paid')).toBeVisible();
    await dialog.getByRole('button', { name: 'Change plan' }).click();
    await expect(dialog).toBeHidden();

    await backToMembers(page);
    await expect(rowOf(page, name)).toContainText('Annual Unlimited');
  });

  test('after a freeze that starts today, the list shows the member as frozen', async ({ page, request }) => {
    const member = (await members(request)).find((one) => one.status === 'active' && one.plan.kind === 'monthly' && one.lastName !== MARCUS.lastName);
    expect(member).toBeTruthy();
    const name = `${member!.firstName} ${member!.lastName}`;
    await chooseLocation(page, 'all');
    await page.goto('/members');
    await expect(rowOf(page, name)).toContainText('Active');

    await page.getByRole('link', { name, exact: true }).click();
    await page.getByRole('button', { name: 'Freeze', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: 'Freeze the membership?' });
    // The form opens on a freeze that starts tomorrow; a member is frozen from the first day of the freeze.
    await expect(dialog.getByLabel('From')).not.toHaveValue('');
    await dialog.getByLabel('From').fill(TODAY);
    // Exact: the other button of the dialog is "Do not freeze".
    await dialog.getByRole('button', { name: 'Freeze', exact: true }).click();
    await expect(dialog).toBeHidden();

    await backToMembers(page);
    await expect(rowOf(page, name)).toContainText('Frozen');
  });
});
