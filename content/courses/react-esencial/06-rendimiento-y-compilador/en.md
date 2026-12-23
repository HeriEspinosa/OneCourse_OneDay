---
title: Performance and React Compiler
slug: performance-and-react-compiler
objective: Diagnose unnecessary re-renders by comparing props with Object.is and apply memoization, transitions, and virtualization where measured.
minutes: 55
---

## The real-world situation

A logistics system's orders screen shows 3,000 rows with a search box on top. Each keystroke takes almost half a second to appear, and the fans spin up on the warehouse laptops. A colleague wrapped every row in `memo` with no improvement and now proposes "rewriting everything in another framework". Before deciding anything, you are asked to measure what renders, why, and which technique fixes it.

## The concept

**When React renders.** A component re-renders when its state changes, when its parent renders, or when a context it uses changes. Rendering means calling the function and comparing the result; React only touches the DOM where there are differences. Most renders are cheap. The problem appears when there are **many** of them or they are **expensive**.

**How it compares.** `memo(Component)` skips rendering a child if its props did not change. The comparison is **shallow**: each prop is compared with `Object.is`. Equal numbers and strings match, but an object, array, or function created anew on every parent render is a **different reference** even if its content is the same:

```jsx
<Row order={order} style={{ color: 'red' }} onSelect={() => select(order.id)} />
```

Here `style` and `onSelect` are new on every render, so `memo` never skips anything. `useMemo` and `useCallback` keep the reference between renders.

**React Compiler.** Stable since October 2025, it analyzes components at build time and adds that memoization automatically, more precisely than by hand. It can only do so if the code follows the **rules of React**: pure components that do not mutate props or state. With the compiler on, most manual `useMemo` and `useCallback` calls become unnecessary.

**Other tools, for other problems:**

| Problem | Tool |
|---|---|
| Thousands of rows in the DOM | **Virtualization**: render only the visible rows |
| Typing is slow because every keystroke recomputes a huge list | `useDeferredValue` or `useTransition`: the input responds now and the list updates afterward |
| A huge JavaScript bundle | Code splitting with `lazy` and routes loaded on demand |
| A frequently changing context that re-renders the whole tree | Split the context or move state closer to where it is used |

**Measure before optimizing.** The React DevTools **Profiler** shows how long each component takes and why it rendered. Since React 19.2, React's performance tracks also appear in the browser's performance panel.

## Worked example

**Step 1. Measure.** The Profiler shows that each keystroke renders all 3,000 rows, about 420 ms in total. The search input blocks in the meantime.

**Step 2. Ask why.** The tool shows that the rows render because their `style` and `onSelect` props change. Comparing previous and next props, `order` is the same object, but `style` and `onSelect` are new references: that is why `memo` did not help.

**Step 3. Turn on the compiler.** With React Compiler, those references are kept between renders, and rows whose order did not change stop rendering.

**Step 4. Keep the input fluid.** The search text goes through `useDeferredValue`: the keystroke appears instantly, and the filtered list updates as soon as it can, without blocking.

**Step 5. Virtualize.** Only the 40 visible rows are rendered. Each keystroke goes from 420 ms to under 16 ms, one frame, and there was no need to change frameworks.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Optimizing without measuring | Changes that improve nothing | Profiler before and after |
| `memo` with props that are new objects or functions | The component renders anyway | Keep references or turn on the compiler |
| `useMemo` everywhere | Hard-to-read code with no gain | Leave it to the compiler or use it where measured |
| Thousands of nodes in the DOM | Slow scrolling and high memory use | Virtualize the list |
| Expensive computations on every keystroke | An unresponsive input | `useDeferredValue` or `useTransition` |
| Mutating props or state | The compiler cannot optimize, or breaks | Follow the rules of React |

## Professional judgment

- **Measure first, then optimize.** Intuition about what is slow is usually wrong.
- **Fix the cause, not the symptom.** If a component renders too often, find out which prop changes.
- **Leave memoization to the compiler.** Write pure, readable code; optimize by hand only where the Profiler asks for it.
- **Choose the tool by the problem.** Virtualizing, deferring, and code splitting solve different things.

## Checklist

- [ ] I measured with the Profiler before changing anything.
- [ ] I know which props change and why each component renders.
- [ ] I use React Compiler and follow the rules of React.
- [ ] I virtualize long lists.
- [ ] I keep input fluid with transitions or deferred values.
- [ ] I confirmed the improvement by measuring again.

:::callout[Key idea]{type="key"}
React compares props with `Object.is`: objects and functions created on every render break memoization. Measure with the Profiler, let React Compiler keep references stable, and apply virtualization or transitions only where measurement justifies it.
:::
