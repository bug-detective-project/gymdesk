import { describe, expect, it } from 'vitest';
import { createAppStore } from '../store';
import { BILLING_SUMMARY, DUES, MEMBERS, PLANS, mockApi } from '../test/mockApi';
import { fetchMembers } from './actions/memberActions';
import { recordPayment } from './actions/paymentActions';

describe('recording a payment', () => {
  it('brings the member up to date in the list of members too', async () => {
    mockApi({
      'GET /api/members': { members: MEMBERS },
      'GET /api/plans': { plans: PLANS },
      'GET /api/billing/summary': BILLING_SUMMARY,
      'GET /api/billing/dues': { dues: DUES },
      'POST /api/payments': () => new Response(JSON.stringify({ member: { id: 4, status: 'active', daysLate: 0, dueOn: '2026-12-20' }, payment: { id: 900 } }), { status: 201 }),
    });
    const store = createAppStore();
    await store.dispatch(fetchMembers());
    expect(store.getState().members.list[4]).toMatchObject({ status: 'overdue', daysLate: 13 });
    await store.dispatch(recordPayment({ memberId: 4, dueOn: '2026-11-20', method: 'cash', paidOn: '2026-12-03' }, 1, 'all'));
    expect(store.getState().members.list[4]).toMatchObject({ lastName: 'Kim', status: 'active', daysLate: 0, dueOn: '2026-12-20' });
  });
});
