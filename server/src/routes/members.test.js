import { describe, expect, it } from 'vitest';
import { useApi } from '../test/api.js';

describe('the members', () => {
  const api = useApi({ database: true });
  const jordan = { firstName: 'Jordan', lastName: 'Reyes', email: 'jordan.reyes@example.com', phone: '(720) 555-0119', birthday: '1998-04-17', homeLocationId: 1, planId: 2, method: 'card' };

  it('lists every member in the order of the design\'s experiment', async () => {
    const { status, body } = await api.get('/api/members');
    expect(status).toBe(200);
    expect(body.members).toHaveLength(80);
    const known = ['Álvarez', 'Bell', 'Castellanos', 'Collins', 'de la Cruz', 'Herrera', 'Kim', 'O\'Brien', 'Okafor', 'Ramírez', 'Ramos', 'van der Berg', 'Volkov'];
    expect(body.members.map((member) => member.lastName).filter((name) => known.includes(name))).toEqual(known);
    expect(body.members.find((member) => member.lastName === 'Bell')).toEqual({
      id: expect.any(Number),
      firstName: 'Marcus',
      lastName: 'Bell',
      email: 'marcus.bell@example.com',
      keyTag: 'TG-204817',
      locationId: 1,
      plan: { id: 1, name: 'Monthly Unlimited', kind: 'monthly' },
      status: 'active',
      daysLate: 0,
      visitsLeft: null,
      lastVisit: expect.stringMatching(/^2026-12-0[23]T/),
      dueOn: '2027-01-01',
    });
  });

  it('says the state of each kind of member', async () => {
    expect(await api.member('Hannah', 'Kim')).toMatchObject({ status: 'overdue', daysLate: 13, dueOn: '2026-11-20' });
    expect(await api.member('Owen', 'Park')).toMatchObject({ status: 'grace', daysLate: 5 });
    expect(await api.member('Sofia', 'de la Cruz')).toMatchObject({ status: 'frozen' });
    expect(await api.member('Anna', 'van der Berg')).toMatchObject({ status: 'canceled' });
    expect(await api.member('Luis', 'Herrera')).toMatchObject({ status: 'no_visits', visitsLeft: 0, dueOn: null });
    expect(await api.member('Grace', 'Okafor')).toMatchObject({ status: 'active', visitsLeft: 4 });
  });

  it('sorts by last visit when asked', async () => {
    const { body } = await api.get('/api/members?sort=last_visit&dir=desc');
    const visits = body.members.map((member) => member.lastVisit).filter(Boolean);
    expect(visits).toEqual([...visits].sort().reverse());
    expect((await api.get('/api/members?sort=shoe_size')).status).toBe(400);
  });

  it('quotes the first payment of a plan', async () => {
    const { body } = await api.get('/api/members/quote?planId=2');
    expect(body).toMatchObject({ dueCents: 49980, paidThrough: '2027-12-02' });
    expect(body.lines).toHaveLength(2);
  });

  it('creates a member on the annual plan and charges 49980', async () => {
    const { status, body } = await api.post('/api/members', jordan);
    expect(status).toBe(201);
    expect(body.member).toMatchObject({ firstName: 'Jordan', lastName: 'Reyes', status: 'active', dueOn: '2027-12-03', joinedOn: '2026-12-03', plan: { name: 'Annual Unlimited' } });
    expect(body.member.keyTag).toMatch(/^TG-\d{6}$/);
    expect(body.payment).toMatchObject({ amountCents: 49980, method: 'card', paidOn: '2026-12-03' });
    expect((await api.get('/api/members')).body.members).toHaveLength(81);
  });

  it('refuses a member with a blank last name with 422 on lastName', async () => {
    const { status, body } = await api.post('/api/members', { ...jordan, lastName: '   ' });
    expect(status).toBe(422);
    expect(body.fields).toEqual({ lastName: 'Enter the last name' });
    expect((await api.get('/api/members')).body.members).toHaveLength(80);
  });

  it('refuses a plan that is no longer sold', async () => {
    const { status, body } = await api.post('/api/members', { ...jordan, planId: 6 });
    expect(status).toBe(422);
    expect(body.fields).toEqual({ planId: 'This plan is no longer sold' });
  });

  it('refuses a second member with the same e-mail with 409', async () => {
    const { status, body } = await api.post('/api/members', { ...jordan, email: 'Marcus.Bell@example.com' });
    expect(status).toBe(409);
    expect(body.fields).toEqual({ email: 'A member already has this e-mail' });
  });

  it('the profile brings the plan, the payments and the visits', async () => {
    const marcus = await api.member('Marcus', 'Bell');
    const { status, body } = await api.get(`/api/members/${marcus.id}`);
    expect(status).toBe(200);
    expect(body.member).toMatchObject({ firstName: 'Marcus', phone: '(303) 555-0142', birthday: '1991-06-02', joinedOn: '2023-03-14', paidThrough: '2026-12-31', emergencyContact: 'Dana Bell · (303) 555-0177' });
    expect(body.plan).toMatchObject({ name: 'Monthly Unlimited', priceCents: 4900 });
    expect(body.payments.map((payment) => [payment.ref, payment.dueOn, payment.paidOn, payment.method, payment.amountCents])).toEqual([
      ['December', '2026-12-01', '2026-12-01', 'card', 4900],
      ['November', '2026-11-01', '2026-11-03', 'cash', 4900],
      ['October', '2026-10-01', '2026-10-01', 'card', 4900],
    ]);
    expect(body.nextPayment).toEqual({ dueOn: '2027-01-01', amountCents: 4900 });
    expect(body.visits.length).toBeGreaterThan(0);
    expect(body.visits[0]).toMatchObject({ day: '2026-12-02', location: 'Denver LoDo' });
    expect(body.visitsLast30Days).toBe(14);
    expect((await api.get('/api/members/9999')).status).toBe(404);
  });

  it('changing Marcus to annual charges 45396 and runs through 2027-12-02', async () => {
    const marcus = await api.member('Marcus', 'Bell');
    const quote = await api.get(`/api/members/${marcus.id}/plan-quote?planId=2`);
    expect(quote.body).toMatchObject({ dueCents: 45396, paidThrough: '2027-12-02' });

    const { status, body } = await api.post(`/api/members/${marcus.id}/plan`, { planId: 2, method: 'card' });
    expect(status).toBe(200);
    expect(body.member).toMatchObject({ paidThrough: '2027-12-02', plan: { id: 2, name: 'Annual Unlimited', kind: 'annual' } });
    expect(body.payment).toMatchObject({ amountCents: 45396 });
    expect(await api.member('Marcus', 'Bell')).toMatchObject({ plan: { id: 2 }, dueOn: '2027-12-03' });
  });

  it('changing to a pack gives the visits and takes the dues away', async () => {
    const marcus = await api.member('Marcus', 'Bell');
    const { body } = await api.post(`/api/members/${marcus.id}/plan`, { planId: 4, method: 'cash' });
    expect(body.member).toMatchObject({ visitsLeft: 10, packExpiresOn: '2027-06-03', paidThrough: null, dueOn: null });
  });

  it('freezes a member and moves the last paid day', async () => {
    const marcus = await api.member('Marcus', 'Bell');
    const short = await api.post(`/api/members/${marcus.id}/freeze`, { from: '2026-12-04', until: '2026-12-08' });
    expect(short.status).toBe(422);
    expect(short.body.fields).toEqual({ until: 'A freeze lasts at least 7 days' });

    const { status, body } = await api.post(`/api/members/${marcus.id}/freeze`, { from: '2026-12-04', until: '2027-01-04' });
    expect(status).toBe(200);
    expect(body.member).toMatchObject({ frozenFrom: '2026-12-04', frozenUntil: '2027-01-04', paidThrough: '2027-02-01' });
  });

  it('refuses to freeze a member who is late, one who is frozen, and a freeze that starts in the past', async () => {
    const freeze = async (first, last, from = '2026-12-04', until = '2027-01-04') => api.post(`/api/members/${(await api.member(first, last)).id}/freeze`, { from, until });
    const late = await freeze('Hannah', 'Kim');
    expect(late.status).toBe(409);
    expect(late.body.error).toBe('A membership with a payment late cannot be frozen');
    expect(await api.member('Hannah', 'Kim')).toMatchObject({ status: 'overdue', dueOn: '2026-11-20' });
    const frozen = await freeze('Sofia', 'de la Cruz');
    expect(frozen.status).toBe(409);
    expect(frozen.body.error).toBe('This membership is already frozen');
    const past = await freeze('Marcus', 'Bell', '2026-12-01', '2026-12-20');
    expect(past.status).toBe(422);
    expect(past.body.fields).toEqual({ from: 'A freeze starts today or later' });
  });

  it('cancels a member, who keeps the plan until the last paid day', async () => {
    const marcus = await api.member('Marcus', 'Bell');
    const { status, body } = await api.post(`/api/members/${marcus.id}/cancel`, { reason: 'Moving away' });
    expect(status).toBe(200);
    expect(body.member).toMatchObject({ canceledOn: '2026-12-03', paidThrough: '2026-12-31', status: 'canceled' });
    expect((await api.post(`/api/members/${marcus.id}/cancel`, {})).status).toBe(409);
  });

  it('saves a change of the contact', async () => {
    const marcus = await api.member('Marcus', 'Bell');
    const { status, body } = await api.put(`/api/members/${marcus.id}`, { firstName: 'Marcus', lastName: 'Bell', email: 'marcus@example.com', phone: '(303) 555-0150', birthday: '1991-06-02', emergencyContact: '' });
    expect(status).toBe(200);
    expect(body.member).toMatchObject({ email: 'marcus@example.com', phone: '(303) 555-0150', emergencyContact: null });
    const blank = await api.put(`/api/members/${marcus.id}`, { firstName: 'Marcus', lastName: '', email: 'marcus@example.com' });
    expect(blank.status).toBe(422);
  });

  it('answers what it cannot read with 400, 404 or 422, never 500', async () => {
    expect((await api.get('/api/members?sort=constructor')).status).toBe(400);
    expect((await api.get('/api/members/99999999999')).status).toBe(404);
    expect((await api.get('/api/members/abc')).status).toBe(404);
    const date = await api.post('/api/members', { ...jordan, birthday: '2027-02-30' });
    expect(date.status).toBe(422);
    expect(date.body.fields).toEqual({ birthday: 'Enter the birthday as a date' });
    const list = await api.post('/api/members', { ...jordan, firstName: ['Jordan'] });
    expect(list.status).toBe(422);
    expect(list.body.fields).toEqual({ firstName: 'Enter the first name' });
    expect(api.log).toEqual([]);
  });

  it('refuses a way of paying the desk does not take', async () => {
    const created = await api.post('/api/members', { ...jordan, method: 'check' });
    expect(created.status).toBe(422);
    expect(created.body.fields).toEqual({ method: 'Choose card, cash or bank transfer' });
    const marcus = await api.member('Marcus', 'Bell');
    const changed = await api.post(`/api/members/${marcus.id}/plan`, { planId: 2, method: 'check' });
    expect(changed.status).toBe(422);
    expect(changed.body.fields).toEqual({ method: 'Choose card, cash or bank transfer' });
    expect(await api.member('Marcus', 'Bell')).toMatchObject({ plan: { id: 1 } });
  });

  it('keeps the reason of a cancellation', async () => {
    const marcus = await api.member('Marcus', 'Bell');
    const { body } = await api.post(`/api/members/${marcus.id}/cancel`, { reason: 'Price' });
    expect(body.member.cancelReason).toBe('Price');
    expect((await api.get(`/api/members/${marcus.id}`)).body.member.cancelReason).toBe('Price');
  });

  it('the three annual quotes agree', async () => {
    const hannah = await api.member('Hannah', 'Kim');
    const chloe = await api.member('Chloé', 'Martin');
    const signup = await api.get('/api/members/quote?planId=2');
    const change = await api.get(`/api/members/${hannah.id}/plan-quote?planId=2`);
    const renewal = await api.get(`/api/payments/renewal-quote?memberId=${chloe.id}`);
    expect([signup.body.dueCents, change.body.dueCents, renewal.body.dueCents]).toEqual([49980, 49980, 49980]);
  });
});
