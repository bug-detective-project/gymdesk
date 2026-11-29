# Solution: A function called get does not write

**Root cause.** `getPlan(memberId)` in `server/src/services/plans.js` reads the member's plan, and when that plan is archived it also runs `update members set plan_id = <first monthly plan on sale>` and returns the new plan. `loadProfile` calls it every time a profile is opened.

## Step by step

1. **Reproduce it.** The three `curl`s of the card: Founders Monthly, then a profile read, then Monthly Unlimited.
2. **Follow the profile.** `GET /api/members/:id` → `loadProfile` (`services/members.js`) → `getPlan(row.id)`.
3. **Read `getPlan`.** The `if (plan && plan.archived_at)` block updates the member.
4. **Make it a read:**

   ```js
   /** The plan a member has, on sale or not. */
   export async function getPlan(memberId) {
     const knex = getKnex();
     return knex('plans').join('members', 'members.plan_id', 'plans.id').where('members.id', memberId).first('plans.*');
   }
   ```

5. **Answer Tom.** Members moved this way are on Monthly Unlimited with payments of an archived plan before. In your workspace, `npm run db:reset` puts the sample chain back; in production the repair would be a separate, reviewed step.

The reference also adds a regression test, `server/src/services/getPlanReadOnly.test.js`: `getPlan` gives an archived plan, leaves the members and the plans untouched, and the profile opened twice still says Founders Monthly at 2900.

Then run `npm test`, try the profile again, and move the card to **In QA**.
