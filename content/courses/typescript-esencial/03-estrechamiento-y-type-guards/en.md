---
title: Narrowing and custom type guards on unknown
slug: narrowing-type-guards
objective: Validate untrusted unknown payloads using custom TypeScript type guards without unsafe type assertions.
minutes: 55
---

## Real-world situation

You are integrating an external billing provider that delivers JSON batches containing an `items` array. The docs promise every record looks like `{ id: string, total: number }`, yet in production the feed occasionally slips in corrupted entries: `null` items, stringified totals (`"49.90"`), negative numbers, or blank `id` strings.

A teammate tried fixing the compiler error by writing `const invoices = JSON.parse(body) as Invoice[]`. The build passed immediately, and production crashed an hour later calling `.toFixed(2)` on `"49.90"` and `null`. A type assertion (`as`) only silences the compiler without emitting a single line of runtime validation. The professional approach starts from **`unknown`** and narrows safely with **custom type guards (`value is T`)**.

## The concept

**Type narrowing** is how TypeScript refines a broad type into a specific one inside control-flow branches by analyzing real JavaScript runtime checks:

- `typeof x === 'string'` narrows primitives (`string`, `number`, `boolean`, `bigint`, `symbol`, `undefined`, `function`).
- `Array.isArray(x)` separates arrays from plain objects.
- `x instanceof Error` checks class instances.
- `'total' in x` verifies that a property exists on a non-null object.

When you need to validate a structured object entering as `unknown`—and reuse that check across handlers or inside `array.filter(...)`—you write a **custom type guard** (a *type predicate*):

```ts
function isInvoice(value: unknown): value is Invoice { ... }
```

The return annotation **`value is Invoice`** tells the compiler: "whenever this function returns `true` at runtime, treat `value` as a verified `Invoice` inside that branch (or inside the array returned by `.filter(isInvoice)`)." While TypeScript 5.5+ can automatically infer simple predicates in inline `.filter()` callbacks, writing explicit named type guards for multi-rule domain contracts remains clearer, reusable, and far easier to audit.

## Worked example

Here is how you validate a mixed `unknown[]` batch using a pure custom type guard with zero `as` assertions and zero `any`:

```ts
export interface Invoice {
  id: string;
  total: number;
}

/**
 * Runtime type guard: verifies structure, types, and domain bounds
 * without using `as` or `any`.
 */
export function isInvoice(value: unknown): value is Invoice {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }

  if (!('id' in value) || !('total' in value)) {
    return false;
  }

  const { id, total } = value;
  const hasValidId = typeof id === 'string' && id.trim().length > 0;
  const hasValidTotal =
    typeof total === 'number' && Number.isFinite(total) && total > 0;

  return hasValidId && hasValidTotal;
}

export function extractValidInvoices(rawItems: unknown[]): Invoice[] {
  return rawItems
    .filter(isInvoice)
    .map((invoice) => ({
      id: invoice.id.trim(),
      total: invoice.total,
    }));
}

const batch: unknown[] = [
  { id: ' INV-10 ', total: 120.5 },
  null,
  { id: 'INV-11', total: '50' },
  { id: '   ', total: 30 },
  { id: 'INV-12', total: -5 },
];

extractValidInvoices(batch);
// [{ id: 'INV-10', total: 120.5 }]
```

Notice how `if (!('id' in value) || !('total' in value))` lets TypeScript automatically narrow `value` to an object bearing `id: unknown` and `total: unknown` (a capability introduced in TypeScript 4.9+), letting you destructure `const { id, total } = value` cleanly **without a single `as Record<string, unknown>` cast**. Chaining `.filter(isInvoice)` then narrows the entire array from `unknown[]` to `Invoice[]`, guaranteeing that every downstream `.map()` call receives strictly validated records.

## Common mistakes and antipatterns

| Mistake | How to spot it | How to fix it |
| --- | --- | --- |
| Writing `data as Invoice` on `fetch` or `JSON.parse` output | Code compiles cleanly yet crashes with `TypeError` when a field is missing or mistyped | Accept external data as `unknown` and validate it via a type guard (`value is Invoice`) or Zod schema |
| Writing a type guard returning `value is Invoice` that only checks `typeof value === 'object'` | Compiler trusts your incomplete predicate and admits `null` or `{ id: 123 }` | Check **every** required field, its exact runtime type, and domain invariants (`Number.isFinite`, `> 0`) |
| Skipping `value !== null` and `!Array.isArray(value)` before `'id' in value` | Evaluating `'id' in null` throws a runtime `TypeError` | Always guard `typeof value !== 'object' || value === null || Array.isArray(value)` before using `in` |
| Casting `value as Record<string, unknown>` when `'prop' in value` suffices | Introduces unnecessary assertions flagged by strict lint rules | Use the `in` operator after checking non-null object; TypeScript narrows properties automatically |
| Duplicating ad-hoc validation checks across five API handlers | Endpoints drift apart (one accepts `total: 0`, another rejects it) | Centralize the type guard (or Zod schema) in one shared contracts module |

## Professional judgment

A custom type guard `value is T` is only as trustworthy as the checks inside its body: **TypeScript takes your predicate at its word** and cannot verify whether you forgot a field. Always back boundary type guards with unit tests exercising hostile inputs (`null`, arrays, numeric strings, `NaN`, blank strings).

When should you write manual type guards versus adopting a schema library like **Zod**? For small contracts, zero-dependency libraries, or lightweight utilities, a 15-line type guard is fast, transparent, and self-contained. When your app validates dozens of API endpoints, nested forms, and detailed error messages, Zod (or Valibot) gives you both runtime parsing and static types from one single source of truth (`z.infer<typeof Schema>`).

## Checklist

- [ ] Removed `as T` assertions on untrusted external payloads (`fetch`, `JSON.parse`, `localStorage`).
- [ ] Every object type guard begins by rejecting `typeof value !== 'object' || value === null || Array.isArray(value)`.
- [ ] Required keys are checked via `'prop' in value` alongside exact runtime types and domain limits.
- [ ] The signature declares an explicit `value is Type` predicate so `.filter(isType)` yields `Type[]`.
- [ ] Unit tests cover both valid records and malformed inputs (`null`, arrays, wrong types, non-positive numbers).

:::callout[Key takeaway]{type="key"}
An `as` assertion only silences the compiler; a **custom type guard (`value is T`)** verifies real runtime data and gives TypeScript sound proof to narrow `unknown` safely.
:::
