# Solution: Decide by the plan, and type zero apart from null

**Root cause.** `verdictFor` in `client/src/pages/CheckIn/access.ts` chooses the rules with `facts.visitsLeft ? packVerdict(...) : duesVerdict(...)`. `null` means "no limit" and `0` means "none left", but both are falsy, so Luis's pack is judged by the dues rules. A pack has no due day, so those rules find nothing late and answer **Allowed**. TypeScript did not catch it because `Facts.visitsLeft` is borrowed from the shared `Member` type of `client/src/types.ts`, where it is `any`.

## Step by step

1. **Reproduce it.** Look up Luis Herrera on **Check-in**: green, with a **Check in** button that fails.
2. **Find the verdict.** `CheckInPage.tsx` shows `verdictFor(facts, today)`, from `access.ts`.
3. **Read the branch.** `facts.visitsLeft ?` is false for `0` and for `null` alike.
4. **Decide by the kind of plan** in `access.ts`:

   ```ts
   return facts.plan.kind === 'pack' ? packVerdict(facts, today) : duesVerdict(facts, today);
   ```

   `packVerdict` already lets in a member who came in today and denies a pack with nothing left.
5. **Tighten the type** in `client/src/pages/CheckIn/types.ts`:

   ```ts
   /** The visits left in a pack. Null is a plan with no limit, which is not the same as zero. */
   visitsLeft: number | null;
   ```

   and drop the import of the shared `Member` type there.

The reference also adds a regression test, `client/src/pages/CheckIn/accessZeroVisits.test.ts`: zero visits are denied and `null` is not, a member already in today is let back in, and the screen shows Denied for Luis whether he is looked up or his tag is read.

Then run `npm test`, try the screen again, and move the card to **In QA**.
