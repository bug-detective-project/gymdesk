# Solution: One slice, the same interface

**Goal.** The plans module of the store is the last classic part the new screens depend on: four files under `client/src/redux/` that the Plans screen, the change of plan and the Members filter all import. The refactoring keeps every name they use and changes only how the module is written.

## Step by step

1. **List the interface.** `planActions.js` exports `loadPlans`, `savePlan`, `archivePlan`, `restorePlan`; `selectors/plans.js` exports `selectAllPlans`, `selectPlansOnSale`, `selectArchivedPlans`, `selectPlansStatus`, `selectPlansError`. The state is `{ items, status, error }`.
2. **Write `client/src/store/plansSlice.ts`.**
   - One `createAsyncThunk` per request (`/api/plans?archived=1`, `POST /api/plans` or `PUT /api/plans/:id`, `POST /api/plans/:id/archive` and `/restore`), each catching the error with `rejectWithValue(refusalOf(error))`. That keeps the contract of `PlansPage.jsx`: a refused save resolves to an action with `error` set and the refusal as its `payload`.
   - `createSlice({ name: 'plans', initialState, reducers: {}, extraReducers })`, where pending, fulfilled and rejected of `loadPlans` set `status` and `error`, and the three changes `put` the plan the server answered over the one with its id.
   - The selectors: `selectAllPlans` reads `state.plans.items`; `selectPlansOnSale` and `selectArchivedPlans` are `createSelector`s over it.
3. **Wire it.** `plans: plansReducer` in the `combineReducers` of `client/src/store/index.ts`; `plans` out of `client/src/redux/reducers/index.js`.
4. **Change the imports** of `PlansPage.jsx`, `ChangePlan.tsx`, `MembersPage.tsx`, `memberProfileSlice.ts` and `memberActions.js` to `store/plansSlice`. Nothing else in them changes; `PlansPage.jsx` keeps its class and its `connect`.
5. **Delete** `planTypes.js`, `planActions.js`, `reducers/plans.js` and `selectors/plans.js`.

The reference also adds a regression test, `client/src/store/plansSliceApi.test.ts`, written against the slice: loading, a failed load, a save that replaces a plan, a refusal, archiving and restoring.

Then run `npm test` (every test of the Plans screen must still pass), try the screen, and move the card to **In QA**.
