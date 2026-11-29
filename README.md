# GymDesk

The back office of Tallgrass Fitness, a chain of three gyms in Colorado (Denver LoDo, Boulder and Fort Collins): the front desk checks members in at the turnstile, the managers keep the plans, the dues and the attendance report. The chain and everyone in it are made up.

GymDesk is one of the projects of [Bug Detective](https://github.com/bug-detective-project), a game in which the player fixes bugs in real code. This branch, `main`, is the app with every bug fixed.

## Running it

You need Node.js 26.12.1 or newer and a PostgreSQL 17 whose address is in `DATABASE_URL`. Inside Bug Detective the workspace already has both.

```sh
npm install
npm run dev
```

- The app opens at <http://localhost:5173> and the API answers at <http://localhost:3001>.
- The first start on an empty database creates the tables and the sample chain: 80 members, their payments and two months of visits.
- There is no sign-in. The location chosen in the top bar is the gym the desk is working at.

Other commands:

| Command                                 | What it does                                                                                                                                                                         |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `npm test`                              | Runs the tests of the server and of the client. The server's tests use a database of their own, `gymdesk_test`, on the same PostgreSQL                                               |
| `npm run db:reset`                      | Brings the sample chain back, from the first migration                                                                                                                               |
| `npm run db:migrate`                    | Applies the migrations that are new and keeps the data                                                                                                                               |
| `npm run lint` and `npm run format`     | `lint` checks the JavaScript and TypeScript files with ESLint and the types of the client (`npm run lint:fix` fixes what ESLint can); `format` formats everything else with Prettier |
| `npm run typecheck` and `npm run build` | Checks the types of the client and builds it                                                                                                                                         |

### The day of the gyms

Due days, the days of grace, freezes and the validity of a pack are counted in days of the chain's calendar, in the time zone of Denver. `GYMDESK_TODAY` fixes that day:

```sh
GYMDESK_TODAY=2026-12-03 npm run dev
```

Without it the app uses the real day. The sample data is always written around the day it is created on, so `npm run db:reset` gives the same chain on any date: Marcus Bell is paid four weeks ahead, Hannah Kim is 13 days late, Luis Herrera has no visits left in his pack.

## Looking at the data

```sh
psql "$DATABASE_URL"
```

| Table             | What it holds                                                                                                                                                     |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `locations`       | The three gyms and how many people fit in each                                                                                                                    |
| `plans`           | What the chain sells and what it used to sell: the kind (`monthly`, `annual` or `pack`), the price in cents, the discount of an annual plan, the visits of a pack |
| `members`         | Who trains at Tallgrass: the plan, the last paid day (`paid_through`), the visits left in a pack, a freeze, a cancellation                                        |
| `payments`        | What was paid, for which due day, how                                                                                                                             |
| `visits`          | Every check-in, with the gym, the moment the member left and the day it counts on                                                                                 |
| `denied_checkins` | What the turnstile refused, and why                                                                                                                               |

Two things about this database are worth knowing before you query it:

- **Money is whole cents** everywhere: 4900 is $49.00. Only a screen writes dollars.
- **The database sorts text in `C` order**, the way the production server was created years ago: capital letters come before small ones, and letters with an accent after both.

## How it is organized

```text
server/   the API (Express, plain JavaScript)
  src/routes/       one file for each resource
  src/services/     the rules: prices, dues, who the turnstile lets in, the report
  src/db/           the two ways the code reaches the database, and the migrations runner
  src/migrations/   the schema, one file for each change, oldest first
  src/seed/         the sample chain
client/   the screens (React, Vite)
  src/pages/        one folder for each screen
  src/components/   what the screens share: fields, dialogs, badges, icons
  src/redux/        the reducers and actions written before Redux Toolkit
  src/store/        the store and the slices
  src/styles/       two global style sheets
```

GymDesk has been in use for five years, and it was not written in one go. Reading it, you will find more than one way of doing the same thing:

- **JavaScript and TypeScript.** The older screens are JavaScript; the newer ones are TypeScript. The server is JavaScript.
- **Two kinds of Redux in one store.** The list of members and the billing use reducers written by hand, with action constants and `connect`. The plans, the profile of a member and the check-in use Redux Toolkit slices.
- **Two ways of reaching the database.** The older routes send SQL as text (`db/pool.js`); the newer code uses the Knex query builder (`db/knex.js`). Both reach the same database.

The rules that involve money and access live in `server/src/services/`, and each has tests next to it. The tests are the best description of what the system is supposed to do.

### The validation library

The server validates forms with `validate.js` 0.13.1. That library has a public security advisory with no fix ([CVE-2020-26308](https://github.com/advisories/GHSA-rv73-9c8w-jp4c): some of its regular expressions can be made very slow). It stays because this is a teaching project that never runs in production, and because the code does not use the validators the advisory is about (`email`, `url` and `format`): a test fails if one of them is ever used.

### Screens

The screens are supported from 375px of width up. Below 1024px the tables become lists of cards, and below 768px the sidebar becomes a drawer behind the Menu button.

## License

[PolyForm Noncommercial 1.0.0](LICENSE).
