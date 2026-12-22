---
title: Generic functions with keyof constraints
slug: generics
objective: Write generic functions with keyof constraints to transform collections while preserving type safety.
minutes: 55
---

## Real-world situation

In your company's analytics dashboard you need to group lists of records by different fields: support tickets by `priority`, orders by `region`, customers by `plan`, and audits by `score`. The existing repo contains four nearly identical helpers (`groupTicketsByPriority`, `groupOrdersByRegion`, …) alongside a shared utility typed with `items: any[], key: string`. Passing a misspelled `'regin'` compiles without complaint and silently buckets every order under `"undefined"`.

The idiomatic TypeScript solution is a **single generic function constrained with `K extends keyof T`**: reusable for every entity across the codebase while catching mistyped property names at compile time.

## The concept

A **generic type parameter (`<T>`)** acts like a variable for types: instead of hardcoding `Order`, `Ticket`, or `User`, the function captures the exact type supplied by the caller and carries it intact into the return type.

Unconstrained `<T>` could be anything (`number`, `null`, an object), so TypeScript forbids assuming properties on it. You add precision using **`extends`** constraints:

- **`<T extends { id: string }>`:** accepts any object that includes at least `id: string`, preserving all of its additional properties in the return value.
- **`<T, K extends keyof T>`:** enforces that `key: K` **must be a real property key of `T`**. If `T` is `{ team: string; city: string; score: number }`, then `keyof T` resolves to `'team' | 'city' | 'score'`, and passing `'tean'` fails compilation immediately with a precise error.

Compare this against `any` and `unknown`:
- With `items: unknown[]`, the caller loses item types on the returned structure.
- With `groupBy<T, K extends keyof T>(items: T[], key: K): Record<string, T[]>`, passing `Order[]` and `'region'` automatically infers `Record<string, Order[]>` without writing `<Order, 'region'>` at every call site, because TypeScript **infers generic arguments** directly from the values you pass.

## Worked example

Let's implement `groupBy<T, K extends keyof T>` while preserving original item order inside each bucket and converting property values safely to string keys via `String(item[key])`:

```ts
export function groupBy<T, K extends keyof T>(
  items: readonly T[],
  key: K,
): Record<string, T[]> {
  const groups: Record<string, T[]> = {};

  for (const item of items) {
    const groupKey = String(item[key]);
    const bucket = groups[groupKey];

    if (bucket) {
      bucket.push(item);
    } else {
      groups[groupKey] = [item];
    }
  }

  return groups;
}

const orders = [
  { id: 1, region: 'north', total: 120 },
  { id: 2, region: 'south', total: 80 },
  { id: 3, region: 'north', total: 50 },
];

// TypeScript infers T = { id: number; region: string; total: number } and K = 'region'
const byRegion = groupBy(orders, 'region');
// Return type: Record<string, { id: number; region: string; total: number }[]>

// Immediate compile-time error if you mistype the key:
// groupBy(orders, 'regin'); // Argument of type '"regin"' is not assignable...
```

Notice two production-grade touches: accepting `readonly T[]` supports both mutable `T[]` and `readonly T[]` arrays (such as `as const` tuples or read-only props) with zero extra copying, and checking `if (bucket)` stays completely compatible with `noUncheckedIndexedAccess: true`. Meanwhile, calling `String(item[key])` ensures numeric or boolean properties serialize cleanly into plain object keys without breaking runtime grouping behavior.

## Common mistakes and antipatterns

| Mistake | How to spot it | How to fix it |
| --- | --- | --- |
| Adding a generic `<T>` that appears only once in the signature (`function log<T>(x: T): void`) | The type parameter connects nothing across inputs and outputs | Drop the pointless generic and use `unknown` or a concrete type |
| Typing the property name as `key: string` instead of `K extends keyof T` | Passing `'usreId'` compiles cleanly and dumps everything under `"undefined"` | Constrain the key with `K extends keyof T` so typos fail at compile time |
| Writing `<T extends any>` thinking it adds flexibility | Disables meaningful constraints and adds zero value | Use unconstrained `<T>` or constrain to the minimal contract (`T extends object`) |
| Calling `groups[k].push(item)` directly under `noUncheckedIndexedAccess` | Compiler rejects indexing because `groups[k]` may be `undefined` | Guard explicitly with `if (bucket) bucket.push(item); else groups[k] = [item];` |
| Cloning `{ ...acc, [k]: [...(acc[k] ?? []), item] }` inside `reduce` on every item | Degrades grouping from `O(n)` to `O(n²)` on large lists | Use a clean `for...of` loop filling a fresh local `groups` object in linear `O(n)` time |

## Professional judgment

Apply the **golden rule of generics** before introducing `<T>`: a type parameter earns its keep only when it **links at least two positions** in a signature (such as input `T[]` to output `Record<string, T[]>`, or `items: T[]` to `key: K extends keyof T`). If a generic shows up in only one spot, remove it.

Note also that modern JavaScript (ES2024 / Node.js 21+) ships `Object.groupBy(items, callback)` natively; even so, mastering `<T, K extends keyof T>` remains essential across everyday typed utilities such as `indexBy`, `sortBy`, `pluck`, typed data-grid column definitions, and query builders. Keeping constraints minimal—constraining only what the body genuinely reads—ensures your generic helpers stay reusable across both domain entities and plain DTOs.

## Checklist

- [ ] The generic `<T>` links input types to return types or to a constrained key `K extends keyof T`.
- [ ] Callers do not have to pass `<Type>` manually; TypeScript infers `T` and `K` cleanly.
- [ ] Passing a non-existent key on `T` produces an immediate compile-time error.
- [ ] Empty arrays, numeric key values (`String(item[key])`), and original item order are handled properly.
- [ ] Grouping runs in linear `O(n)` time without mutating the caller's `items` array.

:::callout[Key takeaway]{type="key"}
Generics with constraints (`<T, K extends keyof T>`) let you write **one reusable utility** that preserves exact entity types end-to-end and catches misspelled property keys before code ever runs.
:::
