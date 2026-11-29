# Code review: GD-104, one member, two copies

A migration to Redux Toolkit that stops halfway leaves the same data in two places. Here is the reference approach, so you can compare it with yours.

## Why the bug happened

- The list of members was written in 2021 with classic Redux: `state.members.list` (an object by id, despite its name) and `state.members.ids` for the order.
- The new profile actions came in 2025 as a Toolkit slice, with their own copy of the member.
- Nothing connects the two copies unless someone dispatches the classic `MEMBER_CHANGED`. Billing does; the profile does not.

## Why the reference fix is right

- It uses the door the old reducer already has: `MEMBER_CHANGED` replaces exactly one member, with what the server answered.
- One line in `change` covers every action of the profile, today's and the next one.
- No new request: the list stays the one loaded at the start, kept up to date, as the card asks.

## Compare with your fix

- Did you call `fetchMembers()` after each change? The list is right, it costs a request, and it also reloads the plans (that function does more than its name says).
- Did you make the list read the profile's slice? The list shows 80 members and the slice knows one.
- Did you write the member into `state.members` from a reducer of the slice? It works, and the slice now knows the shape of a reducer it does not own.
- Did you move the whole list to the Toolkit? That is the right direction one day, and it is a much bigger change than this ticket.
