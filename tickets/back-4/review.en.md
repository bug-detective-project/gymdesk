# Code review: GD-204, a join that multiplies

A join answers "for each row here, every matching row there". Counting after it counts the pairs. Here is the reference approach, so you can compare it with yours.

## Why the bug happened

- At some point the report needed something from the payments, and the join stayed after that need was gone.
- `count(*)` after the join counts visit-payment pairs, and it counts check-in rows, not visits.
- The comment "counts every check-in" sounded like a description of the rule. It was a description of the bug. The `catch` of the hourly block, a few lines below, hides errors in the same file: neither helped anyone see this.

## Why the reference fix is right

- It counts exactly the definition the screen shows: distinct members per day.
- Removing the join removes the multiplication at its source, instead of compensating for it.
- The days, the total and the CSV come from the same count, so they cannot disagree.

## Compare with your fix

- Did you keep the join and add `distinct`? It works, and the next person who adds a column to that query brings the bug back. A join the query does not need is a risk with no benefit.
- Did you divide by the number of payments? The numbers look right for Luis and stay wrong for a member who came in twice.
- Did you fix the total and leave the bars by day? The card asks the three to agree.
- Did you count `distinct (member_id, loc_id, day)` for the total? Then a member in two gyms counts twice in the total; the screen says once.
