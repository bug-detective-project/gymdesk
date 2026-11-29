import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { ApiError, request } from '../api/request.ts';
import { memberChanged } from '../redux/actions/memberActions';
import { selectAllPlans } from './plansSlice.ts';
import type { PlanItem, Refusal } from './planTypes.ts';

export interface ProfileMember {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  keyTag: string;
  locationId: number;
  plan: { id: number; name: string; kind: string };
  status: string;
  daysLate: number;
  visitsLeft: number | null;
  lastVisit: string | null;
  dueOn: string | null;
  phone: string | null;
  birthday: string | null;
  joinedOn: string;
  paidThrough: string | null;
  packExpiresOn: string | null;
  frozenFrom: string | null;
  frozenUntil: string | null;
  canceledOn: string | null;
  emergencyContact: string | null;
}

export interface Payment {
  id: number;
  ref: string;
  dueOn: string;
  paidOn: string;
  method: string;
  amountCents: number;
}

export interface Visit {
  id: number;
  day: string;
  location: string;
  checkedInAt: string;
  checkedOutAt: string | null;
}

export interface Profile {
  member: ProfileMember;
  plan: Omit<PlanItem, 'members'>;
  payments: Payment[];
  nextPayment: { dueOn: string; amountCents: number } | null;
  visits: Visit[];
  visitsLast30Days: number;
  visitsThisYear: number;
}

interface ProfileState {
  current: Profile | null;
  status: 'idle' | 'loading' | 'ready' | 'failed';
  error: string | null;
}

interface ThunkConfig {
  rejectValue: Refusal;
  state: Parameters<typeof selectAllPlans>[0];
}

const initialState: ProfileState = { current: null, status: 'idle', error: null };

const refusalOf = (error: unknown): Refusal =>
  error instanceof ApiError ? { message: error.message, fields: error.fields } : { message: 'The server could not be reached', fields: {} };

export const loadProfile = createAsyncThunk<Profile, number, ThunkConfig>('memberProfile/load', async (id, { rejectWithValue }) => {
  try {
    return await request<Profile>(`/api/members/${id}`);
  } catch (error) {
    return rejectWithValue(refusalOf(error));
  }
});

interface Changed {
  member: ProfileMember;
  payment?: Payment | null;
  /** The plan the member has now, when the store knows it. */
  plan?: PlanItem;
}

/**
 * A change to the member on the server. What it answers goes into the profile here and, through
 * memberChanged, into the list of members the older screens read.
 */
function change<Input extends { id: number }>(name: string, path: (input: Input) => string, method: 'POST' | 'PUT' = 'POST') {
  return createAsyncThunk<Changed, Input, ThunkConfig>(name, async (input, { dispatch, getState, rejectWithValue }) => {
    try {
      const { id: _id, ...body } = input;
      const answer = await request<Changed>(path(input), { method, body });
      dispatch(memberChanged(answer.member));
      return { ...answer, plan: selectAllPlans(getState()).find((plan) => plan.id === answer.member.plan.id) };
    } catch (error) {
      return rejectWithValue(refusalOf(error));
    }
  });
}

export const changePlan = change<{ id: number; planId: number; method: string }>('memberProfile/changePlan', ({ id }) => `/api/members/${id}/plan`);
export const freezeMembership = change<{ id: number; from: string; until: string }>('memberProfile/freeze', ({ id }) => `/api/members/${id}/freeze`);
export const cancelMembership = change<{ id: number; reason?: string }>('memberProfile/cancel', ({ id }) => `/api/members/${id}/cancel`);
export const saveContact = change<{ id: number; firstName: string; lastName: string; email: string; phone: string; birthday: string; emergencyContact: string }>(
  'memberProfile/saveContact',
  ({ id }) => `/api/members/${id}`,
  'PUT',
);

/** What the member pays next, from what the profile already knows: nothing for a pack or a canceled membership. */
function nextPaymentOf(member: ProfileMember, plan: Profile['plan']): Profile['nextPayment'] {
  if (!member.dueOn || member.canceledOn || plan.kind === 'pack') {
    return null;
  }
  return { dueOn: member.dueOn, amountCents: plan.annualCents ?? plan.priceCents };
}

function applyChange(state: ProfileState, { member, payment, plan }: Changed): void {
  if (state.current?.member.id !== member.id) {
    return;
  }
  state.current.member = member;
  if (plan) {
    state.current.plan = plan;
  }
  if (payment) {
    state.current.payments.unshift(payment);
  }
  state.current.nextPayment = nextPaymentOf(member, state.current.plan);
}

const memberProfileSlice = createSlice({
  name: 'memberProfile',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadProfile.pending, (state) => {
        state.status = 'loading';
        state.error = null;
        state.current = null;
      })
      .addCase(loadProfile.fulfilled, (state, action) => {
        state.current = action.payload;
        state.status = 'ready';
      })
      .addCase(loadProfile.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload?.message ?? 'The profile could not be loaded';
      })
      .addCase(changePlan.fulfilled, (state, action) => applyChange(state, action.payload))
      .addCase(freezeMembership.fulfilled, (state, action) => applyChange(state, action.payload))
      .addCase(cancelMembership.fulfilled, (state, action) => applyChange(state, action.payload))
      .addCase(saveContact.fulfilled, (state, action) => applyChange(state, action.payload));
  },
});

export const memberProfileReducer = memberProfileSlice.reducer;
