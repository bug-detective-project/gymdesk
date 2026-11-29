import { describe, expect, it } from 'vitest';
import { MEMBERS_LOADED } from '../redux/constants/memberTypes';
import { createAppStore } from './index.ts';
import { LOCATION_KEY, loadLocation, locationChosen, persistLocation } from './locationSlice.ts';

describe('the store', () => {
  it('the classic reducers and the slices live in one store', () => {
    const store = createAppStore();
    store.dispatch({ type: MEMBERS_LOADED, members: [{ id: 1, firstName: 'Marcus' }], sort: 'name' });
    store.dispatch(locationChosen(2));
    const state = store.getState();
    expect(state.members.ids).toEqual([1]);
    expect(state.location.id).toBe(2);
  });

  it('starts at Denver LoDo when nothing was chosen', () => {
    expect(createAppStore().getState().location.id).toBe(1);
  });

  it('the chosen location survives a reload', () => {
    const store = createAppStore();
    persistLocation(store);
    store.dispatch(locationChosen('all'));
    expect(localStorage.getItem(LOCATION_KEY)).toBe('"all"');
    expect(createAppStore({ location: loadLocation() }).getState().location.id).toBe('all');
  });

  it('a broken stored value loads as Denver LoDo', () => {
    localStorage.setItem(LOCATION_KEY, '{oops');
    expect(loadLocation()).toEqual({ id: 1 });
    localStorage.setItem(LOCATION_KEY, '"mars"');
    expect(loadLocation()).toEqual({ id: 1 });
  });
});
