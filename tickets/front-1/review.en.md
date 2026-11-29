# Code review: GD-101, the fix that went to the wrong file

The key tag search had been fixed once, in a file nobody runs. Here is the reference approach, so you can compare it with yours.

## Why the bug happened

- In 2023 the members list was rewritten as `MembersPage.tsx`, with a shared `matches` in `utils/search.ts` that left the key tag out.
- The 2021 list, `MemberList.jsx`, stayed in the folder. It still looks finished, with its own search, so the July fix went there. Nothing imports it, so the fix never reached the screen.
- A grep for "search" lands on both files. Only the route says which one is real.

## Why the reference fix is right

- It changes `matches`, the one function the screen in use calls, and the type that says what a member can be searched by.
- The tag is folded like the name and the e-mail, so the desk can type it the way it is printed or the way it is said aloud.
- The regression test goes through the screen, not just the function: it fails again if someone fixes the dead file a second time.

## Compare with your fix

- Did you change `MemberList.jsx` first? That was the trap: check the route before the file.
- Did you add `|| member.keyTag.includes(search)` inside `MembersPage.tsx`? It works for `TG-204817` and fails for `tg204817`, and the screen now has two ways to search.
- Did you call the API with the tag instead of filtering on the screen? The list is loaded once and filtered locally; a request per keystroke changes how the whole screen works.
- Did you delete `MemberList.jsx`? Good call, as long as nothing else needed it: nothing does.
