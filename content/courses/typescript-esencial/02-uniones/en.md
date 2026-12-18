---
title: Discriminated unions and narrowing
slug: discriminated-unions
objective: Model data variants with a discriminated union and write a function that handles each case with switch and narrowing.
minutes: 50
---

## One value, several possible shapes

A **union** (`|`) says a value can be one of several types:

```ts
type Id = number | string;
type Status = 'pending' | 'paid' | 'cancelled';  // union of literals
```

A union of literals is far safer than any `string`: typing `'piad'` is a compile error, not a silent bug.

## Discriminated unions

When each variant carries **different data**, you add a common property with a literal value —the **discriminant**— that says which one it is:

```ts
type Shape =
  | { kind: 'circle'; radius: number }
  | { kind: 'rect'; width: number; height: number }
  | { kind: 'triangle'; base: number; height: number };
```

This makes it impossible to create a circle without a radius or a rectangle with a radius: the type describes exactly which combinations are valid.

## Narrowing: TypeScript follows your logic

When you check the discriminant, TypeScript **narrows** the type inside each branch:

```ts
function area(s: Shape): number {
  switch (s.kind) {
    case 'circle':
      return Math.PI * s.radius ** 2;   // here s is the circle
    case 'rect':
      return s.width * s.height;        // here s is the rectangle
    case 'triangle':
      return (s.base * s.height) / 2;
  }
}
```

Inside `case 'circle'`, writing `s.width` is an error: the compiler knows a circle has no width. Narrowing also works with `typeof x === 'string'`, `Array.isArray(x)`, `'field' in x` and `instanceof`.

## Exhaustiveness: don't forget a case

If tomorrow someone adds `{ kind: 'square'; side: number }`, how do you find out that `area` does not handle it? With the `never` type:

```ts
default: {
  const impossible: never = s;   // ✗ if any case is left unhandled
  throw new Error(`Unknown shape: ${JSON.stringify(impossible)}`);
}
```

## The everyday case: the state of a request

A screen that loads data is often modeled with loose flags: `loading: boolean`, `error?: string`, `data?: Order[]`. That allows absurd combinations, like `loading: true` **and** an error at the same time. With a discriminated union only the real states exist:

```ts
type Load<T> =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: T };

function heading(l: Load<Order[]>): string {
  switch (l.status) {
    case 'loading': return 'Loading…';
    case 'error':   return `Could not load: ${l.message}`;
    case 'ready':   return `${l.data.length} orders`;   // data only exists here
  }
}
```

You cannot read `data` without first checking that the status is `'ready'`: the slip that causes "Cannot read properties of undefined" in JavaScript is a compile error here.

:::callout[Make impossible states unrepresentable]{type="key"}
Instead of one object with many optional properties (`radius?`, `width?`, `side?`…), model each variant separately. The compiler will do the rest.
:::

In the practice you will implement `area` for three shapes and round to 2 decimals. The tests use random shapes of all three kinds.
