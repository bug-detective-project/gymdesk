import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction, Store } from '@reduxjs/toolkit';

/** A gym of the chain, or every one of them (the reports and the billing can show the whole chain). */
export type LocationChoice = number | 'all';

export interface LocationState {
  id: LocationChoice;
}

export const LOCATION_KEY = 'gymdesk.location.v1';
const DENVER_LODO = 1;

const locationSlice = createSlice({
  name: 'location',
  initialState: { id: DENVER_LODO } as LocationState,
  reducers: {
    locationChosen(state, action: PayloadAction<LocationChoice>) {
      state.id = action.payload;
    },
  },
});

export const { locationChosen } = locationSlice.actions;
export const locationReducer = locationSlice.reducer;

/** The location this browser chose last time, or Denver LoDo. */
export function loadLocation(): LocationState {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(LOCATION_KEY) ?? 'null');
    if (stored === 'all' || (typeof stored === 'number' && Number.isInteger(stored) && stored > 0)) {
      return { id: stored };
    }
  } catch {
    // A value this code did not write: start from the default.
  }
  return { id: DENVER_LODO };
}

/** Saves the chosen location whenever it changes. */
export function persistLocation(store: Store<{ location: LocationState }>): void {
  let saved = store.getState().location.id;
  store.subscribe(() => {
    const { id } = store.getState().location;
    if (id !== saved) {
      saved = id;
      localStorage.setItem(LOCATION_KEY, JSON.stringify(id));
    }
  });
}
