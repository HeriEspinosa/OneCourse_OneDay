---
title: Effects only when needed
slug: effects-only-when-needed
objective: Decide when to use useEffect to synchronize with an external system and when to replace it with computation or events.
minutes: 50
---

## The real-world situation

A booking app's dashboard is slow to respond and sometimes shows another hotel's data. Reviewing the code, you find eleven `useEffect` calls in a single component: one recomputes the total price every time the number of nights changes, another sends the booking when a flag turns `true`, another copies a prop into state, and another fetches data without protecting against out-of-order responses. Each effect causes an extra render, and some of them chain. You are asked to keep only the necessary effects.

## The concept

**What `useEffect` is for.** It **synchronizes** a component with something **outside React**: a WebSocket connection, a timer, a browser subscription, a third-party widget, or page analytics. It runs **after** painting and can return a **cleanup** function:

```jsx
useEffect(() => {
  const connection = createConnection(roomId);
  connection.connect();
  return () => connection.disconnect();
}, [roomId]);
```

The **dependency** array lists every reactive value the effect uses. When `roomId` changes, React runs the previous effect's cleanup and then the new effect. In development, `StrictMode` deliberately mounts, unmounts, and remounts: if something breaks, you were missing the cleanup. The hooks linter warns about missing dependencies, and silencing it almost always hides a bug.

**What is not an effect.** The official guide *You Might Not Need an Effect* sums up the most common cases:

| Situation | Instead of an effect… |
|---|---|
| A value computed from props or state | Compute it during render; the React Compiler memoizes it if it is expensive |
| Something that happens because the user clicked or submitted a form | Put it in the **event handler** |
| Resetting state when a prop changes | Change the component's `key` |
| Fetching data when the page loads | Server Components or a data library with caching |
| Notifying the parent of a change | Call its function in the same event |

An effect that calls `setState` with something derivable causes an extra render and shows a wrong intermediate state for a moment.

**Races when fetching data.** If you still fetch in an effect, protect against responses arriving out of order:

```jsx
useEffect(() => {
  let ignore = false;
  fetchResults(query).then((r) => { if (!ignore) setResults(r); });
  return () => { ignore = true; };
}, [query]);
```

An alternative is `AbortController`, which also cancels the request in flight.

**`useEffectEvent` (React 19.2).** When an effect needs to read the latest value of something **without** rerunning because of it, such as the visual theme when showing a notification, `useEffectEvent` separates that non-reactive logic without fooling the dependency linter.

## Worked example

**Step 1. The booking total.** The effect that called `setTotal(nights * price)` is removed: `const total = nights * price` during render. One render fewer, and it never goes stale.

**Step 2. Sending the booking.** The effect watching `submitted === true` moves into the `handleSubmit` handler. Now the request happens once, because of the user's action, and does not repeat if the component remounts.

**Step 3. Switching hotels.** The effect that reset the form when `hotelId` changed is replaced by `<BookingForm key={hotelId} />`: React creates a new form with clean state.

**Step 4. Hotel data.** The request moves to the project's data library, which handles caching and races. Switching hotels quickly no longer shows the previous hotel's data.

**Step 5. The remaining effects.** Only two: the subscription to the real-time availability channel, with its cleanup, and the analytics log when the page is shown. From eleven effects to two.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| An effect to compute derived data | An extra render and values briefly out of date | Compute during render |
| Event logic in effects | Actions that repeat on remount | Move it to the event handler |
| Missing dependencies | Old values inside the effect | Declare them all or use `useEffectEvent` |
| No cleanup | Duplicate connections in development | Return the cleanup function |
| Unprotected requests | Data from a previous search | An `ignore` flag, `AbortController`, or a data library |
| Chained effects | Cascades of renders that are hard to follow | Compute everything in the event or the render |

## Professional judgment

- **First ask whether there is an external system.** If there is none, you probably do not need an effect.
- **Events for what the user causes.** Effects are for synchronizing, not for reacting to clicks.
- **Do not silence the dependency linter.** If it gets in the way, the effect's design is usually wrong.
- **Leave remote data to the framework or a library.** Caching, races, and loading states are already solved there.

## Checklist

- [ ] Each effect synchronizes with an identifiable external system.
- [ ] Every effect with a subscription has a cleanup.
- [ ] Dependencies are complete, and the linter is not silenced.
- [ ] Derived data is computed during render.
- [ ] The logic of user actions lives in the handlers.
- [ ] Requests are protected against races or handled by a library.

:::callout[Key idea]{type="key"}
`useEffect` is for synchronizing with systems outside React, with its cleanup and complete dependencies. What can be computed is computed during render, and what the user causes goes in the event handler.
:::
