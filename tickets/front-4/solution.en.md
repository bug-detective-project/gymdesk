# Solution: Tell the old list what the new profile changed

**Root cause.** The member lives in two places of the store. The Members list reads `state.members` (classic Redux, `client/src/redux/reducers/members.js`); the profile reads `state.memberProfile` (a Redux Toolkit slice, `client/src/store/memberProfileSlice.ts`). The thunks of the profile update only their slice, so the list keeps the member as it was loaded.

## Step by step

1. **Reproduce it.** Change Marcus Bell to Annual Unlimited on his profile and go back to Members through the menu: the old plan.
2. **Find what the list reads.** `MembersPage.tsx` uses `useSelector((state) => state.members)`; the list is loaded once by `fetchMembers`.
3. **Find how the list can change.** The reducer handles `MEMBER_CHANGED`, which replaces one member in `list`. `recordPayment` dispatches it; that is why Billing works.
4. **Dispatch it from the profile** in `memberProfileSlice.ts`, inside `change`:

   ```ts
   import { memberChanged } from '../redux/actions/memberActions';

   const answer = await request<Changed>(path(input), { method, body });
   dispatch(memberChanged(answer.member));
   ```

   Every thunk built by `change` (plan, freeze, cancel, contact) now updates both parts of the store.

The reference also adds a regression test, `client/src/store/profileFollowsList.test.ts`: a new plan, a freeze and a cancellation reach the list in the store, and the Members screen shows the new plan without asking the server again.

Then run `npm test`, try the screens again, and move the card to **In QA**.
