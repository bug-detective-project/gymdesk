import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

const card = (page: Page, name: string) => page.getByRole('article').filter({ has: page.getByRole('heading', { name, level: 2, exact: true }) });

test.describe('Ticket front-5: the Plans screen behaves as before', () => {
  test('creates a monthly plan with the price typed in cents', async ({ page }) => {
    await page.goto('/plans');
    await page.getByRole('button', { name: 'New plan' }).click();
    const dialog = page.getByRole('dialog', { name: 'New plan' });
    await dialog.getByRole('textbox', { name: 'Name' }).fill('Weekend Monthly');
    await dialog.getByRole('textbox', { name: 'Price' }).pressSequentially('2900');
    await expect(dialog.getByRole('textbox', { name: 'Price' })).toHaveValue('$29.00');
    await dialog.getByRole('textbox', { name: 'Description' }).fill('Saturdays and Sundays only.');
    await dialog.getByRole('button', { name: 'Save plan' }).click();

    await expect(dialog).toBeHidden();
    await expect(card(page, 'Weekend Monthly')).toContainText('$29.00');
  });

  test('shows the discount only for an annual plan and the visits only for a pack', async ({ page }) => {
    await page.goto('/plans');
    await page.getByRole('button', { name: 'New plan' }).click();
    const dialog = page.getByRole('dialog', { name: 'New plan' });
    await expect(dialog.getByRole('textbox', { name: 'Annual discount (%)' })).toHaveCount(0);
    await dialog.getByRole('combobox', { name: 'Kind' }).selectOption('annual');
    await expect(dialog.getByRole('textbox', { name: 'Annual discount (%)' })).toBeVisible();
    await dialog.getByRole('combobox', { name: 'Kind' }).selectOption('pack');
    await expect(dialog.getByRole('textbox', { name: 'Visits in the pack' })).toBeVisible();
    await expect(dialog.getByRole('textbox', { name: 'Annual discount (%)' })).toHaveCount(0);
  });

  test('saves a new price for a plan and shows the server\'s refusal of a missing name', async ({ page }) => {
    await page.goto('/plans');
    await card(page, 'Student Monthly').getByRole('button', { name: 'Edit' }).click();
    const dialog = page.getByRole('dialog', { name: 'Edit plan' });
    const price = dialog.getByRole('textbox', { name: 'Price' });
    await price.fill('');
    await price.pressSequentially('3700');
    await dialog.getByRole('textbox', { name: 'Name' }).fill('');
    await dialog.getByRole('button', { name: 'Save plan' }).click();
    await expect(dialog.getByRole('textbox', { name: 'Name' })).toHaveAttribute('aria-invalid', 'true');

    await dialog.getByRole('textbox', { name: 'Name' }).fill('Student Monthly');
    await dialog.getByRole('button', { name: 'Save plan' }).click();
    await expect(dialog).toBeHidden();
    await expect(card(page, 'Student Monthly')).toContainText('$37.00');
  });

  test('archives a plan after asking, and restores it', async ({ page }) => {
    await page.goto('/plans');
    await page.getByRole('button', { name: 'Archive Day Pass' }).click();
    const confirm = page.getByRole('dialog', { name: 'Archive the plan?' });
    await confirm.getByRole('button', { name: 'Archive plan' }).click();
    await expect(confirm).toBeHidden();
    await expect(card(page, 'Day Pass')).toContainText('Archived');

    await card(page, 'Day Pass').getByRole('button', { name: 'Restore' }).click();
    await expect(card(page, 'Day Pass').getByRole('button', { name: 'Edit' })).toBeVisible();
  });
});

test.describe('Ticket front-5: the plans module is a Redux Toolkit slice', () => {
  // A refactoring has no behavior to show: this is the one check that reads the code, for exactly
  // what the ticket's acceptance criteria state.
  const src = join(process.env.QA_APP_DIR ?? '', 'client', 'src');
  const read = (path: string) => readFileSync(join(src, path), 'utf8');

  test('client/src/store/plansSlice.ts makes the slice "plans" with createSlice', () => {
    expect(existsSync(join(src, 'store', 'plansSlice.ts')), 'client/src/store/plansSlice.ts').toBe(true);
    const slice = read('store/plansSlice.ts');
    expect(slice).toMatch(/\bcreateSlice\s*\(/);
    expect(slice).toMatch(/name:\s*['"]plans['"]/);
  });

  test('the classic constants, actions, reducer and selectors of the plans are gone', () => {
    for (const path of ['redux/constants/planTypes.js', 'redux/actions/planActions.js', 'redux/reducers/plans.js', 'redux/selectors/plans.js']) {
      expect(existsSync(join(src, path)), `client/src/${path}`).toBe(false);
    }
  });

  test('the Plans screen is still a class connected with connect', () => {
    expect(read('pages/Plans/PlansPage.jsx')).toMatch(/\bconnect\s*\(/);
  });
});
