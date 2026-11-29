import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { fetchMembers } from '../redux/actions/memberActions';
import { CHANGE_QUOTE, MARCUS_PROFILE, MEMBERS, PLANS, mockApi } from '../test/mockApi.ts';
import { renderApp } from '../test/renderApp';
import { createAppStore } from './index.ts';
import { cancelMembership, changePlan, freezeMembership, loadProfile } from './memberProfileSlice.ts';

describe('a change made on the profile reaches the list of members', () => {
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

  it('a new plan', async () => {
    const store = await loaded({ 'POST /api/members/1/plan': { member: annual, payment: null } });
    await store.dispatch(changePlan({ id: 1, planId: 2, method: 'card' }));
    expect(inList(store).plan).toEqual({ id: 2, name: 'Annual Unlimited', kind: 'annual' });
    expect(inList(store).dueOn).toBe('2027-12-03');
  });

  it('a freeze', async () => {
    const frozen = { ...MARCUS_PROFILE.member, status: 'frozen', frozenFrom: '2026-12-04', frozenUntil: '2027-01-04', paidThrough: '2027-02-01', dueOn: '2027-02-02' };
    const store = await loaded({ 'POST /api/members/1/freeze': { member: frozen } });
    await store.dispatch(freezeMembership({ id: 1, from: '2026-12-04', until: '2027-01-04' }));
    expect(inList(store)).toMatchObject({ status: 'frozen', dueOn: '2027-02-02' });
  });

  it('a cancellation', async () => {
    const canceled = { ...MARCUS_PROFILE.member, status: 'canceled', canceledOn: '2026-12-03' };
    const store = await loaded({ 'POST /api/members/1/cancel': { member: canceled } });
    await store.dispatch(cancelMembership({ id: 1, reason: 'Price' }));
    expect(inList(store).status).toBe('canceled');
  });

  it('the Members screen shows the new plan without a reload', async () => {
    const { user, api } = await renderApp('/members', {
      routes: { 'GET /api/members': { members: MEMBERS }, 'GET /api/plans': { plans: PLANS }, 'GET /api/members/1': MARCUS_PROFILE, 'GET /api/members/1/plan-quote': CHANGE_QUOTE, 'POST /api/members/1/plan': { member: annual, payment: null } },
    });
    await user.click(await screen.findByRole('link', { name: 'Marcus Bell' }));
    await user.click(await screen.findByRole('button', { name: 'Change plan' }));
    const dialog = screen.getByRole('dialog', { name: 'Change plan' });
    await user.selectOptions(await within(dialog).findByRole('combobox', { name: 'New plan' }), 'Annual Unlimited');
    await within(dialog).findByText('Credit for the days already paid');
    await user.click(within(dialog).getByRole('button', { name: 'Change plan' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await user.click(within(screen.getByRole('navigation', { name: 'Sections' })).getByRole('link', { name: 'Members' }));
    const row = (await screen.findByRole('link', { name: 'Marcus Bell' })).closest('tr')!;
    expect(row).toHaveTextContent('Annual Unlimited');
    expect(row).toHaveTextContent('Dec 3, 2027');
    expect(api.sent('GET /api/members')).toHaveLength(1);
  });
});
