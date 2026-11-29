# GD-206: The members list puts some names at the end

| Field | Value |
| --- | --- |
| Project | GymDesk (GD) |
| Issue type | Bug |
| Status | To Do |
| Priority | Low |
| Reporter | Nadia Brooks (Front desk lead) |
| Track | Back-end |
| Affects version | 1.0 |
| Component | Server (members) |
| Labels | `members`, `sorting`, `database` |
| Sprint | GD Sprint 14 |
| Created | Dec 2, 2026 13:20 |

## Description

The **Members** list is sorted by last name, but not the way anyone would file names. Inés Álvarez is on the last page, after Hui Zhang. So are Sofia de la Cruz and Anna van der Berg. And Elena Ramos comes before Ángel Ramírez.

I asked the developer who worked on the list last year. He opened it on his computer and the order was right: Álvarez first, de la Cruz with the Cs, van der Berg with the Vs. He said it must be our browsers. We all use different browsers, and we all see the same wrong order.

## Steps to reproduce

1. Go to **Members** with **All locations** chosen at the top. The list is sorted by **Member**, A to Z.
2. Look for Álvarez, de la Cruz and van der Berg, then go to the last page.

With the API:

```sh
curl -s "localhost:3001/api/members?sort=name" | grep -o '"lastName":"[^"]*"' | tail -5
```

## Expected result

- Names in the order of a phone book: Álvarez before Bell, de la Cruz among the Cs and Ds, Ramírez before Ramos, van der Berg among the Vs. Z to A is the same order turned around.

## Actual result

- `... Zhang, de la Cruz, van der Berg, Álvarez` at the end; Ramos before Ramírez.

## Acceptance criteria

- [ ] The list of members is sorted as a person files names (accents and lowercase particles in their place), A to Z and Z to A.
- [ ] It is the same on any computer: on this project's database (created like the production server's) and on a database created with other settings.
- [ ] The other sort, by last visit, is unchanged.

## Environment

- GymDesk 1.0
- PostgreSQL 17 as the project's service creates it (`POSTGRES_INITDB_ARGS=--locale=C --encoding=UTF8`, like the production server)

## Activity

**Carmen Ellis** · Dec 2, 2026 14:00
> The developer's computer had a PostgreSQL installed years ago with the default settings of his laptop. Ours is the one the hosting created.
