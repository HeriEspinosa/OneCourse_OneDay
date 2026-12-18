---
title: Types and inference
slug: types-and-inference
objective: Identify which code compiles in TypeScript and predict the type the compiler infers in common declarations.
minutes: 40
---

## JavaScript with a built-in reviewer

**TypeScript** is JavaScript with **static types**: you describe the shape of your data and the compiler checks, before running anything, that the code uses it correctly. When compiling, types **are erased** and plain JavaScript remains. That is why types validate nothing at runtime: if data comes from an API, you must validate it separately (for example, with Zod).

```ts
function total(price: number, quantity: number): number {
  return price * quantity;
}

total(10, 3);      // ✓
total('10', 3);    // ✗ Argument of type 'string' is not assignable to parameter of type 'number'.
```

The error shows up in the editor while you type, not in production.

## Inference: do not write the obvious

TypeScript **deduces** types when it can. Annotate function parameters and let it infer the rest:

```ts
let counter = 0;           // number
const status = 'active';   // literal type "active": a const never changes
const prices = [10, 20];   // number[]
const double = (n: number) => n * 2;  // returns number
```

With `let`, the type is **widened** to `string` or `number` because the variable can change. With `const`, it stays at the literal value.

## Everyday types

- Primitives: `string`, `number`, `boolean`, `null`, `undefined`.
- Arrays: `string[]` or `Array<string>`.
- Objects: `{ id: number; name: string; email?: string }`. The `?` marks an **optional** property: its type is `string | undefined`.
- Aliases: `type User = { id: number; name: string }` or `interface User { … }`.

## any versus unknown

`any` **turns off** the reviewer: anything goes and errors come back in production. `unknown` means "I don't know what this is" but **forces** you to check before using it:

```ts
const data: unknown = JSON.parse(text);
data.toUpperCase();                 // ✗ 'data' is of type 'unknown'.
if (typeof data === 'string') data.toUpperCase();  // ✓
```

:::callout[Strict mode is on by default]{type="key"}
`"strict": true` enables, among others, `strictNullChecks` (you cannot use something that might be `null` without checking) and `noImplicitAny`. Since **TypeScript 6.0** (March 2026) it is the default; in an older project, check that nobody turned it off in `tsconfig.json`.
:::

:::callout[TypeScript 7: same language, new compiler]{type="info"}
**TypeScript 7.0** (July 2026) rewrote the compiler in Go: it type-checks about 10 times faster and installs the same way (`npm install -D typescript`, command `tsc`). The type rules are the same as in 6.0, so everything you learn here applies unchanged.
:::

In the practice you will decide which snippets compile and which type TypeScript infers. Questions change on every attempt.
