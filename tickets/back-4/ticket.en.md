# GD-204: The attendance report counts some visits twice

| Field | Value |
| --- | --- |
| Project | GymDesk (GD) |
| Issue type | Bug |
| Status | To Do |
| Priority | Medium |
| Reporter | Carmen Ellis (Operations manager) |
| Track | Back-end |
| Affects version | 1.0 |
| Component | Server (reports) |
| Labels | `reports`, `attendance` |
| Sprint | GD Sprint 14 |
| Created | Dec 3, 2026 08:45 |

## Description

Every Monday I send Tom the attendance of the week from **Reports**. A visit is one member at one gym on one day, however many times they go through the turnstile: that is what the screen itself says under "Visits by day".

This week I checked a few members by hand, and the report counts some of them twice on the same day. Luis Herrera bought a new pack yesterday, paid for a towel service on the same day, came in once, and the report has him twice. Members who go out for lunch and come back also seem to count double.

The table **By location** looks right. The total and the bars by day do not.

## Steps to reproduce

1. Sell Luis Herrera two packs today on **Billing** (or with `curl` below) and check him in once on **Check-in**.
2. Open **Reports**, 7 days, and look at today's bar before and after.

```sh
curl -s "localhost:3001/api/reports/attendance?days=7" | grep -o '"byDay":\[[^]]*\]'
curl -s -X POST localhost:3001/api/payments -H 'Content-Type: application/json' -d '{"memberId": <Luis id>, "method": "card", "paidOn": "<today>"}'
# twice, then
curl -s -X POST localhost:3001/api/checkins -H 'Content-Type: application/json' -d '{"memberId": <Luis id>, "locationId": 1}'
```

## Expected result

- Today goes up by **1**: Luis came in once.

## Actual result

- Today goes up by **2**.

## Acceptance criteria

- [ ] A member counts once a day at a gym, whatever they paid in the period and however many times they checked in.
- [ ] A member who trained in two gyms on the same day counts in both gyms and once in the total.
- [ ] The total, the bars by day and the CSV of **Export** agree with each other.

## Environment

- GymDesk 1.0

## Activity

**Tom Brennan** · Dec 3, 2026 09:10
> I used these numbers to decide the opening hours of Boulder. Let's get them right before I decide anything else.
