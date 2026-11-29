# Code review: GD-206, it works on my machine

The same query, two databases, two orders. Here is the reference approach, so you can compare it with yours.

## Why the bug happened

- "Sort by name" was left to the database, which is reasonable, without saying which rules of comparison to use.
- A database has a default collation, chosen when it is created. The hosting created production with `C`; the developer's laptop had an English one.
- `C` compares bytes. In UTF-8, `Á` is two bytes that come after every ASCII letter, and lowercase comes after uppercase: the list put real names at the end.

## Why the reference fix is right

- `COLLATE "en-US-x-icu"` makes the rule part of the query, so the answer no longer depends on an environment nobody looks at.
- ICU collations ship with PostgreSQL: nothing to install, the same on every server.
- The regression test runs on a database created with `C`, like production, and compares with what a person expects. On a database with an English collation it would have passed with the bug, which is exactly why the project's service is created with `C`.

## Compare with your fix

- Did you sort in JavaScript after the query? It works, and the database's order and the API's order can now differ for anyone who reads the table directly.
- Did you use `lower(last_name)`? Uppercase is handled, the accents and particles are still at the end.
- Did you change how the database is created? Production would still be `C`: the fix has to live in the code.
- Did you add `COLLATE` to `last_name` and forget `first_name`? Two Ramírez would still be in byte order.
