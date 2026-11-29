import { expect, test } from '@playwright/test';
import type { APIRequestContext } from '@playwright/test';
import { LOCATIONS, LUIS, MARCUS, TODAY, memberNamed } from '../../../support/app.ts';

interface Report {
  visits: number;
  byDay: { day: string; visits: number }[];
  byLocation: { locationId: number; visits: number }[];
}

async function report(request: APIRequestContext): Promise<Report> {
  const response = await request.get('/api/reports/attendance?days=7');
  expect(response.status()).toBe(200);
  return response.json();
}
const visitsToday = (body: Report) => body.byDay.find((day) => day.day === TODAY)?.visits ?? 0;

async function checkIn(request: APIRequestContext, memberId: number, locationId: number): Promise<number> {
  const response = await request.post('/api/checkins', { data: { memberId, locationId } });
  expect(response.status(), 'the check-in is let through').toBe(201);
  return (await response.json()).visit.id;
}

test.describe('Ticket back-4: the attendance report counts a visit once', () => {
  test('a member who paid twice this week and came in once today is one visit', async ({ request }) => {
    const luis = await memberNamed(request, LUIS.firstName, LUIS.lastName);
    const before = visitsToday(await report(request));
    for (let pack = 0; pack < 2; pack += 1) {
      expect((await request.post('/api/payments', { data: { memberId: luis.id, method: 'card', paidOn: TODAY } })).status()).toBe(201);
    }
    await checkIn(request, luis.id, LOCATIONS.denver);

    const after = await report(request);
    expect(visitsToday(after)).toBe(before + 1);
  });

  test('a member who leaves and comes back on the same day is one visit', async ({ request }) => {
    const marcus = await memberNamed(request, MARCUS.firstName, MARCUS.lastName);
    const before = visitsToday(await report(request));
    const visit = await checkIn(request, marcus.id, LOCATIONS.denver);
    expect((await request.post(`/api/checkins/${visit}/checkout`)).status()).toBe(200);
    await checkIn(request, marcus.id, LOCATIONS.denver);

    expect(visitsToday(await report(request))).toBe(before + 1);
  });

  test('the total of the week counts a member who trained in two gyms on a day once, so it is less than the sum of the gyms', async ({ request }) => {
    const body = await report(request);
    const byGym = body.byLocation.reduce((sum, row) => sum + row.visits, 0);
    expect(body.visits).toBe(body.byDay.reduce((sum, day) => sum + day.visits, 0));
    expect(body.visits).toBeLessThan(byGym);
  });
});
