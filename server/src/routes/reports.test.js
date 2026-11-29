import { describe, expect, it } from 'vitest';
import { momentAt } from '../clock.js';
import { getKnex } from '../db/knex.js';
import { useApi } from '../test/api.js';

describe('the attendance report', () => {
  const api = useApi({ database: true });
  const DENVER = 1;
  const BOULDER = 2;
  const report = async (query = 'days=7') => (await api.get(`/api/reports/attendance?${query}`)).body;
  /** Leaves only these visits in the database: [member id, location id, day, time in]. */
  const onlyVisits = async (visits) => {
    await getKnex()('visits').del();
    if (visits.length === 0) {
      return;
    }
    await getKnex()('visits').insert(
      visits.map(([memberId, locId, day, time]) => {
        const checkedIn = momentAt(day, `${time}:00`);
        return { member_id: memberId, loc_id: locId, day, checked_in_at: checkedIn, checked_out_at: new Date(checkedIn.getTime() + 60 * 60_000) };
      }),
    );
  };

  it('a member who checks in three times in a day is one visit', async () => {
    await onlyVisits([
      [1, DENVER, '2026-12-03', '06:10'],
      [1, DENVER, '2026-12-03', '12:30'],
      [1, DENVER, '2026-12-03', '18:45'],
    ]);
    expect(await report()).toMatchObject({ from: '2026-11-27', to: '2026-12-03', visits: 1, members: 1 });
  });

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

  it('a member who visits two locations counts in both and once in the total', async () => {
    await onlyVisits([
      [1, DENVER, '2026-12-02', '06:10'],
      [1, BOULDER, '2026-12-02', '18:00'],
      [2, BOULDER, '2026-12-02', '07:00'],
    ]);
    const { visits, members, byLocation } = await report();
    expect({ visits, members }).toEqual({ visits: 2, members: 2 });
    expect(byLocation).toEqual([
      { locationId: 1, name: 'Denver LoDo', visits: 1, members: 1 },
      { locationId: 2, name: 'Boulder', visits: 2, members: 2 },
      { locationId: 3, name: 'Fort Collins', visits: 0, members: 0 },
    ]);
  });

  it('the days add up to the total', async () => {
    for (const days of [7, 30, 365]) {
      const { visits, byDay, members } = await report(`days=${days}`);
      expect(byDay, `${days} days`).toHaveLength(days);
      expect(byDay.reduce((total, day) => total + day.visits, 0), `${days} days`).toBe(visits);
      expect(members).toBeGreaterThan(0);
      expect(members).toBeLessThanOrEqual(80);
    }
    expect((await report('days=7')).byDay.at(-1).day).toBe('2026-12-03');
  });

  it('counts one location when asked', async () => {
    await onlyVisits([
      [1, DENVER, '2026-12-02', '06:10'],
      [1, BOULDER, '2026-12-02', '18:00'],
      [2, BOULDER, '2026-12-01', '07:00'],
    ]);
    expect(await report(`days=7&locationId=${BOULDER}`)).toMatchObject({ visits: 2, members: 2 });
    expect(await report(`days=7&locationId=${DENVER}`)).toMatchObject({ visits: 1, members: 1 });
  });

  it('the busiest hour is the one with the most check-ins', async () => {
    await onlyVisits([
      [1, DENVER, '2026-12-01', '06:10'],
      [2, DENVER, '2026-12-01', '06:40'],
      [3, DENVER, '2026-12-02', '06:05'],
      [4, DENVER, '2026-12-02', '17:30'],
    ]);
    const { busiestHour, byHour, averageStayMinutes } = await report();
    expect(busiestHour).toEqual({ hour: 6, checkins: 3 });
    expect(byHour.map((item) => item.hour)).toEqual([5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]);
    expect(byHour.find((item) => item.hour === 17)).toEqual({ hour: 17, checkins: 1 });
    expect(averageStayMinutes).toBe(60);
  });

  it('answers an empty period with zeros', async () => {
    await onlyVisits([]);
    expect(await report()).toMatchObject({ visits: 0, members: 0, busiestHour: null, averageStayMinutes: null });
  });

  it('refuses a period it does not know', async () => {
    expect((await api.get('/api/reports/attendance?days=12')).status).toBe(400);
  });

  it('exports the table by location as CSV', async () => {
    await onlyVisits([
      [1, DENVER, '2026-12-02', '06:10'],
      [1, BOULDER, '2026-12-02', '18:00'],
    ]);
    const answer = await api.get('/api/reports/attendance.csv?days=7');
    expect(answer.headers['content-type']).toMatch(/^text\/csv/);
    expect(answer.text.trim().split('\r\n')).toEqual(['Location,Visits,Members', 'Denver LoDo,1,1', 'Boulder,1,1', 'Fort Collins,0,0', 'All locations,1,1']);
  });

  it('a CSV of one location lists the three and has no row for the whole chain', async () => {
    await onlyVisits([
      [1, DENVER, '2026-12-02', '06:10'],
      [1, BOULDER, '2026-12-02', '18:00'],
    ]);
    const answer = await api.get('/api/reports/attendance.csv?days=7&locationId=2');
    expect(answer.text.trim().split('\r\n')).toEqual(['Location,Visits,Members', 'Denver LoDo,1,1', 'Boulder,1,1', 'Fort Collins,0,0']);
  });
});
