---
title: Effects only when needed
slug: effects-only-when-needed
objective: Decide when to use useEffect to synchronize with an external system and when to replace it with computation or events.
minutes: 40
---

## What useEffect is for

`useEffect` exists to **synchronize** a component with something **outside React**: a WebSocket connection, a timer, a browser subscription, a third-party widget. It runs **after** painting and can return a **cleanup** function:

```jsx
useEffect(() => {
  const connection = createConnection(roomId);
  connection.connect();
  return () => connection.disconnect();
}, [roomId]);
```

The **dependency** array lists every reactive value the effect uses. When `roomId` changes, React runs the previous effect's cleanup and then the new effect. In development, `StrictMode` mounts, unmounts and remounts on purpose: if something breaks, you were missing the cleanup.

## What is NOT an effect

The official guide *You Might Not Need an Effect* sums up the most common mistakes:

| Situation | Instead of an effect… |
|---|---|
| A value computed from props or state (total, filtered list) | Compute it during render; if it is expensive, `useMemo` or the React Compiler |
| Something that happens because the user clicked or submitted a form | Put it in the **event handler** |
| Resetting state when a prop changes (another user) | Change the component's `key` |
| Fetching data on page load | The framework (Server Components in Next.js) or a data library with caching |

An effect that calls `setState` with something derivable causes an extra render and wrong intermediate states.

## Races when fetching data

If you still fetch data in an effect, guard against responses arriving out of order:

```jsx
useEffect(() => {
  let ignore = false;
  fetchResults(query).then((r) => { if (!ignore) setResults(r); });
  return () => { ignore = true; };
}, [query]);
```

:::callout[React 19.2: useEffectEvent]{type="tip"}
When an effect needs to read the latest value of something **without** re-running because of it (for example, the visual theme when showing a notification), `useEffectEvent` splits out that non-reactive logic and avoids silencing the dependency linter.
:::

In the practice you will classify real situations: effect, computation or event.
