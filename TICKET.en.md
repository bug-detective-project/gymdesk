# GD-105: Move the plans module of the store to Redux Toolkit

| Field | Value |
| --- | --- |
| Project | GymDesk (GD) |
| Issue type | Story |
| Status | To Do |
| Priority | Low |
| Reporter | Tom Brennan (Owner) |
| Track | Front-end |
| Affects version | 1.0 |
| Component | Client (store, plans) |
| Labels | `refactor`, `redux`, `plans` |
| Sprint | GD Sprint 14 |
| Created | Dec 1, 2026 16:00 |

## Description

Two years ago we decided that the store of GymDesk moves to Redux Toolkit, one module at a time. The check-in and the new parts of the profile are already slices. The plans are still written the classic way: action type constants, thunks with `.then`, a reducer with a `switch` and hand-made selectors, spread over four files under `client/src/redux/`.

The screens that use the plans (the Plans screen, the change of plan on the profile, the filter of the Members list) work well and must keep working exactly as they do. This is not about changing them: the Plans screen stays a class connected with `connect`. Only the module of the store moves.

## What to do

- Write the plans module as a Redux Toolkit slice in `client/src/store/plansSlice.ts`: the slice named `plans`, made with `createSlice`, with the same loading, saving, archiving and restoring of plans, and the same selectors.
- Point the store and the files that use the plans at the slice. The lines that import the module may change; nothing else in the screens should need to.
- Delete the classic files: `client/src/redux/constants/planTypes.js`, `client/src/redux/actions/planActions.js`, `client/src/redux/reducers/plans.js` and `client/src/redux/selectors/plans.js`.

## Acceptance criteria

- [ ] `client/src/store/plansSlice.ts` exists and makes the slice `plans` with `createSlice`.
- [ ] The four classic files of the plans no longer exist.
- [ ] `client/src/pages/Plans/PlansPage.jsx` is still a class component connected with `connect`.
- [ ] The Plans screen behaves as before: it lists the plans on sale and the archived ones, creates and edits a plan (and shows the server's refusal under the field), archives after asking and restores.
- [ ] The project's tests keep passing (`npm test`).

## Environment

- GymDesk 1.0

## Activity

**Carmen Ellis** · Dec 1, 2026 16:20
> Fine by me as long as I don't notice. I use the Plans screen every week.
