# Code review: GD-205, an upgrade that changed a meaning

The upgrade changed no function names and broke no test, and still changed what the code meant. Here is the reference approach, so you can compare it with yours.

## Why the bug happened

- `presence: true` used to mean "there, and not empty". In 0.12.0 the library narrowed it to "there", and documented the new option for the old meaning.
- Nobody read the changelog between 0.11.1 and 0.13.1. The tests of the project checked fields left out, which are still refused, and not fields left empty.
- Nothing crashed: the server just accepted more than it should. Upgrades that change behavior quietly are the dangerous kind.

## Why the reference fix is right

- It keeps the new version and says exactly what the project means, with the option the library documents for it.
- Every required text gets it, not only the last name of the report: the same mistake was everywhere `presence` was used.
- The regression test covers empty and blank values on each form, which is the case the old tests missed.

## Compare with your fix

- Did you pin validate.js back to 0.11.1? The card rules it out, and the project would be stuck on an old version for the next upgrade too.
- Did you add `.trim()` checks in the routes? It works, and the rule now lives in two places: the constraints say a field is fine, the route says it is not.
- Did you fix only `lastName`? The plan's description and the contact's first name still pass blank.
- Did you add `allowEmpty: false` to numbers and ids? Harmless, and not needed: an empty string is not an integer, so `numericality` already refuses it.
- Did you read the library's code to confirm the changelog? That is the habit this ticket is about.
