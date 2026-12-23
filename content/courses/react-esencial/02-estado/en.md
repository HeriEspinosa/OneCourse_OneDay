---
title: Immutable state with useState and useReducer
slug: immutable-state-usestate-usereducer
objective: Write a pure reducer that updates a shopping cart's state without mutating it, as useReducer requires.
minutes: 50
---

## The real-world situation

A store's shopping cart fails in strange ways: sometimes clicking "add" twice only adds one; other times the total does not update until the customer changes page; and when the quantity is set to zero, the product stays with 0 units instead of disappearing. The logic is spread across six event handlers that modify the same object. You are asked to rewrite cart management so it is predictable and testable.

## The concept

**State is a snapshot.** `useState` returns the current value and a function to request a new render with another value:

```jsx
const [count, setCount] = useState(0);
```

Calling `setCount` **does not change** `count` in the current execution: it schedules a new render in which `count` will have another value. If the next value depends on the previous one, use the **updater function**, `setCount((c) => c + 1)`, so several consecutive updates do not overwrite each other. React also batches several updates from the same event into a single render.

**Never mutate: create copies.** React decides whether something changed by comparing **references** with `Object.is`. If you do `cart.items.push(item)` and then `setCart(cart)`, the reference is the same and React may not re-render. Mutating also breaks the React Compiler, memoization, and debugging.

| Instead of… | Do… |
|---|---|
| `items.push(x)` | `[...items, x]` |
| `items.splice(i, 1)` | `items.filter((it) => it.id !== id)` |
| `item.qty = 3` | `items.map((it) => it.id === id ? { ...it, qty: 3 } : it)` |
| `items.sort()` | `items.toSorted()` |

The spread operator (`...`) copies only one level: in nested objects, you must copy every level that changes.

**useReducer: all the logic in one place.** When a piece of state can change in several ways, `useReducer` gathers the rules in a **pure** function:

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

The reducer receives the current state and an **action**, an object describing *what happened*, and returns the **next state**. It makes no requests, does not read the time, and mutates nothing: with the same inputs it always returns the same thing. That makes it trivial to test without a browser. If an unknown action arrives, it returns the **same** `state` object, and React detects that nothing changed.

**useState or useReducer?** `useState` for simple, independent values. `useReducer` when several actions modify the same state, when business rules matter, or when you want to test the logic separately. To share state with distant components, combine it with **context**.

## Worked example

**Step 1. Name what happens.** The cart's actions are `added`, `removed`, `quantityChanged`, and `cleared`. They are named in the past tense because they describe facts, not commands.

**Step 2. `added`.** If the product is already there, return a new list with that product at `qty + 1`; otherwise, append it with `qty: 1`. The double click now works: each `dispatch` starts from the previous state.

**Step 3. `quantityChanged`.** With a quantity above zero, create a copy of the product with the new quantity. With zero or less, the product is **removed**: no more carts with 0 units.

**Step 4. The total, derived.** `items.reduce((t, it) => t + it.price * it.qty, 0)` is computed during render. It can no longer go stale.

**Step 5. Test without a browser.** Each case is a call to the reducer with a state and an action, plus a comparison of the result: exactly what you will do in the practice.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Mutating and then calling the setter | The screen does not update | Create new objects and lists |
| `setCount(count + 1)` several times in a row | It only adds once | Updater function `setCount((c) => c + 1)` |
| Reading state right after changing it | Old value within the same function | Compute the next value in a variable |
| Shallow copies of nested objects | Changes that appear in the previous state | Copy every level that changes |
| Reducers with side effects | Different behavior in development | Requests and timers outside the reducer |
| Storing the total as state | Stale totals | Derive it from the products |

## Professional judgment

- **Minimal, explicit state.** Store what cannot be computed and derive the rest.
- **Actions that describe facts.** `quantityChanged` is easier to understand and log than `setQty`.
- **Reducers as business rules.** They are pure functions: test them with unit tests without mounting components.
- **Immutability by default.** It eases debugging, memoization, and the compiler's work.

## Checklist

- [ ] I never mutate state: I create copies.
- [ ] I use the updater function when the value depends on the previous one.
- [ ] I gather in a reducer the rules of a state with several actions.
- [ ] My reducers are pure and return the same state for unknown actions.
- [ ] I derive totals and filtered lists during render.
- [ ] I test reducers with unit tests.

:::callout[Key idea]{type="key"}
React state is an immutable snapshot: each change creates new objects, and a pure reducer gathers the rules of how it changes, which makes it predictable and easy to test.
:::
