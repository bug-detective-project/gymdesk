import { describe, expect, it } from 'vitest';
import { momentAt } from '../clock.js';
import { getKnex } from '../db/knex.js';
import { useApi } from '../test/api.js';

describe('a visit is one member at one location on one day, counted once', () => {
  const api = useApi({ database: true });
  const DENVER = 1;
  const BOULDER = 2;
  const report = async (query = 'days=7') => (await api.get(`/api/reports/attendance?${query}`)).body;
  /** Leaves only these visits in the database: [member id, location id, day, time in]. */
  const onlyVisits = async (visits) => {
    await getKnex()('visits').del();
    await getKnex()('visits').insert(
      visits.map(([memberId, locId, day, time]) => {
        const checkedIn = momentAt(day, `${time}:00`);
        return { member_id: memberId, loc_id: locId, day, checked_in_at: checkedIn, checked_out_at: new Date(checkedIn.getTime() + 60 * 60_000) };
      }),
    );
  };

  it('a member with two payments in the period is still one visit a day', async () => {
    await onlyVisits([
      [1, DENVER, '2026-12-01', '06:10'],
      [1, DENVER, '2026-12-02', '06:20'],
    ]);
    await getKnex()('payments').insert({ member_id: 1, plan_id: 1, ref: 'Locker', due_on: '2026-12-02', paid_on: '2026-12-02', method: 'cash', amount_cents: 500 });
    const { visits, byDay } = await report();
    expect(visits).toBe(2);
    expect(byDay.filter((day) => day.visits > 0).map((day) => [day.day, day.visits])).toEqual([
      ['2026-12-01', 1],
      ['2026-12-02', 1],
    ]);
  });

  it('three check-ins of one member on one day are one visit', async () => {
    await onlyVisits([
      [1, DENVER, '2026-12-03', '06:10'],
      [1, DENVER, '2026-12-03', '12:30'],
      [1, DENVER, '2026-12-03', '18:45'],
    ]);
    expect(await report()).toMatchObject({ visits: 1, members: 1 });
  });

  it('a member at two locations on one day counts in both and once in the total, which the CSV agrees with', async () => {
    await onlyVisits([
      [1, DENVER, '2026-12-02', '06:10'],
      [1, BOULDER, '2026-12-02', '18:00'],
    ]);
    expect(await report()).toMatchObject({ visits: 1, members: 1 });
    const csv = (await api.get('/api/reports/attendance.csv?days=7')).text.trim().split('\r\n');
    expect(csv.at(-1)).toBe('All locations,1,1');
  });
});
