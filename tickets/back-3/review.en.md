# Code review: GD-203, the side effect behind a friendly name

`getPlan` looked like a lookup and behaved like a migration. Here is the reference approach, so you can compare it with yours.

## Why the bug happened

- Someone decided that "a member should not be on a plan we don't sell" and put that rule where the plan was read, so it would run "everywhere".
- The rule is wrong for the business (founders keep their plan on purpose), and the place is wrong for any rule: a read that writes runs every time anyone looks.
- The list uses a different query, so the first look at the list was right, and the bug seemed to come from nowhere.

## Why the reference fix is right

- `getPlan` does what its name says, and nothing else. Calling it twice, or a hundred times, changes nothing.
- Archived plans stay a normal state of a member. Changing a plan stays the job of `POST /api/members/:id/plan`, with its quote and its payment.
- The regression test checks the database before and after, not just the answer: that is the way to catch a read that writes.

## Compare with your fix

- Did you make the profile screen show the plan from the list instead? The screen looks right and the database is still changed on every visit.
- Did you skip the update only for "Founders" plans? The next archived plan with members has the same problem.
- Did you keep the update but call `getPlan` less often? Fewer members get moved, and the function still lies about what it does.
- Did you rename the function instead? Better than lying, and the write still does not belong in a read of the profile.
