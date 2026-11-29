# Solution: One price for the annual plan

**Root cause.** `server/src/services/pricing.js` prices the annual plan three times. `firstPayment` (sign-up) uses `priceLines`, which takes the discount off the twelve months through `annualPriceCents`. `changePlan` and `renewal` each build their own annual lines and take the discount off **one** month: `-Math.round((price_cents * discount_percent) / 100)`, $7.35 instead of $88.20.

## Step by step

1. **Reproduce it.** The three `curl`s of the card: 49980, 53481 and 58065.
2. **Follow the routes.** `GET /api/members/quote` calls `firstPayment`; `GET /api/members/:id/plan-quote` goes through `services/members.js` to `changePlan`; `GET /api/payments/renewal-quote` calls `renewal`. All three are in `pricing.js`.
3. **Compare.** `firstPayment` calls `priceLines(plan)`. The other two only call it for plans that are not annual.
4. **Use `priceLines` in both:**

   ```js
   export function changePlan(member, currentPlan, newPlan, today) {
     const quote = firstPayment(newPlan, today);
     // ...the credit line, as before
   }

   export function renewal(member, plan) {
     const lines = priceLines(plan);
     // ...
   }
   ```

Now `annualPriceCents` is the only place that says what the annual plan costs, and the plan's card (`annualCents`) uses it too.

The reference also adds a regression test, `server/src/services/annualEverywhere.test.js`: the three functions give the same lines and 49980, Marcus's change is 45396 with its credit of 4584, the three quotes of the API agree, the payments charge those amounts, and Billing asks Chloé for 49980.

Then run `npm test`, try the quotes again, and move the card to **In QA**.
