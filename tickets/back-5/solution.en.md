# Solution: Ask the new version for what the old one did by default

**Root cause.** In validate.js 0.11.1, `presence: true` refused empty values. Release 0.12.0 changed that: `presence` now only refuses a value that is missing, unless the option `allowEmpty: false` is given. `server/src/validators.js` asks for every required field with `presence: { message: ... }` and no `allowEmpty`, so after the upgrade to 0.13.1 an empty string, or a string of spaces, passes.

## Step by step

1. **Reproduce it.** The two `curl`s of the card answer `201`.
2. **Read the library.** In `node_modules/validate.js/validate.js`, the `presence` validator: `options.allowEmpty !== false ? !v.isDefined(value) : v.isEmpty(value)`. Without the option, only `undefined` and `null` fail.
3. **Find the constraints.** `server/src/validators.js`: `NAME` (first name, last name, e-mail), `planConstraints` (name, description), `paymentConstraints` (method), `freezeConstraints` (from, until).
4. **Ask for non-empty values** in each required text:

   ```js
   firstName: {
     presence: { allowEmpty: false, message: '^Enter the first name' },
     // ...
   },
   ```

   The message stays the same, so a missing field and an empty one read alike on the form.

The reference also adds a regression test, `server/src/validatorsBlank.test.js`: `''` and `'   '` are refused for the names of a member and of a contact and for the name and description of a plan, and the API refuses the new member, the contact and the plan of the card.

Then run `npm test`, try the forms again, and move the card to **In QA**.
