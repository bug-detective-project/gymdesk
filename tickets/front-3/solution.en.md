# Solution: Count from the state as it is, and read with the newest callback

**Root cause.** Two closures hold on to old values. `useScanner` registers its keyboard listener once, when the screen has loaded, and that listener calls the `onScan` of that render forever. That `onScan` calls the `entered` of the same render. In `usePresent`, `entered` writes `loaded.now.present + 1`, where `loaded` is the value captured when the function was created. So every tag writes "the count when the screen loaded, plus one".

## Step by step

1. **Reproduce it.** Read two tags with the console snippet of the card: both members are in, the count goes up by one.
2. **Follow a tag.** `CheckInPage.tsx` passes `(tag) => void onScan(tag)` to `useScanner(..., today !== null && now !== null)`. `onScan` looks the member up and calls `letIn`, which calls `entered` from `usePresent`.
3. **Read `useScanner.ts`.** The effect depends only on `enabled`: it runs once, and its listener keeps the `onScan` of that render.
4. **Read `usePresent.ts`.** `move` builds the new state from `loaded`, a value of the render it was created in.
5. **Count from the current state** in `usePresent.ts`:

   ```ts
   const move = useCallback((present: number, checkins: number, who?: Who) => {
     setLoaded((value) => {
       if (value === null) {
         return value;
       }
       // ...the same event and counts as before, built from `value`
     });
   }, []);
   ```

6. **Call the newest callback** in `useScanner.ts`: keep `onScan` in a ref, updated by an effect, and call `latestRef.current(tag)` from the listener. The listener is added once and never goes stale, and the `enabled` flag is no longer needed (the screen ignores a tag it cannot answer yet).

The reference also adds a regression test, `client/src/pages/CheckIn/twoScans.test.tsx`: two entries in a row add two, an entry and an exit cancel out, the reader calls the newest callback after a re-render, and the screen counts two tags read in a row as two.

Then run `npm test`, try the screen again, and move the card to **In QA**.
