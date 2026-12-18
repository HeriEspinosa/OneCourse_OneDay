---
title: Generics
slug: generics
objective: Write a generic function with a keyof constraint that groups any list of objects by one of its properties.
minutes: 50
---

## The problem: functions that work for everything… and lose the types

Imagine a function that returns the first element of a list. With `any` it works with any list, but the result has no type and the errors come back:

```ts
function first(list: any[]): any { return list[0]; }
const f = first([1, 2, 3]);  // any: TypeScript no longer protects you
```

## A generic is a type with a parameter

A **generic** is a type variable, `T` by convention, that is fixed when the function is used:

```ts
function first<T>(list: T[]): T | undefined {
  return list[0];
}

first([1, 2, 3]);        // number | undefined
first(['a', 'b']);       // string | undefined
```

Nobody wrote `<number>`: TypeScript **infers** it from the arguments. You already use generics every day: `Array<T>`, `Promise<T>`, `Map<K, V>`.

## Constraints with extends and keyof

Sometimes `T` cannot be just anything. `extends` imposes a **constraint**:

```ts
function longest<T extends { length: number }>(a: T, b: T): T {
  return a.length >= b.length ? a : b;
}
```

`keyof T` is the union of the keys of `T`. Combined with a second type parameter, it lets you receive **the name of a property** safely:

```ts
function values<T, K extends keyof T>(items: T[], key: K): T[K][] {
  return items.map((item) => item[key]);
}

values([{ id: 1, name: 'Ana' }], 'name');   // string[]
values([{ id: 1, name: 'Ana' }], 'email');  // ✗ "email" is not a key
```

`T[K]` is an **indexed access type**: the type of property `K` inside `T`.

## Utility types

TypeScript ships ready-made generics to **derive** new types from an existing one, instead of copying them by hand:

| Utility | Result | Typical use |
|---|---|---|
| `Partial<T>` | Every property optional | Data from an edit form |
| `Pick<T, 'id' \| 'name'>` | Only those properties | A summary view |
| `Omit<T, 'password'>` | Everything except those | What your API returns |
| `Readonly<T>` | Nothing can be reassigned | Configuration |
| `Record<K, V>` | Dictionary from keys `K` to values `V` | Totals per category |

A real example from a single source type:

```ts
interface User { id: number; name: string; email: string; password: string }

type PublicUser = Omit<User, 'password'>;                // never leaves the API
type UserChanges = Partial<Pick<User, 'name' | 'email'>>;
type CountByRole = Record<'admin' | 'editor' | 'reader', number>;

function update(id: number, changes: UserChanges) { /* … */ }
update(7, { email: 'ana@mail.com' });   // ✓ only what changes
update(7, { password: '1234' });        // ✗ not allowed
```

If `User` gains a field tomorrow, the derived types update themselves.

:::callout[Typical mistakes]{type="warning"}
- Falling back to `any` when a generic "gets complicated": you lose exactly the protection you wanted.
- Writing `<T>` and using `T` only in the result: the caller can pick any type and TypeScript does not check it.
- Copying nearly identical interfaces instead of deriving them with `Pick` or `Omit`: they drift apart.
:::

:::callout[Generics in moderation]{type="tip"}
If a type parameter appears only once in the signature, you probably do not need it. A generic is worth it when it **connects** the input with the output.
:::

In the practice you will write `groupBy`, which groups any list of objects by the property you choose.
