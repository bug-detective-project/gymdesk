# Code review: GD-105, change the inside, keep the outside

A refactoring is judged by what does not change. Here is the reference approach, so you can compare it with yours.

## What made this module worth moving

- Four files for one idea: the type constants, the thunks, the reducer and the selectors had to be kept in step by hand.
- The thunks resolved to a hand-made `{ error: true, payload }` object, imitating what `createAsyncThunk` gives for free.
- The selectors needed a cache written by hand so a screen would not see a new array on every render.

## Why the reference refactoring is right

- The interface did not move: the same thunk and selector names, the same state shape, the same refused-save contract. The screens only changed where they import from.
- `createAsyncThunk` with `rejectWithValue` is the contract the Plans screen already relied on, now provided by the library instead of imitated.
- `createSelector` replaces the hand-made cache; `put` stays one small function, used by the three changes.
- The project's tests did not change. That is the proof the behavior is the same.

## Compare with your refactoring

- Did you rewrite `PlansPage.jsx` with hooks? Maybe a good idea one day, and not this ticket: the card keeps the screen as a class with `connect`, and the more you change, the more you have to prove.
- Did you rename a thunk or a selector? Every importer has to follow, and a name nobody imports any more is easy to leave behind.
- Did you keep the classic files "just in case"? Two modules for the same state is how GD-104 happened.
- Did you change a test so it would pass? Then the behavior changed: put the test back and find out what moved.
