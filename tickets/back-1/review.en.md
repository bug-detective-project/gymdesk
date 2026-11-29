# Code review: GD-201, the fix that stopped at the first copy

The sign-up had been fixed; the same rule lived in two more places. Here is the reference approach, so you can compare it with yours.

## Why the bug happened

- The annual price was written three times, once per route that needed it.
- When the sign-up was found charging the wrong amount, it was fixed by moving it to `priceLines` and `annualPriceCents`. The change of plan and the renewal kept their own copies, with the old mistake: the discount taken off one month.
- Nothing tied the three together, so nothing failed when they disagreed.

## Why the reference fix is right

- It removes the copies instead of correcting them. There is one function that knows what the annual plan costs, and three callers.
- The credit for days already paid is a separate line added on top, so changing plan keeps its own rule without repeating the price.
- The regression test asks the three routes the same question and expects the same answer: if a fourth copy appears one day, the test that compares them is already there.

## Compare with your fix

- Did you change the two `Math.round(...)` lines to `12 * ...`? The amounts are right, and the rule is still written three times: that is how this bug came back.
- Did you fix only the renewal, the one Chloé hit? Marcus's change of plan is still wrong.
- Did you change `annualPriceCents`? It was the one place that was right; the sign-up and the plan cards would break.
- Did you search for other places that price a plan (the seed, the billing summary)? Good habit: closing the class of a bug means looking for its siblings.
