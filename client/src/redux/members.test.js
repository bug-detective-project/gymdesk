import { describe, expect, it } from 'vitest';
import { MEMBERS_FAILED, MEMBERS_LOADED, MEMBERS_REQUESTED, MEMBER_CHANGED } from './constants/memberTypes';
import members from './reducers/members';

const bell = { id: 1, firstName: 'Marcus', lastName: 'Bell', plan: { id: 1, name: 'Monthly Unlimited', kind: 'monthly' } };
const alvarez = { id: 16, firstName: 'Inés', lastName: 'Álvarez', plan: { id: 3, name: 'Student Monthly', kind: 'monthly' } };
const loaded = members(undefined, { type: MEMBERS_LOADED, members: [alvarez, bell], sort: 'name', dir: 'desc' });

describe('the members in the store', () => {
  it('starts empty and not loaded', () => {
    expect(members(undefined, { type: '@@init' })).toEqual({ list: {}, ids: [], sort: 'name', dir: 'asc', loading: false, loaded: false, error: null });
  });

  it('keeps the members by id, and their order and its direction beside them', () => {
    expect(loaded.list).toEqual({ 1: bell, 16: alvarez });
    expect(loaded.ids).toEqual([16, 1]);
    expect(loaded).toMatchObject({ loading: false, loaded: true, error: null, sort: 'name', dir: 'desc' });
  });

  it('a changed member replaces only that member', () => {
    const annual = { ...bell, plan: { id: 2, name: 'Annual Unlimited', kind: 'annual' } };
    const next = members(loaded, { type: MEMBER_CHANGED, member: annual });
    expect(next.list[1]).toEqual(annual);
    expect(next.list[16]).toBe(alvarez);
    expect(next.ids).toBe(loaded.ids);
  });

  it('a changed member the list never loaded is left out', () => {
    expect(members(loaded, { type: MEMBER_CHANGED, member: { id: 99, firstName: 'New' } })).toBe(loaded);
  });

  it('a failed request leaves the list as it was and records the error', () => {
    const asking = members(loaded, { type: MEMBERS_REQUESTED });
    expect(asking.loading).toBe(true);
    const failed = members(asking, { type: MEMBERS_FAILED, error: 'Something went wrong on the server' });
    expect(failed).toMatchObject({ loading: false, error: 'Something went wrong on the server' });
    expect(failed.list).toBe(loaded.list);
    expect(failed.ids).toBe(loaded.ids);
  });
});
