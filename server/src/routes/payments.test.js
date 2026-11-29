import { describe, expect, it } from 'vitest';
import { getKnex } from '../db/knex.js';
import { useApi } from '../test/api.js';

describe('billing', () => {
  const api = useApi({ database: true });

  it('sums what was collected, what is due and what is overdue at a location', async () => {
    const { status, body } = await api.get('/api/billing/summary?locationId=1');
    expect(status).toBe(200);
    const collected = await getKnex()('payments')
      .join('members', 'members.id', 'payments.member_id')
      .where('members.loc_id', 1)
      .whereBetween('paid_on', ['2026-12-01', '2026-12-03'])
      .sum({ cents: 'amount_cents' })
      .count({ payments: '*' })
      .first();
    expect(body).toEqual({
      month: '2026-12',
      collectedCents: Number(collected.cents),
      payments: Number(collected.payments),
      // Thirteen members of Denver LoDo have a due day from today to the end of the month.
      dueCents: 102580,
      dueMembers: 13,
      // Hannah, Chloé, Theo and Renee are past the 7 days of grace.
      overdueCents: 63280,
      overdueMembers: 4,
      // Fiona's annual plan comes due in the next 30 days.
      renewals: 1,
    });
    expect(body.payments).toBeGreaterThan(0);
  });

  it('sums the three locations when none is given', async () => {
    const all = (await api.get('/api/billing/summary')).body;
    const each = await Promise.all([1, 2, 3].map(async (id) => (await api.get(`/api/billing/summary?locationId=${id}`)).body));
    for (const key of ['collectedCents', 'payments', 'dueCents', 'dueMembers', 'overdueCents', 'overdueMembers', 'renewals']) {
      expect(all[key], key).toBe(each.reduce((total, summary) => total + summary[key], 0));
    }
  });

  it('lists Hannah as 13 days overdue and Owen in grace', async () => {
    const { body } = await api.get('/api/billing/dues?locationId=1&status=overdue');
    const row = (name) => body.dues.find((due) => due.name === name);
    expect(row('Hannah Kim')).toMatchObject({ plan: 'Monthly Unlimited', ref: 'November', dueOn: '2026-11-20', status: 'overdue', daysLate: 13, amountCents: 4900 });
    expect(row('Owen Park')).toMatchObject({ status: 'grace', daysLate: 5 });
    expect(row('Chloé Martin')).toMatchObject({ plan: 'Annual Unlimited', status: 'overdue', daysLate: 9, amountCents: 49980 });
    // The latest first, and nobody who is not late.
    expect(body.dues.map((due) => due.daysLate)).toEqual([...body.dues.map((due) => due.daysLate)].sort((a, b) => b - a));
    expect(body.dues.every((due) => due.daysLate > 0)).toBe(true);
    expect(body.dues).toHaveLength(7);
  });

  it('lists what was paid this month and what is still to come', async () => {
    const paid = (await api.get('/api/billing/dues?locationId=1&status=paid')).body.dues;
    expect(paid.find((due) => due.name === 'Marcus Bell')).toMatchObject({ status: 'paid', paidOn: '2026-12-01', method: 'card', amountCents: 4900 });
    const due = (await api.get('/api/billing/dues?locationId=1&status=due')).body.dues;
    expect(due).toHaveLength(13);
    expect(due.every((row) => row.status === 'due' && row.daysLate === 0)).toBe(true);
    const all = (await api.get('/api/billing/dues?locationId=1')).body.dues;
    expect(all).toHaveLength(paid.length + due.length + 7);
  });

  it('recording a payment moves the last paid day and gives access back', async () => {
    const hannah = await api.member('Hannah', 'Kim');
    const { status, body } = await api.post('/api/payments', { memberId: hannah.id, dueOn: '2026-11-20', method: 'cash', paidOn: '2026-12-03' });
    expect(status).toBe(201);
    expect(body.payment).toMatchObject({ ref: 'November', dueOn: '2026-11-20', paidOn: '2026-12-03', method: 'cash', amountCents: 4900 });
    expect(body.member).toMatchObject({ paidThrough: '2026-12-19', status: 'active', dueOn: '2026-12-20' });
  });

  it('refuses a second payment of a due day that was already paid', async () => {
    const hannah = await api.member('Hannah', 'Kim');
    const payment = { memberId: hannah.id, dueOn: '2026-11-20', method: 'cash', paidOn: '2026-12-03' };
    expect((await api.post('/api/payments', payment)).status).toBe(201);
    // The same click again: November is paid now, and the next due day is another one.
    const again = await api.post('/api/payments', payment);
    expect(again.status).toBe(409);
    expect(again.body.error).toBe('Hannah Kim already paid what was due on 2026-11-20');
    expect(await api.member('Hannah', 'Kim')).toMatchObject({ dueOn: '2026-12-20' });
    expect(await getKnex()('payments').where({ member_id: hannah.id, due_on: '2026-11-20' })).toHaveLength(1);
  });

  it('asks which due day is being paid', async () => {
    const hannah = await api.member('Hannah', 'Kim');
    const answer = await api.post('/api/payments', { memberId: hannah.id, method: 'cash', paidOn: '2026-12-03' });
    expect(answer.status).toBe(422);
    expect(answer.body.fields).toEqual({ dueOn: 'Say which due day is being paid' });
  });

  it('refuses a payment when nothing is due this month', async () => {
    const marcus = await api.member('Marcus', 'Bell');
    const before = Number((await getKnex()('payments').count().first()).count);
    // December is paid, and January is not due this month.
    const answer = await api.post('/api/payments', { memberId: marcus.id, dueOn: '2027-01-01', method: 'card', paidOn: '2026-12-03' });
    expect(answer.status).toBe(409);
    expect(answer.body.error).toBe('Marcus Bell has nothing to pay this month');
    expect(Number((await getKnex()('payments').count().first()).count)).toBe(before);
    expect(await api.member('Marcus', 'Bell')).toMatchObject({ dueOn: '2027-01-01' });
  });

  it('refuses a method the desk does not take and a day that has not come', async () => {
    const hannah = await api.member('Hannah', 'Kim');
    const answer = await api.post('/api/payments', { memberId: hannah.id, dueOn: '2026-11-20', method: 'check', paidOn: '2026-12-04' });
    expect(answer.status).toBe(422);
    expect(answer.body.fields).toEqual({ method: 'Choose card, cash or bank transfer', paidOn: 'The payment day cannot be after today' });
  });

  it('renews Chloé\'s annual plan for 49980 through 2027-11-23', async () => {
    const chloe = await api.member('Chloé', 'Martin');
    const quote = await api.get(`/api/payments/renewal-quote?memberId=${chloe.id}`);
    expect(quote.body).toMatchObject({ name: 'Chloé Martin', plan: 'Annual Unlimited', dueOn: '2026-11-24', dueCents: 49980, paidThrough: '2027-11-23' });
    const { body } = await api.post('/api/payments', { memberId: chloe.id, dueOn: '2026-11-24', method: 'card', paidOn: '2026-12-03' });
    expect(body.payment).toMatchObject({ amountCents: 49980, ref: 'Nov 2026 to Nov 2027' });
    expect(body.member).toMatchObject({ paidThrough: '2027-11-23', status: 'active' });
  });

  it('sells Luis a new pack: 10 visits, valid for 6 months, and no due day', async () => {
    const luis = await api.member('Luis', 'Herrera');
    const quote = await api.get(`/api/payments/renewal-quote?memberId=${luis.id}`);
    expect(quote.body).toMatchObject({ plan: '10-Visit Pack', dueOn: null, dueCents: 13000, visits: 10, packExpiresOn: '2027-06-03' });
    const { status, body } = await api.post('/api/payments', { memberId: luis.id, method: 'card', paidOn: '2026-12-03' });
    expect(status).toBe(201);
    expect(body.member).toMatchObject({ visitsLeft: 10, packExpiresOn: '2027-06-03', dueOn: null, status: 'active' });
    // A pack bought with visits still in the old one adds to them.
    const grace = await api.member('Grace', 'Okafor');
    expect((await api.post('/api/payments', { memberId: grace.id, method: 'card', paidOn: '2026-12-03' })).body.member).toMatchObject({ visitsLeft: 14 });
  });

  it('a pack is valid from the day it was paid, not from the day it was typed in', async () => {
    const luis = await api.member('Luis', 'Herrera');
    const { body } = await api.post('/api/payments', { memberId: luis.id, method: 'cash', paidOn: '2026-12-01' });
    expect(body.payment).toMatchObject({ paidOn: '2026-12-01', dueOn: '2026-12-01' });
    expect(body.member).toMatchObject({ packExpiresOn: '2027-06-01' });
  });

  it('exports the dues as CSV with a header row', async () => {
    const answer = await api.get('/api/billing/export.csv?locationId=1&status=overdue');
    expect(answer.status).toBe(200);
    expect(answer.headers['content-type']).toMatch(/^text\/csv/);
    const lines = answer.text.trim().split('\r\n');
    expect(lines[0]).toBe('Member,Plan,For,Due,Status,Days late,Amount,Paid on,Method');
    expect(lines).toHaveLength(8);
    expect(lines).toContain('Hannah Kim,Monthly Unlimited,November,2026-11-20,overdue,13,49.00,,');
  });
});
