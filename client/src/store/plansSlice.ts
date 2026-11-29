import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';
import { ApiError, request } from '../api/request.ts';
import type { PlanInput, PlanItem, Refusal } from './planTypes.ts';

interface PlansState {
  items: PlanItem[];
  status: 'idle' | 'loading' | 'ready' | 'failed';
  error: string | null;
}

const initialState: PlansState = { items: [], status: 'idle', error: null };

const refusalOf = (error: unknown): Refusal =>
  error instanceof ApiError ? { message: error.message, fields: error.fields } : { message: 'The server could not be reached', fields: {} };

export const loadPlans = createAsyncThunk<PlanItem[], void, { rejectValue: Refusal }>('plans/load', async (_nothing, { rejectWithValue }) => {
  try {
    return (await request<{ plans: PlanItem[] }>('/api/plans?archived=1')).plans;
  } catch (error) {
    return rejectWithValue(refusalOf(error));
  }
});

export const savePlan = createAsyncThunk<PlanItem, PlanInput, { rejectValue: Refusal }>('plans/save', async ({ id, ...input }, { rejectWithValue }) => {
  try {
    const path = id === undefined ? '/api/plans' : `/api/plans/${id}`;
    return (await request<{ plan: PlanItem }>(path, { method: id === undefined ? 'POST' : 'PUT', body: input })).plan;
  } catch (error) {
    return rejectWithValue(refusalOf(error));
  }
});

const archiving = (name: string, action: 'archive' | 'restore') =>
  createAsyncThunk<PlanItem, number, { rejectValue: Refusal }>(name, async (id, { rejectWithValue }) => {
    try {
      return (await request<{ plan: PlanItem }>(`/api/plans/${id}/${action}`, { method: 'POST', body: {} })).plan;
    } catch (error) {
      return rejectWithValue(refusalOf(error));
    }
  });

export const archivePlan = archiving('plans/archive', 'archive');
export const restorePlan = archiving('plans/restore', 'restore');

/** Puts a plan the server answered in the list: over the one with its id, or at the end. */
function put(state: PlansState, plan: PlanItem): void {
  const index = state.items.findIndex((item) => item.id === plan.id);
  if (index === -1) {
    state.items.push(plan);
  } else {
    state.items[index] = plan;
  }
}

const plansSlice = createSlice({
  name: 'plans',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadPlans.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loadPlans.fulfilled, (state, action) => {
        state.items = action.payload;
        state.status = 'ready';
      })
      .addCase(loadPlans.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload?.message ?? 'The plans could not be loaded';
      })
      .addCase(savePlan.fulfilled, (state, action) => put(state, action.payload))
      .addCase(archivePlan.fulfilled, (state, action) => put(state, action.payload))
      .addCase(restorePlan.fulfilled, (state, action) => put(state, action.payload));
  },
});

export const plansReducer = plansSlice.reducer;

export const selectAllPlans = (state: { plans: PlansState }) => state.plans.items;
export const selectPlansOnSale = createSelector(selectAllPlans, (items) => items.filter((plan) => !plan.archived));
export const selectArchivedPlans = createSelector(selectAllPlans, (items) => items.filter((plan) => plan.archived));
export const selectPlansStatus = (state: { plans: PlansState }) => state.plans.status;
export const selectPlansError = (state: { plans: PlansState }) => state.plans.error;
