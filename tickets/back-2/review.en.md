# Code review: GD-202, fixing the code does not fix the data

A bug that wrote bad data leaves it behind after the bug is gone. Here is the reference approach, so you can compare it with yours.

## Why the bug happened

- In 2021 the kind of a plan was typed in a text box, and the three annual plans of that time were typed three ways.
- The form later got a list, and a comment said "kind always comes lowercase from the form". The API never enforced it, and the old rows were never cleaned.
- Every rule of price asks `kind === 'annual'`. For those three plans the answer is no, so they are priced as monthly.

## Why the reference fix is right

- The migration repairs exactly the rows that need it, keeps their meaning (`yearly` is `annual`) and runs once, on every database, through `npm run db:migrate`.
- The `CHECK` constraint makes the database itself refuse a fourth spelling, whoever writes it: the API, a script, someone in `psql`.
- `normalizeKind` keeps the API forgiving at the door (` Annual ` is fine) and strict inside (only three values ever reach the table).

## Compare with your fix

- Did you only normalize in the code (`kind.toLowerCase() === 'annual'` in the prices)? The three plans work again and the data stays dirty; the next query that forgets to fold breaks them again.
- Did you only run an `update` by hand in your `psql`? Your database is fixed; nobody else's is. A migration is how a repair reaches every database.
- Did you add the constraint without the repair first? The migration fails on the rows it would refuse.
- Did you refuse `Yearly` with a 422 instead of reading it as annual? That is a valid choice; the card accepts both. Just be sure the old rows were repaired, not refused.
- Did you forget the seed? `npm run db:reset` would stop at your constraint.
