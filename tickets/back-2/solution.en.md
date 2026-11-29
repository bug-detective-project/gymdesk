# Solution: Repair the rows, then close the door

**Root cause.** `plans.kind` is free text, and nothing on the way in folds it: `checkPlan` (`server/src/routes/plans.js`) only checks that a kind was sent, and `savePlan` (`server/src/services/plans.js`) stores it as it came. The rules of price compare with `'annual'`, so the three old plans, typed `Annual`, `yearly` and `ANNUAL `, are priced as monthly. Fixing the code alone would leave those three rows wrong; fixing the rows alone would let the next one in.

## Step by step

1. **Reproduce it.** The `psql` of the card shows the three spellings; the renewal quote of a Founders Annual member is one month.
2. **Read the kind the way people type it.** `server/src/services/kinds.js`:

   ```js
   export const KINDS = ['monthly', 'annual', 'pack'];
   const SYNONYMS = { yearly: 'annual' };

   export function normalizeKind(text) {
     if (typeof text !== 'string') {
       return null;
     }
     const folded = text.trim().toLowerCase();
     const kind = SYNONYMS[folded] ?? folded;
     return KINDS.includes(kind) ? kind : null;
   }
   ```

   Use it in `checkPlan` (`null` → `fields.kind = 'Choose monthly, annual or visit pack'`), in the check that a plan with members keeps its kind, and in `savePlan`.
3. **Repair the rows and close the column**, in a new migration, `server/src/migrations/20261120120000_plan_kinds.js`:

   ```js
   export async function up(knex) {
     await knex.raw(`update plans set kind = lower(btrim(kind)) where kind <> lower(btrim(kind))`);
     await knex.raw(`update plans set kind = 'annual' where kind = 'yearly'`);
     await knex.raw(`alter table plans add constraint plans_kind_check check (kind in ('monthly', 'annual', 'pack'))`);
   }
   ```

   with a `down` that drops the constraint. `npm run db:migrate` applies it to the data you have.
4. **Fix the sample data.** `server/src/seed/plans.js` writes the three old plans as `annual`; without it, `npm run db:reset` would stop at the new constraint.

The reference also adds a regression test, `server/src/planKindsRepair.test.js`: the migration repairs the spellings and then refuses others, the sample chain has three kinds, the renewal of an old annual plan covers a year, the API reads `Yearly` as annual and refuses `weekly`, and `normalizeKind` folds what it should.

Then run `npm run db:migrate` and `npm test`, look at **Plans** and **Billing** again, and move the card to **In QA**.
