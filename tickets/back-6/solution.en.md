# Solution: Say the collation in the query

**Root cause.** `GET /api/members?sort=name` orders with `ORDER BY m.last_name, m.first_name` (`server/src/routes/members.js`). Without a `COLLATE`, PostgreSQL compares text with the collation the database was created with. The production server, and the project's service, create it with `C`: a byte-by-byte comparison where `Á` (and every accented letter) comes after `z`, and lowercase `d` and `v` after uppercase `Z`. The developer's PostgreSQL had an English collation, so the same query looked right there.

## Step by step

1. **Reproduce it.** `curl -s "localhost:3001/api/members?sort=name"`: de la Cruz, van der Berg and Álvarez at the end.
2. **Ask the database.** `psql "$DATABASE_URL" -c 'select datcollate from pg_database where datname = current_database()'` answers `C`.
3. **Find the query.** `ORDER_BY.name` in `routes/members.js` builds the `ORDER BY`; the comment above says "the database sorts the names".
4. **Name the collation:**

   ```js
   name: function (dir) {
     return 'm.last_name COLLATE "en-US-x-icu" ' + dir + ', m.first_name COLLATE "en-US-x-icu" ' + dir;
   },
   ```

   `en-US-x-icu` is an ICU collation that ships with PostgreSQL: the same order on any server, however it was created. Fix the comment too.

The reference also adds a regression test, `server/src/routes/membersOrder.test.js`, run on the project's database (created with `C`): the known names in a phone book's order, and every member A to Z and Z to A as a person would sort them.

Then run `npm test`, look at **Members** again, and move the card to **In QA**.
