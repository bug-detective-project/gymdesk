# GD-103: The present count goes up by one when two members come in together

| Field | Value |
| --- | --- |
| Project | GymDesk (GD) |
| Issue type | Bug |
| Status | To Do |
| Priority | Medium |
| Reporter | Nadia Brooks (Front desk lead) |
| Track | Front-end |
| Affects version | 1.0 |
| Component | Client (check-in) |
| Labels | `check-in`, `turnstile` |
| Sprint | GD Sprint 14 |
| Created | Dec 2, 2026 18:40 |

## Description

The tile **In the gym now** on the Check-in screen is how we know when Denver LoDo is getting full. At 6 PM the count said 31, and I counted more than 40 people on the floor.

I watched it for a while. When members come in one at a time it goes up by one each time. When a couple or a group scans their tags one right after the other, it goes up by one for all of them. The list of latest movements below has everyone, so they did get in. Only the count is behind. When I reopen the screen the number is right again.

## Steps to reproduce

1. Open GymDesk with **Denver LoDo** chosen at the top and stay on **Check-in**. Note the number on **In the gym now**.
2. The key tag reader types like a keyboard, very fast, and ends with Enter. Without a reader, open the browser's console on the Check-in screen and paste:

   ```js
   const read = (tag) => [...tag, 'Enter'].forEach((key) => document.dispatchEvent(new KeyboardEvent('keydown', { key })));
   read('TG-204817');
   setTimeout(() => read('TG-561327'), 400);
   ```

   `TG-204817` is Marcus Bell and `TG-561327` is Simone Laurent, both allowed in and not in the gym yet. (After a reset of the sample chain they are out again; the **Members** screen shows every key tag.)

## Expected result

- Both members are in, and **In the gym now** went up by **2**.

## Actual result

- Both members are in (both show under the latest movements), and the count went up by **1**.

## Acceptance criteria

- [ ] Every tag read and let in adds one to **In the gym now**, however close together the tags come.
- [ ] Three tags in a row add three.
- [ ] A check-out still takes one off, and the **Check in** button of a looked-up member still adds one.

## Environment

- GymDesk 1.0
- The key tag readers of the three gyms (they behave as a keyboard)

## Activity

**Carmen Ellis** · Dec 3, 2026 07:50
> Fort Collins says the same. It matters more than it looks: the fire code says 80 people at most in Fort Collins.
