# GD-205: Since the upgrade of validate.js, blank names are accepted

| Field | Value |
| --- | --- |
| Project | GymDesk (GD) |
| Issue type | Bug |
| Status | To Do |
| Priority | Medium |
| Reporter | Carmen Ellis (Operations manager) |
| Track | Back-end |
| Affects version | 1.0 |
| Component | Server (validation) |
| Labels | `validation`, `dependencies`, `upgrade` |
| Sprint | GD Sprint 14 |
| Created | Dec 2, 2026 09:30 |

## Description

Last month we upgraded **validate.js**, the library the server checks every form with, from **0.11.1** to **0.13.1**. The tests passed and nobody saw anything change.

Since then, the desk has been able to save members with a last name of spaces, and I found a plan with no description at all. Before the upgrade the form said "Enter the last name" and refused it. A field left completely out is still refused; a field that is there but empty, or only spaces, goes through.

## Steps to reproduce

```sh
curl -s -X POST localhost:3001/api/members -H 'Content-Type: application/json' \
  -d '{"firstName": "Jordan", "lastName": "   ", "email": "jordan.reyes@example.com", "homeLocationId": 1, "planId": 1, "method": "card"}'
curl -s -X POST localhost:3001/api/plans -H 'Content-Type: application/json' \
  -d '{"name": "Weekend Monthly", "kind": "monthly", "priceCents": 2900, "description": ""}'
```

On the screens: **Add member** with spaces in **Last name**; **Edit contact** on a profile with **First name** emptied; **New plan** with no description.

## Expected result

- `422`, with the message on the field: "Enter the last name", "Enter a description: it is what the desk reads to the member".

## Actual result

- `201`: the member and the plan are created.

## What changed in the library

From the changelog of validate.js, release **0.12.0** (October 2017), summarized: the `presence` validator no longer refuses empty values by default. A value that is present but empty (an empty string, a string of only spaces, an empty array or object) now passes `presence: true`. To refuse empty values as before, pass the option `allowEmpty: false`: `presence: { allowEmpty: false }`.

The library's own code says the same: look for `allowEmpty` in `node_modules/validate.js/validate.js`.

## Acceptance criteria

- [ ] Every required text of the server is refused again when it is empty or only spaces: the names and the e-mail of a member and of a contact, the name and the description of a plan, and the other required texts of the forms.
- [ ] A missing field is still refused with the same message as an empty one.
- [ ] validate.js stays at 0.13.1: the fix is in how the project uses the library, not in going back to the old version.

## Environment

- GymDesk 1.0
- validate.js 0.13.1 (upgraded from 0.11.1)

## Activity

**Tom Brennan** · Dec 2, 2026 10:05
> Going back to the old version is not an option, the upgrade was for a reason. Make our code work with the new one.
