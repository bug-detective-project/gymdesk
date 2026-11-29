import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { classicReducers } from '../redux/reducers';
import { checkinReducer } from './checkinSlice.ts';
import { locationReducer } from './locationSlice.ts';
import { memberProfileReducer } from './memberProfileSlice.ts';
import { plansReducer } from './plansSlice.ts';

/** The reducers written before Redux Toolkit and the slices, side by side. */
const rootReducer = combineReducers({
  ...classicReducers,
  checkin: checkinReducer,
  location: locationReducer,
  memberProfile: memberProfileReducer,
  plans: plansReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

/** The one store of the app. `preloaded` is what the browser kept from the last visit. */
export function createAppStore(preloaded: Partial<RootState> = {}) {
  return configureStore({ reducer: rootReducer, preloadedState: preloaded });
}

export type AppStore = ReturnType<typeof createAppStore>;
export type AppDispatch = AppStore['dispatch'];
