import { describe, expect, it } from 'vitest';
import { getKnex } from '../db/knex.js';
import { useApi } from '../test/api.js';

describe('the turnstile', () => {
  const api = useApi({ database: true });
  const DENVER = 1;
  const BOULDER = 2;
  const FORT_COLLINS = 3;
  const lookup = async (q) => (await api.get(`/api/checkins/lookup?q=${encodeURIComponent(q)}`)).body.members;
  const present = async (locationId) => (await api.get(`/api/checkins/now?locationId=${locationId}`)).body.present;
  const checkIn = (member, locationId) => api.post('/api/checkins', { memberId: member.id, locationId });

  it('finds Marcus by his key tag and by part of his name', async () => {
    const byTag = await lookup('tg-204817');
    expect(byTag).toHaveLength(1);
    expect(byTag[0]).toEqual({
      id: expect.any(Number),
      firstName: 'Marcus',
      lastName: 'Bell',
      keyTag: 'TG-204817',
      homeLocationId: DENVER,
      joinedOn: '2023-03-14',
      plan: { id: 1, name: 'Monthly Unlimited', kind: 'monthly' },
      paidThrough: '2026-12-31',
      dueOn: '2027-01-01',
      dueCents: 4900,
      visitsLeft: null,
      packExpiresOn: null,
      frozenFrom: null,
      frozenUntil: null,
      canceledOn: null,
      visitedToday: false,
      visitsLast30Days: 14,
      openVisitId: null,
      openVisitLocationId: null,
    });
    expect((await lookup('marc')).map((member) => member.lastName)).toContain('Bell');
    expect(await lookup('bell marcus')).toHaveLength(1);
    expect(await lookup('nobody at all')).toEqual([]);
    expect(await lookup('  ')).toEqual([]);
  });

  it('finds Ángel typing "angel" and O\'Brien typing "obrien"', async () => {
    expect((await lookup('angel')).map((member) => member.firstName)).toEqual(['Ángel']);
    expect((await lookup('obrien')).map((member) => member.lastName)).toEqual(['O\'Brien']);
    expect((await lookup('de la cruz'))[0]).toMatchObject({ firstName: 'Sofia', frozenUntil: '2027-01-04' });
  });

  it('gives at most five members for a common piece of a name', async () => {
    expect(await lookup('an')).toHaveLength(5);
  });

  it('checks Marcus in and counts him as present', async () => {
    const marcus = await api.member('Marcus', 'Bell');
    expect(await present(DENVER)).toBe(12);
    const answer = await checkIn(marcus, DENVER);
    expect(answer.status).toBe(201);
    expect(answer.body).toMatchObject({ visit: { memberId: marcus.id, locationId: DENVER, day: '2026-12-03', checkedOutAt: null }, visitsLeft: null });
    expect(await present(DENVER)).toBe(13);
    expect(answer.body.alreadyHere).toBe(false);
    expect((await lookup('TG-204817'))[0]).toMatchObject({ visitedToday: true, openVisitId: answer.body.visit.id, openVisitLocationId: DENVER });
  });

  it('says when the member was already in at this location, and forgets a visit left open on another day', async () => {
    const marcus = await api.member('Marcus', 'Bell');
    await getKnex()('visits').insert({ member_id: marcus.id, loc_id: BOULDER, day: '2026-12-02', checked_in_at: new Date('2026-12-03T01:00:00Z') });
    expect((await lookup('TG-204817'))[0]).toMatchObject({ openVisitId: null, openVisitLocationId: null });
    expect((await checkIn(marcus, DENVER)).body.alreadyHere).toBe(false);
    expect((await checkIn(marcus, DENVER)).body.alreadyHere).toBe(true);
    expect((await checkIn(marcus, BOULDER)).body.alreadyHere).toBe(false);
    expect(await present(DENVER)).toBe(12);
  });

  it('a pack check-in takes one visit, and a second one on the same day takes none', async () => {
    const grace = await api.member('Grace', 'Okafor');
    expect((await checkIn(grace, BOULDER)).body.visitsLeft).toBe(3);
    expect((await checkIn(grace, BOULDER)).body.visitsLeft).toBe(3);
    expect(await api.member('Grace', 'Okafor')).toMatchObject({ visitsLeft: 3 });
    expect(await present(BOULDER)).toBe(8);
  });

  it('the last visit of a pack lets the member back in on the same day', async () => {
    const carlos = await api.member('Carlos', 'Mendoza');
    expect((await checkIn(carlos, DENVER)).body.visitsLeft).toBe(0);
    const back = await checkIn(carlos, DENVER);
    expect(back.status).toBe(201);
    expect(back.body.visitsLeft).toBe(0);
  });

  it('refuses Luis, who has no visits left, with 409 and writes the denial down', async () => {
    const luis = await api.member('Luis', 'Herrera');
    const denied = () => getKnex()('denied_checkins').where({ member_id: luis.id });
    const before = (await denied()).length;
    const answer = await checkIn(luis, DENVER);
    expect(answer.status).toBe(409);
    expect(answer.body).toEqual({ error: 'No visits left on the 10-Visit Pack', reason: 'no_visits' });
    const rows = await denied();
    expect(rows).toHaveLength(before + 1);
    expect(rows.at(-1)).toMatchObject({ loc_id: DENVER, reason: 'no_visits' });
    expect(await present(DENVER)).toBe(12);
  });

  it('refuses Hannah as overdue and allows Owen in grace', async () => {
    const hannah = await checkIn(await api.member('Hannah', 'Kim'), DENVER);
    expect(hannah.status).toBe(409);
    expect(hannah.body).toEqual({ error: 'Payment overdue since 2026-11-20', reason: 'overdue' });
    expect((await checkIn(await api.member('Owen', 'Park'), DENVER)).status).toBe(201);
  });

  it('refuses a frozen and a canceled member', async () => {
    expect((await checkIn(await api.member('Sofia', 'de la Cruz'), BOULDER)).body.reason).toBe('frozen');
    expect((await checkIn(await api.member('Anna', 'van der Berg'), BOULDER)).body.reason).toBe('canceled');
  });

  it('a member of Denver checks in at Boulder', async () => {
    const marcus = await api.member('Marcus', 'Bell');
    const answer = await checkIn(marcus, BOULDER);
    expect(answer.status).toBe(201);
    expect(answer.body.visit.locationId).toBe(BOULDER);
    expect(await present(BOULDER)).toBe(8);
    expect(await present(DENVER)).toBe(12);
  });

  it('checking in at another location closes the visit left open', async () => {
    const marcus = await api.member('Marcus', 'Bell');
    const first = await checkIn(marcus, DENVER);
    await checkIn(marcus, BOULDER);
    expect(await present(DENVER)).toBe(12);
    expect(await present(BOULDER)).toBe(8);
    const visit = await getKnex()('visits').where({ id: first.body.visit.id }).first();
    expect(visit.checked_out_at).not.toBeNull();
  });

  it('present counts each location on its own', async () => {
    expect([await present(DENVER), await present(BOULDER), await present(FORT_COLLINS)]).toEqual([12, 7, 5]);
  });

  it('checking out takes the member off the present count', async () => {
    const marcus = await api.member('Marcus', 'Bell');
    const { body } = await checkIn(marcus, DENVER);
    const out = await api.post(`/api/checkins/${body.visit.id}/checkout`);
    expect(out.status).toBe(200);
    expect(out.body.visit.checkedOutAt).not.toBeNull();
    expect(await present(DENVER)).toBe(12);
    expect((await api.post('/api/checkins/999999/checkout')).status).toBe(404);
  });

  it('says what is going on at a location today', async () => {
    const { status, body } = await api.get(`/api/checkins/now?locationId=${DENVER}`);
    expect(status).toBe(200);
    expect(body).toMatchObject({ present: 12, capacity: 120, checkinsToday: 18, deniedToday: 2 });
    // The hour of today with the most check-ins, and how many it had.
    expect(body.busiestHour).toEqual({ hour: expect.any(Number), checkins: expect.any(Number) });
    expect(body.busiestHour.checkins).toBeGreaterThan(0);
    expect(body.latest).toHaveLength(8);
    expect(body.latest[0]).toEqual({ id: expect.any(String), name: expect.any(String), plan: expect.any(String), kind: expect.stringMatching(/^(in|out|denied)$/), at: expect.any(String) });
    expect(body.latest.map((item) => item.at)).toEqual([...body.latest.map((item) => item.at)].sort().reverse());
    expect(body.latest.filter((item) => item.kind === 'denied').map((item) => item.name)).toContain('Luis Herrera');
    expect((await api.get('/api/checkins/now')).status).toBe(400);
  });

  it('counts for the desk the overdue members refused today and the packs with one visit left', async () => {
    const attention = async () => (await api.get(`/api/checkins/now?locationId=${DENVER}`)).body.attention;
    // Hannah was refused this morning, and Carlos has one visit left in his pack.
    expect(await attention()).toEqual({ overdueDeniedToday: 1, packsWithOneVisit: 1 });
    await checkIn(await api.member('Renee', 'Jackson'), DENVER);
    await checkIn(await api.member('Hannah', 'Kim'), DENVER);
    expect(await attention()).toEqual({ overdueDeniedToday: 2, packsWithOneVisit: 1 });
  });
});
