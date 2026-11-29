# Solution: Fix the search the screen uses

**Root cause.** There are two lists of members. `client/src/pages/Members/MemberList.jsx` is the list from 2021: no route renders it and no file imports it. Its search looks at the key tag, and that is where the July fix went. The route `/members` renders `MembersPage.tsx`, which filters with `matches` from `client/src/utils/search.ts`, and `matches` only looks at the name and the e-mail.

## Step by step

1. **Reproduce it.** On **Members**, type `TG-204817`: the list empties. Type `marcus`: Marcus Bell shows.
2. **Find the screen in use.** In `client/src/App.jsx`, `<Route path="/members" element={<MembersPage />} />`. Search the code for `MemberList`: only its own file mentions it.
3. **Follow the filter.** `MembersPage.tsx` keeps a member when `matches(member, search)` is true.
4. **Look at the key tag too** in `client/src/utils/search.ts`:

   ```ts
   interface Searchable {
     firstName?: string;
     lastName?: string;
     email?: string;
     keyTag?: string;
   }

   const places = [`${member.firstName ?? ''}${member.lastName ?? ''}`, member.email ?? '', member.keyTag ?? ''].map(fold);
   ```

   `fold` drops the case and the dash, so `TG-204817`, `tg204817` and `204817` all match.

The reference also adds a regression test, `client/src/utils/searchKeyTag.test.ts`: the tag, part of it and the tag without its dash find Marcus Bell, and the Members screen shows only him after the tag is typed.

Then run `npm test`, try the screen again, and move the card to **In QA**.
