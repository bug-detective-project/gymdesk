# GD-102: The turnstile shows green for a pack with no visits left

| Field | Value |
| --- | --- |
| Project | GymDesk (GD) |
| Issue type | Bug |
| Status | To Do |
| Priority | High |
| Reporter | Nadia Brooks (Front desk lead) |
| Track | Front-end |
| Affects version | 1.0 |
| Component | Client (check-in) |
| Labels | `check-in`, `packs` |
| Sprint | GD Sprint 14 |
| Created | Dec 2, 2026 07:10 |

## Description

Luis Herrera used the last visit of his 10-visit pack last week. This morning he scanned his tag and the screen answered **Allowed**, in green, with a **Check in** button. I pressed it and got a red error box saying he has no visits left. He was standing at the turnstile the whole time, and he was not happy.

The members on monthly and annual plans look fine. It seems to be only the packs, and only when nothing is left in them.

## Steps to reproduce

1. Open GymDesk with **Denver LoDo** chosen at the top. Stay on **Check-in**.
2. Type `Luis` in the search and press **Look up**: the answer for **Luis Herrera** shows.

What the server knows about him:

```sh
curl -s "localhost:3001/api/checkins/lookup?q=luis" | grep -o '"visitsLeft":[0-9a-z]*'
```

It says `"visitsLeft":0`.

## Expected result

- A red answer: **Denied**, "10-Visit Pack · no visits left", with **Sell a new pack** and no **Check in** button.

## Actual result

- A green answer, **Allowed**, with a **Check in** button that then fails.

## Acceptance criteria

- [ ] A pack with zero visits left is denied on the screen, before anyone presses a button.
- [ ] A member who already came in today still gets back in, even with zero visits left (the visit of the day is paid).
- [ ] Monthly and annual members (who have no visit count) and packs with visits left are answered as before.

## Environment

- GymDesk 1.0
- Any browser

## Activity

**Carmen Ellis** · Dec 2, 2026 08:30
> The server refuses him, which is right: nobody actually got in for free. But the desk should not have to find out from an error.
