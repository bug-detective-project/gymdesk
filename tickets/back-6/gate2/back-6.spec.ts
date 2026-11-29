import { expect, test } from '@playwright/test';
import { chooseLocation, members } from '../../../support/app.ts';
import type { Member } from '../../../support/app.ts';

const PERSON = new Intl.Collator('en-US');
const byPerson = (a: Member, b: Member) => PERSON.compare(a.lastName, b.lastName) || PERSON.compare(a.firstName, b.firstName);
const lastNames = (list: Member[]) => list.map((member) => member.lastName);

test.describe('Ticket back-6: the list of members sorts names as a person files them, on the server\'s database', () => {
  test('Álvarez comes before Bell, Ramírez before Ramos, and de la Cruz and van der Berg are not at the end', async ({ request }) => {
    const names = lastNames(await members(request, '?sort=name&dir=asc'));
    expect(names.indexOf('Álvarez')).toBeLessThan(names.indexOf('Bell'));
    expect(names.indexOf('Ramírez')).toBeLessThan(names.indexOf('Ramos'));
    expect(names.indexOf('de la Cruz')).toBeLessThan(names.indexOf('Herrera'));
    expect(names.indexOf('van der Berg')).toBeLessThan(names.indexOf('Volkov'));
  });

  test('every member, A to Z and Z to A, by last name and then first name', async ({ request }) => {
    const up = await members(request, '?sort=name&dir=asc');
    const down = await members(request, '?sort=name&dir=desc');
    expect(lastNames(up)).toEqual(lastNames([...up].sort(byPerson)));
    expect(lastNames(down)).toEqual(lastNames([...up].sort(byPerson).reverse()));
  });

  test('the Members screen shows the first page in that order', async ({ page, request }) => {
    const expected = [...(await members(request))].sort(byPerson).slice(0, 25).map((member) => `${member.firstName} ${member.lastName}`);
    await chooseLocation(page, 'all');
    await page.goto('/members');
    await expect.poll(() => page.getByRole('table').getByRole('link').allTextContents()).toEqual(expected);
  });
});
