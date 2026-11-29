# GD-203: Opening a founder's profile moves them to a dearer plan

| Field | Value |
| --- | --- |
| Project | GymDesk (GD) |
| Issue type | Bug |
| Status | To Do |
| Priority | High |
| Reporter | Carmen Ellis (Operations manager) |
| Track | Back-end |
| Affects version | 1.0 |
| Component | Server (members, plans) |
| Labels | `members`, `plans` |
| Sprint | GD Sprint 14 |
| Created | Dec 2, 2026 15:45 |

## Description

Gloria Jensen is one of our founders: she has **Founders Monthly**, $29.00 a month, a plan we stopped selling in 2022 that the founders keep for life. Today she called because her next charge says **$49.00**.

I looked her up on **Members**: her row said Founders Monthly. I opened her profile to check, and it said **Monthly Unlimited**. When I went back to the list, the row said Monthly Unlimited too. Nobody changed her plan. Opening the profile did.

## Steps to reproduce

1. Go to **Members**, choose **All locations** at the top and find **Gloria Jensen**: Founders Monthly.
2. Open her profile.
3. Go back to the list.

With the API:

```sh
curl -s localhost:3001/api/members | grep -o '"firstName":"Gloria"[^}]*}[^}]*}'
curl -s localhost:3001/api/members/<Gloria's id> > /dev/null
curl -s localhost:3001/api/members | grep -o '"firstName":"Gloria"[^}]*}[^}]*}'
```

`npm run db:reset` puts her back on her plan.

## Expected result

- Her profile and the list say **Founders Monthly**, and her next payment is **$29.00**, however many times the profile is opened.

## Actual result

- The first time the profile is opened, she is moved to **Monthly Unlimited** for good, and her next payment becomes $49.00.

## Acceptance criteria

- [ ] Opening a profile, or asking the API for it, never changes the member or the plan in the database.
- [ ] A member on an archived plan keeps it: the profile shows it, with its price.
- [ ] Moving a member to another plan only happens through **Change plan**, as today.

## Environment

- GymDesk 1.0

## Activity

**Tom Brennan** · Dec 2, 2026 16:10
> The founders are the reason this chain exists. Find every one of them who was moved and tell me how many.
