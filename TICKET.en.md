# GD-101: The members search does not find a member by key tag

| Field | Value |
| --- | --- |
| Project | GymDesk (GD) |
| Issue type | Bug |
| Status | To Do |
| Priority | Medium |
| Reporter | Nadia Brooks (Front desk lead) |
| Track | Front-end |
| Affects version | 1.0 |
| Component | Client (members list) |
| Labels | `members`, `search` |
| Sprint | GD Sprint 14 |
| Created | Dec 1, 2026 08:20 |

## Description

When a member forgets the card at home, they tell us the number printed on their key tag, and we look them up on the **Members** screen. The search box even says "Name, email or key tag". It finds people by name and by e-mail, but a key tag finds nobody: the list just empties.

This was reported before and marked as fixed in the summer. It is not fixed on the screen we use.

## Steps to reproduce

1. Open GymDesk with **Denver LoDo** chosen at the top and go to **Members**.
2. Type `TG-204817` (Marcus Bell's key tag) in the search box.

Or ask the API for the list and look for the tag:

```sh
curl -s localhost:3001/api/members | grep -o '"keyTag":"TG-204817"'
```

The server sends the key tag of every member; the screen has it.

## Expected result

- The list shows **Marcus Bell**, and only him.
- Part of the tag works too: `204817` finds him.

## Actual result

- The list is empty: "0 members".

## Acceptance criteria

- [ ] The Members search finds a member by the whole key tag (`TG-204817`) and by part of it (`204817`).
- [ ] The search by name and by e-mail keeps working, accents and apostrophes included ("angel" finds Ángel Ramírez).
- [ ] The search still narrows the list together with the status and plan filters.

## Environment

- GymDesk 1.0
- Any browser

## Activity

**Carmen Ellis** · Dec 1, 2026 09:05
> I remember this one. Somebody fixed the key tag search back in July and showed it to me working. I don't know why it is not on our screen.
