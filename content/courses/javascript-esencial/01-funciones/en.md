---
title: Pure functions, defaults, and boundaries
slug: functions
objective: Write pure JavaScript functions with default parameters, boundary checks, and predictable rounding.
minutes: 50
---

## Real-world situation

You work on the checkout team of an online retailer handling 60,000 orders a month. On Monday morning, support escalates two costly bugs in the promotion calculator: a misconfigured `120%` coupon generated negative invoice totals (`-20.00`), and a `19.99` item with a `15%` discount was saved to the database as `16.991499999999998`, causing the payment gateway to reject the charge.

Opening the file reveals an even deeper issue: the function mutates a module-level `lastTotal` variable on every call, making parallel unit tests flake unpredictably. Your task is to rewrite that business rule as a **pure function** with explicit defaults, strict boundary clamping, and deterministic rounding.

## The concept

In modern JavaScript (ES2025/ES2026), a **function** is the primary building block for reusable business logic. A function is **pure** when it obeys two strict rules:

1. **Determinism:** given the exact same arguments, it **always** produces the exact same return value—never reading mutable globals, system clocks, or random generators.
2. **No side effects:** it never mutates outer state, never mutates incoming arguments, and performs no hidden network or disk I/O.

Production-ready functions rely on three native JavaScript safeguards:

- **Default parameters:** writing `function applyDiscount(price, percent = 0)` prevents `NaN` when callers omit optional inputs while preserving explicit `0` values.
- **Guard clauses and clamping:** check boundary conditions early (`price <= 0`, percentages below `0` or above `100`) so invalid inputs never propagate corrupt numbers downstream.
- **Explicit numeric rounding:** JavaScript numbers use IEEE 754 double-precision floating point, where `0.1 + 0.2 === 0.30000000000000004`. Scaling and rounding with `Math.round(value * 100) / 100` (or computing directly in integer cents) guarantees clean two-decimal numbers.

As for syntax, **function declarations** (`function compute(...) {}`) are hoisted and produce clear stack-trace names, whereas **arrow functions** (`const compute = (a, b) => a + b`) shine for concise callbacks and lexically inherit `this`.

## Worked example

Let's design a pure pricing function that applies a percentage discount while enforcing every boundary contract cleanly:

```js
/**
 * Computes the final price after a discount percentage clamped to [0, 100].
 * Always returns a number rounded to 2 decimal places and never below 0.
 */
function applyDiscount(price, percent = 0) {
  if (price <= 0) {
    return 0;
  }

  const clampedPercent = Math.min(100, Math.max(0, percent));
  const rawTotal = price * (1 - clampedPercent / 100);
  return Math.round(rawTotal * 100) / 100;
}

applyDiscount(100, 20);    // 80
applyDiscount(19.99, 15);  // 16.99 (not 16.9915)
applyDiscount(50, 120);    // 0 (clamped to 100%)
applyDiscount(-10, 20);    // 0 (guarded invalid price)
applyDiscount(59.99);      // 59.99 (percent defaults to 0)
```

Notice how each line neutralizes a concrete production failure mode:

1. The early guard `if (price <= 0) return 0` stops zero or negative prices before arithmetic runs.
2. `Math.min(100, Math.max(0, percent))` ensures a negative percentage never inflates a price and a discount above 100% never produces a negative bill.
3. `Math.round(rawTotal * 100) / 100` returns a genuine `number`—not a string like `.toFixed(2)`—ready for further math or JSON serialization.
4. Defaulting `percent = 0` in the signature ensures calling `applyDiscount(59.99)` without a coupon still produces a valid total instead of `NaN`, while explicit `0` arguments never get clobbered by falsy checks.

## Common mistakes and antipatterns

| Mistake | How to spot it | How to fix it |
| --- | --- | --- |
| Returning `total.toFixed(2)` expecting a numeric result | Adding two prices yields `'16.9910.00'` (string concatenation) instead of `26.99` | Use `Math.round(total * 100) / 100` to keep type `number`, reserving `.toFixed()` strictly for UI display |
| Using `percent \|\| 10` for fallback defaults | Passing `0` (falsy) silently turns a 0% discount into 10% | Use default parameters (`percent = 10`) or nullish coalescing (`??`) |
| Forgetting `return` inside a braced arrow function `() => { a + b }` | Every test receives `undefined` without throwing an error | Add an explicit `return` inside `{ ... }` or use a single-expression body `() => a + b` |
| Reading or mutating module-level globals during calculations | Tests pass in isolation yet fail randomly when reordered | Pass every input explicitly as a parameter and return a fresh value |
| Assuming callers will always send in-range numbers | Coupons over 100% or negative prices slip into billing records | Add explicit guard clauses and clamp numeric ranges with `Math.min` and `Math.max` |

## Professional judgment

Keep **core business rules in pure functions** completely decoupled from UI rendering, databases, and HTTP calls. That separation lets your team test hundreds of edge cases in milliseconds with zero mocks or test containers, and makes refactoring safe months later.

Avoid signatures with four or five positional boolean arguments (`calculate(100, 20, true, false, true)`); once a function needs more than three inputs, group optional settings into a named options object with defaults (`calculate(100, { percent: 20, includeTax: true })`). Finally, pick crisp verb-based names (`applyDiscount`, `calculateTax`, `isEligible`) so callers immediately know what the function computes without reading its body.

## Checklist

- [ ] The function returns identical outputs for identical inputs without touching external state.
- [ ] Optional arguments use default parameters (or `??`) instead of `||` so `0` is preserved.
- [ ] Boundary values (zero, negatives, upper caps) are explicitly guarded or clamped.
- [ ] Monetary or decimal math rounds with `Math.round(x * 100) / 100` and returns a `number`.
- [ ] Each function has one clear responsibility verified with normal and edge-case tests.

:::callout[Key takeaway]{type="key"}
A production-grade business function is **pure, predictable, and defensive**: it guards its boundaries, returns the exact data type it promises, and never relies on or mutates hidden outer state.
:::
