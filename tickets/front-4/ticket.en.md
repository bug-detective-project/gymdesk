# GD-104: The members list keeps the old plan after a change on the profile

| Field | Value |
| --- | --- |
| Project | GymDesk (GD) |
| Issue type | Bug |
| Status | To Do |
| Priority | Medium |
| Reporter | Carmen Ellis (Operations manager) |
| Track | Front-end |
| Affects version | 1.0 |
| Component | Client (members, profile) |
| Labels | `members`, `profile`, `state` |
| Sprint | GD Sprint 14 |
| Created | Dec 2, 2026 11:15 |

## Description

Yesterday I moved Marcus Bell from Monthly Unlimited to the annual plan on his profile. The profile showed the new plan and the payment straight away. Then I went back to **Members** through the menu, and his row still said **Monthly Unlimited**, with the old due date. I almost charged him again.

If I reload the page, the list is right. The same happens with a freeze that starts today: the profile says frozen, the list still says Active.

## Steps to reproduce

1. Open GymDesk and go to **Members**. Marcus Bell's row says **Monthly Unlimited**.
2. Click **Marcus Bell**, then **Change plan**. Choose **Annual Unlimited** and confirm with **Change plan**.
3. Click **Members** in the menu on the left (do not reload the page).

To see that the server has the change:

```sh
curl -s localhost:3001/api/members | grep -o '"firstName":"Marcus"[^}]*}[^}]*}'
```

## Expected result

- Marcus Bell's row says **Annual Unlimited**, with the next due date of the annual plan.

## Actual result

- His row still says **Monthly Unlimited**, until the page is reloaded.

## Acceptance criteria

- [ ] After a change of plan, a freeze or a cancellation on the profile, the Members list shows the change without a reload.
- [ ] The list is not fetched again from the server for this: it is loaded once and kept up to date.
- [ ] The profile itself keeps showing the change at once, as it does today.

## Environment

- GymDesk 1.0
- Any browser

## Activity

**Nadia Brooks** · Dec 2, 2026 12:02
> Same with payments? No, when I record a payment on Billing the list follows. It's only what we change on the profile.
