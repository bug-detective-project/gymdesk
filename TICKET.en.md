# GD-201: Renewing the annual plan costs more than signing up for it

| Field | Value |
| --- | --- |
| Project | GymDesk (GD) |
| Issue type | Bug |
| Status | To Do |
| Priority | High |
| Reporter | Carmen Ellis (Operations manager) |
| Track | Back-end |
| Affects version | 1.0 |
| Component | Server (prices, billing) |
| Labels | `billing`, `annual-plan` |
| Sprint | GD Sprint 14 |
| Created | Dec 1, 2026 10:30 |

## Description

Our annual plan is twelve months at the monthly price with 15% off: **$499.80** for Annual Unlimited. That is what the plan's card says and what a new member pays at sign-up.

Chloé Martin came to renew hers and Billing asked her for **$580.65**. She showed us the card on the wall. Then Marcus Bell asked to move from monthly to annual, and his quote was also higher than it should be, even after the credit for the December he had already paid.

A member who signs up today pays less than one who has been with us for years. We fixed this exact problem on the sign-up a while ago.

## Steps to reproduce

```sh
# the annual plan (id 2) at sign-up
curl -s "localhost:3001/api/members/quote?planId=2"
# Marcus Bell (paid through Dec 31) moving to the annual plan
curl -s "localhost:3001/api/members/<Marcus's id>/plan-quote?planId=2"
# Chloé Martin renewing her annual plan
curl -s "localhost:3001/api/payments/renewal-quote?memberId=<Chloé's id>"
```

The ids come from `curl -s localhost:3001/api/members`. On the screens: **Add member** with Annual Unlimited, **Change plan** on Marcus Bell's profile, and **Record payment** for Chloé Martin on **Billing**.

## Expected result

- Sign-up: **$499.80** (12 × $49.00 = $588.00, less 15% = $88.20).
- Marcus's change on Dec 3: **$453.96** ($499.80 less a credit of $45.84 for the days of December already paid).
- Chloé's renewal: **$499.80**.

## Actual result

- Sign-up: $499.80. Marcus: $534.81. Chloé: $580.65.

## Acceptance criteria

- [ ] Signing up, changing to the annual plan and renewing it all charge twelve months with the plan's discount: $499.80 for Annual Unlimited.
- [ ] The credit for days already paid is unchanged ($45.84 for Marcus on Dec 3).
- [ ] The next change to how the annual plan is priced has one place to be made, so the three cannot disagree again.

## Environment

- GymDesk 1.0
- `GYMDESK_TODAY=2026-12-03` for the amounts above

## Activity

**Tom Brennan** · Dec 1, 2026 11:00
> Refund the difference to whoever renewed this year. And please make sure it is the last time.
