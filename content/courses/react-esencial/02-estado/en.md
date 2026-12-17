---
title: Immutable state with useState and useReducer
slug: immutable-state-usestate-usereducer
objective: Write a pure reducer that updates a shopping cart's state without mutating it, as useReducer requires.
minutes: 50
---

## State is a snapshot

`useState` returns the current value and a function to request a new render with another value:

```jsx
const [count, setCount] = useState(0);
```

Calling `setCount` **does not change** `count` in the current run: it schedules a new render in which `count` will hold another value. That is why, when the next value depends on the previous one, you use the **updater function**: `setCount((c) => c + 1)`. That way several updates in a row do not overwrite each other.

## Never mutate: create copies

React decides whether something changed by comparing **references** (`Object.is`). If you call `cart.items.push(item)` and then `setCart(cart)`, the reference is the same and React may not re-render. Mutating also breaks tools such as the React Compiler and time-travel debugging.

| Instead of… | Do… |
|---|---|
| `items.push(x)` | `[...items, x]` |
| `items.splice(i, 1)` | `items.filter((it) => it.id !== id)` |
| `item.qty = 3` | `items.map((it) => it.id === id ? { ...it, qty: 3 } : it)` |
| `items.sort()` | `items.toSorted()` |

## useReducer: all the logic in one place

When a piece of state can change in several ways (add, remove, clear…), `useReducer` gathers those rules in a **pure** function:

```jsx
function cartReducer(state, action) {
  switch (action.type) {
    case 'cleared':
      return { ...state, items: [] };
    default:
      return state;
  }
}

const [cart, dispatch] = useReducer(cartReducer, { items: [] });
dispatch({ type: 'cleared' });
```

The reducer receives the current state and an **action** (an object describing *what happened*) and returns the **next state**. It sends no requests, reads no clock and mutates nothing: given the same inputs it always returns the same result. That makes it trivial to test without a browser, which is exactly what you will do in the practice.

:::callout[Unknown action, same state]{type="tip"}
If an action arrives that the reducer does not recognize, return the **same** `state` object. React detects that nothing changed and skips the render.
:::
