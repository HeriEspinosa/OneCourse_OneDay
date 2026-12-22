---
title: ESM modules and immutable state updates
slug: modules-immutable-state
objective: Implement immutable state updates and ESM module structure in JavaScript applications.
minutes: 55
---

## Real-world situation

A frontend team is building the shopping cart of a modern e-commerce app (React + Vite) where every quantity change updates totals, checkout eligibility, and an undo history. Shoppers report a baffling bug: clicking "+1" on an item sometimes fails to refresh the header badge, and clicking "Undo" shows the already-modified cart instead of the previous snapshot.

Opening `cart.js` reveals two root causes: the module exports a shared mutable object (`export const state = { items: [] }`), and update helpers mutate arrays directly via `.push()`, `.splice()`, and `item.qty += delta`. Modern UI frameworks compare **object references** to decide what changed—mutating in place breaks rendering, undo stacks, and unit tests. The solution combines **cohesive ESM modules** with **pure immutable state transitions**.

## The concept

Two principles work together so a JavaScript codebase scales without hidden side effects:

1. **ES Modules (ESM — `import` / `export`):** the official module standard across modern browsers and Node.js. Each file runs in its own isolated scope (no accidental globals) and exposes an explicit public contract:
   - **Named exports (`export function updateCartQuantity(...)`):** preferred for domain logic and utilities because they enable *tree-shaking*, autocomplete cleanly, and keep symbol names consistent across imports.
   - **Default exports (`export default ...`):** best reserved for files representing one primary artifact (such as a route component).
   - **No exported mutable singletons:** domain modules should export **pure functions and constants**, never shared mutable objects that any consumer can silently corrupt.

2. **Immutable updates on lists of objects:** instead of editing `items` or `item.qty` in place, produce a **fresh collection** using three canonical patterns:
   - **Add:** `[...items, newItem]` (never `items.push(newItem)`).
   - **Remove:** `items.filter((item) => item.id !== targetId)` (never `items.splice(...)`).
   - **Update one item:** `items.map((item) => item.id === targetId ? { ...item, qty: nextQty } : item)`—allocating new references solely for the outer array and the modified item while leaving the original untouched.

## Worked example

Here is a clean ESM module `cart-actions.js` exporting a pure `updateCartQuantity(cart, targetId, delta)` function that adds, updates, or removes an item without ever mutating `cart` or its entries:

```js
// cart-actions.js (stateless ESM domain module)

/**
 * Returns a brand-new cart array after applying delta to targetId.
 * - Existing item with qty + delta > 0: returns a new item object with updated qty.
 * - Existing item with qty + delta <= 0: removes the item from the cart.
 * - Missing item with delta > 0: appends { id: targetId, qty: delta }.
 * - Missing item with delta <= 0: returns a shallow copy unchanged.
 */
export function updateCartQuantity(cart, targetId, delta) {
  const exists = cart.some((item) => item.id === targetId);

  if (!exists) {
    return delta > 0 ? [...cart, { id: targetId, qty: delta }] : [...cart];
  }

  return cart.flatMap((item) => {
    if (item.id !== targetId) {
      return [item];
    }
    const nextQty = item.qty + delta;
    return nextQty > 0 ? [{ ...item, qty: nextQty }] : [];
  });
}

// Consumed from another module:
const initial = [{ id: 1, qty: 2 }, { id: 2, qty: 1 }];
const step1 = updateCartQuantity(initial, 1, 1);  // [{ id: 1, qty: 3 }, { id: 2, qty: 1 }]
const step2 = updateCartQuantity(step1, 2, -1);   // [{ id: 1, qty: 3 }]
// initial remains untouched: [{ id: 1, qty: 2 }, { id: 2, qty: 1 }]
```

Notice how cleanly `flatMap` pairs with `{ ...item, qty: nextQty }`: a single pass handles both immutable updates and item deletion when `nextQty <= 0`, while `initial` stays intact for undo history, time-travel debugging, and UI change detection. Even when `targetId` does not exist and `delta <= 0`, returning `[...cart]` still guarantees a fresh array reference without touching any existing item objects or leaking internal mutation across module boundaries.

## Common mistakes and antipatterns

| Mistake | How to spot it | How to fix it |
| --- | --- | --- |
| Mutating an item inside `map` (`item.qty += delta; return item;`) | The outer array is new, yet previous state snapshots also show the changed quantity | Always return a fresh item object `{ ...item, qty: item.qty + delta }` |
| Calling `.push()`, `.pop()`, `.splice()`, or `.sort()` on incoming state | Frameworks like React skip re-rendering because the array reference never changed | Use `[...arr, x]`, `.filter(...)`, `.map(...)`, and `.toSorted(...)` |
| Exporting a shared mutable object (`export const cart = []`) | Unit tests pollute each other and distant files mutate state unexpectedly | Export pure transition functions and keep live state in a dedicated store or app layer |
| Mixing `require()` (CommonJS) and `import` (ESM) in the same file | Syntax errors or bundler breakage across Node.js and Vite | Standardize on ESM (`import`/`export` + `"type": "module"` in `package.json`) |
| Creating circular imports (`A` imports `B` and `B` imports `A`) | Unexpected `undefined` bindings or `ReferenceError` during module evaluation | Extract shared helpers or constants into a third lower-level module |

## Professional judgment

Immutability does not mean deep-cloning megabytes of memory on every click—it relies on **structural sharing**: only the outer array and the single edited item receive fresh references, while unchanged items are safely reused by reference. That enables O(1) reference equality checks (`prevCart !== nextCart`) with negligible memory overhead.

For module architecture, organize ESM files by **domain capability** (`cart-actions.js`, `pricing.js`, `validators.js`) using focused files and named exports. An 80-line stateless domain module is far easier to unit-test, reason about, and tree-shake than a 1,500-line catch-all `utils.js`.

## Checklist

- [ ] Adding, removing, and updating items always return a fresh array without calling `push`, `splice`, or mutating `sort`.
- [ ] Updating an object inside an array allocates a fresh object (`{ ...item, ... }`) instead of editing properties in place.
- [ ] Code is split into focused ESM modules (`import` / `export`) with zero exported mutable globals.
- [ ] Domain functions use named exports and maintain an acyclic dependency graph.
- [ ] You verified in tests that the original input array and its objects remain identical after each update.

:::callout[Key takeaway]{type="key"}
Pairing **pure ESM modules** with **immutable updates** (`spread`, `map`, `filter`, `flatMap`) delivers predictable state transitions, reliable UI updates, and zero hidden cross-module side effects.
:::
