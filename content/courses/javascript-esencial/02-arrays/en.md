---
title: Transforming lists with filter, map, and reduce
slug: arrays
objective: Transform and aggregate lists using filter, map, and reduce without mutating the source array.
minutes: 50
---

## Real-world situation

You work on the operations analytics team at a logistics platform. Every hour a feed delivers thousands of integer sensor readings and shipment adjustments. Existing code relies on nested `for` loops with mutable accumulators (`let i = 0; let total = 0;`) and calls `.push()` and `.sort()` directly on arrays passed in from other modules. The result: subtle dashboard bugs where sorting a list for a top-5 widget silently scrambled the chronological order of the chart right next to it.

To process data collections declaratively, readably, and without accidental mutations, modern JavaScript relies on composing **`filter`**, **`map`**, and **`reduce`** (paired with ES2023+ non-mutating methods such as `toSorted` and `toReversed`).

## The concept

Think of array pipelines as an **immutable assembly line**: the source array stays untouched while each stage returns a fresh value. The three core methods answer three distinct questions:

1. **`filter(predicate)` — Which items stay?**
   Returns a **new array** (same length or shorter) holding only elements for which the predicate returns `true`. Example: keeping paid invoices or even integers (`n % 2 === 0`).
2. **`map(transform)` — What does each item become?**
   Returns a **new array of the exact same length**, transforming items one-to-one. Example: converting USD prices to EUR or extracting the `amount` field from every order.
3. **`reduce(reducer, initialValue)` — How do we collapse the list into one result?**
   Walks the list accumulating a single output (a sum, a lookup object, or a new collection) starting from an **explicit initial value** (`0` for sums, `{}` for maps).

Watch one classic JavaScript detail with the remainder operator `%`: it preserves the dividend's sign. That means `-4 % 2 === -0` (which strictly equals `0`: `-0 === 0` is `true`), whereas `-3 % 2 === -1` (not `1`!). Always test even numbers with **`n % 2 === 0`**—never `n % 2 !== 1`, which misclassifies negative odd integers as even.

## Worked example

Suppose an inventory audit feed delivers integer stock adjustments and you need the total of all even adjustments—including negative corrections—without mutating the input array:

```js
const adjustments = [12, -3, -4, 7, 0, 8, -5];

// Step 1: keep only even integers (handles positives, zero, and negatives)
const evenAdjustments = adjustments.filter((n) => n % 2 === 0);
// [12, -4, 0, 8]

// Step 2: accumulate the sum starting ALWAYS from explicit initial value 0
const totalEven = evenAdjustments.reduce((sum, n) => sum + n, 0);
// 16

// In production, chain them into a clean, self-documenting pipeline:
function sumEven(numbers) {
  return numbers
    .filter((n) => n % 2 === 0)
    .reduce((sum, n) => sum + n, 0);
}

sumEven([]);              // 0 (protected by reduce's initial value 0)
sumEven([-2, -3, -4]);    // -6
sumEven([1, 3, 5]);       // 0
```

Notice how critical the initial value `0` in `reduce((sum, n) => sum + n, 0)` is: when `numbers` arrives empty (`[]`) or when `filter` drops every item (`[1, 3, 5]`), `reduce` cleanly returns `0` instead of crashing with `TypeError: Reduce of empty array with no initial value`. Equally important, the original `adjustments` array remains completely untouched, so any downstream chart or audit log reading the same reference sees the exact values sent by the server.

## Common mistakes and antipatterns

| Mistake | How to spot it | How to fix it |
| --- | --- | --- |
| Omitting the initial value in `reduce` | Function works on populated lists but throws `TypeError` on `[]` | Always supply the second argument to `reduce` (`0`, `{}`, `[]`) |
| Checking evenness with `n % 2 !== 1` or oddness with `n % 2 === 1` | Negative odd numbers (`-3 % 2 === -1`) slip through as even | Check evens with `n % 2 === 0` and odds with `n % 2 !== 0` |
| Using `map` purely for side effects (logging or API calls) | Creates an unused array of `undefined` entries | Use `forEach` or `for...of` for side effects; reserve `map` for producing a transformed array |
| Calling `.sort()` or `.reverse()` directly on an argument array | Unrelated UI components sharing the reference suddenly display reordered items | Use `.toSorted(...)` / `.toReversed()` (ES2023+) or copy first via `[...arr].sort(...)` |
| Forgetting `return` inside a braced callback for `filter`, `map`, or `reduce` | `filter` returns `[]` and `reduce` yields `NaN` | Return explicitly inside `{ ... }` or use a single-expression arrow body |

## Professional judgment

Pick the array method that **declares your intent at first glance**: `filter` to narrow, `map` to project, `reduce` to summarize, `some`/`every` for boolean checks, and `find` to stop at the first match instead of filtering an entire collection needlessly.

When should you **avoid** chaining three or four array passes? Only on hot paths processing hundreds of thousands of rows per tick where allocating multiple intermediate arrays creates memory pressure—there a single `reduce` or clean `for...of` loop avoids extra allocations. For the other 95% of application code (dozens to thousands of records), `filter` + `map` + `reduce` wins hands down on readability and defect prevention.

## Checklist

- [ ] You chose the right method for the intent (`filter`, `map`, `reduce`, `find`, `some`).
- [ ] Every `reduce` call includes an explicit initial value so empty arrays never throw.
- [ ] Parity and numeric checks handle negative numbers (`-3 % 2 === -1`) and `0` correctly.
- [ ] No operation mutates the incoming array parameter (using `toSorted` or shallow copies when sorting).
- [ ] Edge cases are tested: empty arrays, single-item arrays, negative integers, and zero matches.

:::callout[Key takeaway]{type="key"}
`filter` narrows, `map` transforms one-to-one, and `reduce` folds into a single value—chaining them with an explicit initial value keeps source data immutable and business pipelines crystal clear.
:::
