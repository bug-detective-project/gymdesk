import { describe, expect, it } from 'vitest';
import { fetchMembers } from '../redux/actions/memberActions';
import { MARCUS_PROFILE, MEMBERS, PLANS, mockApi, refusal } from '../test/mockApi.ts';
import { createAppStore } from './index.ts';
import { cancelMembership, changePlan, freezeMembership, loadProfile } from './memberProfileSlice.ts';

describe('the profile of a member in the store', () => {
  const annual = { ...MARCUS_PROFILE.member, plan: { id: 2, name: 'Annual Unlimited', kind: 'annual' }, paidThrough: '2027-12-02', dueOn: '2027-12-03' };
  /** Marcus as the list of members keeps him: the reducer of the list is JavaScript, so its state has no types. */
  const inList = (store: ReturnType<typeof createAppStore>) => (store.getState().members.list as Record<number, { plan: unknown; dueOn: string | null; status: string }>)[1];
  const loaded = async (routes = {}) => {
    mockApi({ 'GET /api/members': { members: MEMBERS }, 'GET /api/plans': { plans: PLANS }, 'GET /api/members/1': MARCUS_PROFILE, ...routes });
    const store = createAppStore();
    await store.dispatch(fetchMembers() as never);
    await store.dispatch(loadProfile(1));
    return store;
  };

  it('loads a profile', async () => {
    const store = await loaded();
    expect(store.getState().memberProfile).toMatchObject({ status: 'ready', error: null });
    expect(store.getState().memberProfile.current?.member.lastName).toBe('Bell');
    expect(store.getState().memberProfile.current?.payments).toHaveLength(2);
  });

  it('records why a profile could not be loaded', async () => {
    const store = await loaded({ 'GET /api/members/1': () => refusal(404, 'There is no member with this number') });
    expect(store.getState().memberProfile).toMatchObject({ status: 'failed', error: 'There is no member with this number', current: null });
  });

  it('changing the plan updates the profile and the member in the list', async () => {
    const store = await loaded({ 'POST /api/members/1/plan': { member: annual, payment: { id: 9, ref: 'Dec 2026 to Dec 2027', dueOn: '2026-12-03', paidOn: '2026-12-03', method: 'card', amountCents: 45396 } } });
    await store.dispatch(changePlan({ id: 1, planId: 2, method: 'card' }));
    expect(store.getState().memberProfile.current?.member.plan).toEqual({ id: 2, name: 'Annual Unlimited', kind: 'annual' });
    expect(store.getState().memberProfile.current?.payments[0]).toMatchObject({ amountCents: 45396 });
    expect(inList(store).plan).toEqual({ id: 2, name: 'Annual Unlimited', kind: 'annual' });
    expect(inList(store).dueOn).toBe('2027-12-03');
  });

  it('freezing updates both too', async () => {
    const frozen = { ...MARCUS_PROFILE.member, status: 'frozen', frozenFrom: '2026-12-04', frozenUntil: '2027-01-04', paidThrough: '2027-02-01', dueOn: '2027-02-02' };
    const store = await loaded({ 'POST /api/members/1/freeze': { member: frozen } });
    await store.dispatch(freezeMembership({ id: 1, from: '2026-12-04', until: '2027-01-04' }));
    expect(store.getState().memberProfile.current?.member).toMatchObject({ status: 'frozen', frozenUntil: '2027-01-04' });
    expect(inList(store)).toMatchObject({ status: 'frozen', dueOn: '2027-02-02' });
  });

  it('canceling updates both, and a refusal changes nothing', async () => {
    const store = await loaded({ 'POST /api/members/1/cancel': () => refusal(409, 'This membership is already canceled') });
    const result = await store.dispatch(cancelMembership({ id: 1, reason: 'Price' }));
    expect(result.payload).toEqual({ message: 'This membership is already canceled', fields: {} });
    expect(store.getState().memberProfile.current?.member.status).toBe('active');
    expect(inList(store).status).toBe('active');
  });
});
