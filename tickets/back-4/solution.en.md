# Solution: Count members per day, without the payments

**Root cause.** In `server/src/services/attendance.js`, the visits of each day come from `visits` left-joined with the `payments` paid in the period, counted with `count(*)`. A join multiplies rows: a visit of a member with two payments in the period becomes two rows. `count(*)` also counts every check-in row, so a member who came back after lunch, or trained in two gyms, counts twice in the day and in the total. The query of the locations is separate and counts `distinct (member_id, day)`, which is why the table looked right.

## Step by step

1. **Reproduce it.** Two packs and one check-in for Luis: today goes up by 2.
2. **Find the queries.** `GET /api/reports/attendance` → `attendance()` in `services/attendance.js`: `perDay` for the bars and the total, `perLocation` for the table.
3. **Read `perDay`.** The join brings nothing the report uses; `count(*)` counts rows, not visits.
4. **Count members per day, without the join:**

   ```js
   // a visit is one member on one day: coming back, or a second gym, is still one
   const perDay = await inPeriod(knex('visits')).groupBy('day').select('day').countDistinct({ visits: 'member_id' });
   ```

   The total is the sum of the days, so it counts a member in two gyms once; the CSV writes that total.

The reference also adds a regression test, `server/src/services/attendanceOnce.test.js`: two payments in the period, three check-ins on one day and two gyms on one day are each one visit, and the CSV agrees.

Then run `npm test`, look at **Reports** again, and move the card to **In QA**.
