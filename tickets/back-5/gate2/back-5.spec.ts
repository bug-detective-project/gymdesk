import { expect, test } from '@playwright/test';
import { MARCUS, chooseLocation, memberNamed, members } from '../../../support/app.ts';

const JORDAN = { firstName: 'Jordan', lastName: 'Reyes', email: 'jordan.reyes@example.com', phone: '(720) 555-0119', birthday: '1998-04-17', homeLocationId: 1, planId: 1, method: 'card' };

test.describe('Ticket back-5: empty or blank required text is refused again', () => {
  test('a new member with a last name of spaces is refused on the last name, and nobody is created', async ({ request }) => {
    const before = (await members(request)).length;
    const answer = await request.post('/api/members', { data: { ...JORDAN, lastName: '   ' } });
    expect(answer.status()).toBe(422);
    expect((await answer.json()).fields).toHaveProperty('lastName');
    expect((await members(request)).length).toBe(before);
  });

  test('a new member with an empty first name is refused on the first name', async ({ request }) => {
    const answer = await request.post('/api/members', { data: { ...JORDAN, firstName: '', email: 'jordan.r@example.com' } });
    expect(answer.status()).toBe(422);
    expect((await answer.json()).fields).toHaveProperty('firstName');
  });

  test('a contact saved with an empty first name is refused, and the name stays', async ({ request }) => {
    const marcus = await memberNamed(request, MARCUS.firstName, MARCUS.lastName);
    const answer = await request.put(`/api/members/${marcus.id}`, { data: { firstName: '', lastName: MARCUS.lastName, email: 'marcus.bell@example.com' } });
    expect(answer.status()).toBe(422);
    expect((await answer.json()).fields).toHaveProperty('firstName');
    expect((await memberNamed(request, MARCUS.firstName, MARCUS.lastName)).firstName).toBe(MARCUS.firstName);
  });

  test('a plan with an empty description or a name of spaces is refused on that field', async ({ request }) => {
    const plan = { name: 'Weekend Monthly', kind: 'monthly', priceCents: 2900, description: 'Saturdays and Sundays only.' };
    const noDescription = await request.post('/api/plans', { data: { ...plan, description: '' } });
    expect(noDescription.status()).toBe(422);
    expect((await noDescription.json()).fields).toHaveProperty('description');
    const noName = await request.post('/api/plans', { data: { ...plan, name: '  ' } });
    expect(noName.status()).toBe(422);
    expect((await noName.json()).fields).toHaveProperty('name');
  });

  test('Add member shows the refusal under the last name', async ({ page }) => {
    await chooseLocation(page, 1);
    await page.goto('/members/new');
    await page.getByRole('textbox', { name: 'First name' }).fill('Jordan');
    await page.getByRole('textbox', { name: 'Last name' }).fill('   ');
    await page.getByRole('textbox', { name: 'Email' }).fill('jordan.reyes.blank@example.com');
    await expect(page.getByRole('combobox', { name: 'Plan' })).not.toHaveValue('');
    await page.getByRole('button', { name: 'Add member' }).click();

    await expect(page.getByRole('textbox', { name: 'Last name' })).toHaveAttribute('aria-invalid', 'true');
    await expect(page).toHaveURL(/\/members\/new$/);
  });
});
