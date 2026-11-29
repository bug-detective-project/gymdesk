import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { lookupMembers, postCheckIn, postCheckOut } from '../api/checkins.ts';
import { ApiError } from '../api/request.ts';
import { memberChanged } from '../redux/actions/memberActions';
import type { Facts } from '../pages/CheckIn/types.ts';

interface CheckinState {
  /** What was looked up last. */
  query: string;
  /** Everyone the last lookup found. */
  found: Facts[];
  /** The member the answer on the screen is about. */
  facts: Facts | null;
  status: 'idle' | 'searching' | 'ready' | 'failed';
  /** Why the lookup or the check-in failed. */
  error: string | null;
  /** What the screen says after a check-in or a check-out went through. */
  notice: string | null;
  saving: boolean;
}

const initialState: CheckinState = { query: '', found: [], facts: null, status: 'idle', error: null, notice: null, saving: false };
const messageOf = (error: unknown): string => (error instanceof ApiError ? error.message : 'The server could not be reached');
const nameOf = (facts: Facts): string => `${facts.firstName} ${facts.lastName}`;

export const lookup = createAsyncThunk<Facts[], string, { rejectValue: string }>('checkin/lookup', async (text, { rejectWithValue }) => {
  try {
    return await lookupMembers(text);
  } catch (error) {
    return rejectWithValue(messageOf(error));
  }
});

export const checkIn = createAsyncThunk<{ facts: Facts; visitId: number; locationId: number; visitsLeft: number | null; alreadyHere: boolean }, { facts: Facts; locationId: number }, { rejectValue: string }>(
  'checkin/checkIn',
  async ({ facts, locationId }, { dispatch, rejectWithValue }) => {
    try {
      const { visit, visitsLeft, alreadyHere } = await postCheckIn(facts.id, locationId);
      // The list of members shows the last visit and what is left of a pack.
      dispatch(memberChanged({ id: facts.id, visitsLeft, lastVisit: visit.checkedInAt }));
      return { facts, visitId: visit.id, locationId, visitsLeft, alreadyHere };
    } catch (error) {
      return rejectWithValue(`The server refused the check-in: ${messageOf(error)}`);
    }
  },
);

export const checkOut = createAsyncThunk<Facts, Facts, { rejectValue: string }>('checkin/checkOut', async (facts, { rejectWithValue }) => {
  try {
    if (facts.openVisitId !== null) {
      await postCheckOut(facts.openVisitId);
    }
    return facts;
  } catch (error) {
    return rejectWithValue(messageOf(error));
  }
});

const checkinSlice = createSlice({
  name: 'checkin',
  initialState,
  reducers: {
    memberPicked(state, action: PayloadAction<Facts>) {
      state.facts = action.payload;
      state.notice = null;
      state.error = null;
    },
    cleared: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(lookup.pending, (state, action) => {
        state.query = action.meta.arg;
        state.status = 'searching';
        state.error = null;
        state.notice = null;
      })
      .addCase(lookup.fulfilled, (state, action) => {
        state.found = action.payload;
        state.facts = action.payload.length === 1 ? action.payload[0]! : null;
        state.status = 'ready';
      })
      .addCase(lookup.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'The lookup failed';
      })
      .addCase(checkIn.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(checkIn.fulfilled, (state, { payload }) => {
        state.saving = false;
        state.notice = `${nameOf(payload.facts)} is in.`;
        if (state.facts?.id === payload.facts.id) {
          state.facts = { ...state.facts, visitedToday: true, openVisitId: payload.visitId, openVisitLocationId: payload.locationId, visitsLeft: payload.visitsLeft };
        }
      })
      .addCase(checkIn.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload ?? 'The check-in failed';
      })
      .addCase(checkOut.fulfilled, (state, { payload }) => {
        state.notice = `${nameOf(payload)} is out.`;
        if (state.facts?.id === payload.id) {
          state.facts = { ...state.facts, openVisitId: null, openVisitLocationId: null };
        }
      })
      .addCase(checkOut.rejected, (state, action) => {
        state.error = action.payload ?? 'The check-out failed';
      });
  },
});

export const { memberPicked, cleared } = checkinSlice.actions;
export const checkinReducer = checkinSlice.reducer;
