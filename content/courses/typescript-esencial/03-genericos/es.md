---
title: Genéricos
slug: genericos
objective: Escribir una función genérica con restricción keyof que agrupe cualquier lista de objetos por una de sus propiedades.
minutes: 50
---

## El problema: funciones que sirven para todo… y pierden los tipos

Imagina una función que devuelve el primer elemento de una lista. Con `any` funciona con cualquier lista, pero el resultado ya no tiene tipo y los errores vuelven:

```ts
function primero(lista: any[]): any { return lista[0]; }
const p = primero([1, 2, 3]);  // any: TypeScript ya no te protege
```

## Un genérico es un tipo con parámetro

Un **genérico** es una variable de tipo, por convención `T`, que se fija al usar la función:

```ts
function primero<T>(lista: T[]): T | undefined {
  return lista[0];
}

primero([1, 2, 3]);        // number | undefined
primero(['a', 'b']);       // string | undefined
```

Nadie escribió `<number>`: TypeScript lo **infiere** de los argumentos. Ya usas genéricos todos los días: `Array<T>`, `Promise<T>`, `Map<K, V>`.

## Restricciones con extends y keyof

A veces `T` no puede ser cualquier cosa. `extends` impone una **restricción**:

```ts
function masLargo<T extends { length: number }>(a: T, b: T): T {
  return a.length >= b.length ? a : b;
}
```

`keyof T` es la unión de las claves de `T`. Combinado con un segundo parámetro de tipo, permite recibir **el nombre de una propiedad** con seguridad:

```ts
function valores<T, K extends keyof T>(items: T[], clave: K): T[K][] {
  return items.map((item) => item[clave]);
}

valores([{ id: 1, nombre: 'Ana' }], 'nombre');  // string[]
valores([{ id: 1, nombre: 'Ana' }], 'email');   // ✗ "email" no es una clave
```

`T[K]` es un **tipo indexado**: el tipo de la propiedad `K` dentro de `T`.

## Tipos utilitarios

TypeScript incluye genéricos listos para transformar tipos: `Partial<T>` (todo opcional), `Required<T>`, `Pick<T, 'id' | 'nombre'>`, `Omit<T, 'password'>`, `Readonly<T>` y `Record<K, V>` para diccionarios.

:::callout[Genéricos con medida]{type="tip"}
Si un parámetro de tipo aparece una sola vez en la firma, probablemente no lo necesitas. Un genérico vale la pena cuando **conecta** la entrada con la salida.
:::

En la práctica escribirás `groupBy`, que agrupa cualquier lista de objetos por la propiedad que elijas.
