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

TypeScript ships ready-made generics to transform types: `Partial<T>` (everything optional), `Required<T>`, `Pick<T, 'id' | 'name'>`, `Omit<T, 'password'>`, `Readonly<T>` and `Record<K, V>` for dictionaries.

:::callout[Generics in moderation]{type="tip"}
If a type parameter appears only once in the signature, you probably do not need it. A generic is worth it when it **connects** the input with the output.
:::

In the practice you will write `groupBy`, which groups any list of objects by the property you choose.
