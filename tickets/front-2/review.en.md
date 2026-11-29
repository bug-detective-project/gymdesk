# Code review: GD-102, zero is a number

"No limit" and "nothing left" were both written as "falsy". Here is the reference approach, so you can compare it with yours.

## Why the bug happened

- The check-in screen is from 2025 and well typed, except for one field: `visitsLeft` came from the shared `Member` type of 2023, where every field is optional and this one is `any`.
- With `any`, `facts.visitsLeft ? ... : ...` compiles. JavaScript then treats `0` like `null`.
- The server has its own copy of the rules and refused the check-in, which is why nobody got in free and why the bug looked like a "server error".

## Why the reference fix is right

- The rules are chosen by what the plan is, `plan.kind`, which is what the business means: packs count visits, other plans do not.
- `visitsLeft: number | null` says in the type that null and zero are different things. The next `if (!visitsLeft)` is still possible, but the type now tells the reader which values exist.
- `packVerdict` keeps the rule about coming back on the same day, so a day pass that came in at 7 AM still gets back in at noon.

## Compare with your fix

- Did you write `facts.visitsLeft !== null ? pack : dues`? It works today, and it still decides by a counter instead of by the plan.
- Did you turn the zero into a red answer inside `duesVerdict`? Then a member who already came in today with a used-up pack is refused at noon.
- Did you keep `any` and only fix the branch? The bug is gone, and the thing that let it in is still there.
- Did you change the server? It was already right.
