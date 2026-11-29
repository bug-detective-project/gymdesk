# Code review: GD-103, a function remembers the render it was born in

Every function a React component creates sees the values of that render, and only those. Here is the reference approach, so you can compare it with yours.

## Why the bug happened

- The reader is a keyboard, so the screen listens to `keydown` on the whole document. Adding a listener on every render would drop keys between remove and add, so the hook registers it once.
- Registered once, the listener keeps the first `onScan` it got, and through it the first `entered`.
- `entered` computed the next count from `loaded`, a value captured when it was created. Called again and again from the same old closure, it wrote the same number again and again.
- Reopening the screen loads the count from the server, which is why it looked right "after a while".

## Why the reference fix is right

- `setLoaded((value) => ...)` asks React for the state as it is now. No matter which render created `move`, two calls add two.
- The ref in `useScanner` is the usual way to keep one listener and still call the newest callback: the listener reads `latestRef.current` when a tag arrives, not when it was added.
- Either half alone helps; both together remove the stale values from the path completely.

## Compare with your fix

- Did you add `onScan` to the dependencies of the effect in `useScanner`? It re-registers the listener on every render of the screen, and a tag typed during a re-render can lose characters.
- Did you only switch `move` to the functional update? The count is right now; the listener still calls an old `onScan`, with an old `today` and old locations.
- Did you ask the server for the count after every check-in? It is right, slower, and paints over the count while a second member is being let in.
- Did you remove the `eslint-disable` and let the linter guide you? Good instinct: that comment was hiding exactly this.
