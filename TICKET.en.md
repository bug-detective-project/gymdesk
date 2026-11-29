# GD-202: The old annual plans renew as if they were monthly

| Field | Value |
| --- | --- |
| Project | GymDesk (GD) |
| Issue type | Bug |
| Status | To Do |
| Priority | High |
| Reporter | Carmen Ellis (Operations manager) |
| Track | Back-end |
| Affects version | 1.0 |
| Component | Server (plans, billing), database |
| Labels | `plans`, `billing`, `data` |
| Sprint | GD Sprint 14 |
| Created | Dec 1, 2026 14:10 |

## Description

We still have members on three annual plans we no longer sell: **Founders Annual**, **Corporate Annual** and **Family Annual**. When one of them comes to renew, Billing asks for **one month** and moves the paid-through date by one month, as if the plan were monthly. Their cards at the end of **Plans** show a price a month instead of the price of the year, too.

I looked at the plans in the database. Those three were typed by hand years ago, before the form had a list to choose from:

| Plan | What `kind` holds | What it means |
| --- | --- | --- |
| Founders Annual | `Annual` | annual |
| Corporate Annual | `yearly` | annual |
| Family Annual | `ANNUAL ` (with a space at the end) | annual |

The other plans say `monthly`, `annual` or `pack`, and they work. Nothing stops a new plan from being saved with a fourth spelling tomorrow.

## Steps to reproduce

```sh
psql "$DATABASE_URL" -c "select name, '[' || kind || ']' as kind from plans order by id"
curl -s "localhost:3001/api/payments/renewal-quote?memberId=<a member of Founders Annual>"
```

The members of each plan are on `curl -s localhost:3001/api/members`. On the screens: the archived cards at the end of **Plans**, and **Record payment** for one of them on **Billing**.

## Expected result

- Every plan is `monthly`, `annual` or `pack`, and the renewal of the three old plans pays for twelve months with their discount.

## Actual result

- The three old plans keep the spellings above, and their renewal is one month.

## Acceptance criteria

- [ ] The plans already in the database are repaired: after `npm run db:migrate`, every plan is `monthly`, `annual` or `pack`, with nothing lost (`yearly` is `annual`).
- [ ] A plan can no longer be stored with any other kind: whatever the form sends is either read as one of the three (`Yearly` → `annual`) or refused with a message on the field.
- [ ] The renewal of a member of each old plan pays for one more year.
- [ ] `npm run db:reset` still works and gives the sample chain with the three kinds.

## Environment

- GymDesk 1.0
- PostgreSQL 17

## Activity

**Tom Brennan** · Dec 1, 2026 15:00
> Fix the code so it can't happen again, and fix the records we already have. One without the other is half a fix.
