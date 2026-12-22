---
title: Funciones genéricas con restricciones keyof
slug: genericos
objective: Escribir funciones genéricas con restricciones keyof para transformar colecciones conservando tipos.
minutes: 55
---

## Situación real

En el panel de analítica de tu empresa necesitas agrupar listas de objetos por distintas columnas: tickets por `priority`, pedidos por `region`, clientes por `plan` y métricas por `score`. El repositorio actual tiene cuatro funciones casi idénticas (`groupTicketsByPriority`, `groupOrdersByRegion`, …) y un intento de utilitario compartido tipado con `items: any[], key: string`: al pasarle `'regin'` con una letra de menos, compila sin errores y agrupa todos los pedidos bajo la clave `"undefined"`.

La solución idiomática de TypeScript es escribir **una sola función genérica con restricción `K extends keyof T`**: reutilizable para cualquier entidad del sistema y validada en tiempo de compilación contra errores tipográficos en el nombre de la clave.

## El concepto

Un **genérico (`<T>`)** es un parámetro de tipo: en lugar de fijar de antemano si una función trabaja con `Order`, `Ticket` o `User`, captura el tipo exacto que pasa el llamador y lo preserva hasta el valor de retorno.

Sin restricciones, `<T>` podría ser cualquier tipo (un número, `null`, un objeto), así que TypeScript no te deja asumir propiedades sobre él. Para restringirlo se usa **`extends`**:

- **`<T extends { id: string }>`:** acepta cualquier objeto que tenga al menos `id: string`, conservando intactas todas sus demás propiedades en el retorno.
- **`<T, K extends keyof T>`:** declara que el segundo parámetro `key: K` **solo puede ser una de las claves reales de `T`**. Si `T` es `{ team: string; city: string; score: number }`, entonces `keyof T` es `'team' | 'city' | 'score'`: pasar `'tean'` falla inmediatamente al compilar con un mensaje exacto.

Fíjate en la diferencia clave frente a `any` o `unknown`:
- Con `items: unknown[]`, pierdes la forma de los elementos al recibir el resultado.
- Con `groupBy<T, K extends keyof T>(items: T[], key: K): Record<string, T[]>`, si pasas `Order[]` y `'region'`, el compilador sabe automáticamente que el resultado es `Record<string, Order[]>` sin que tengas que escribir `<Order, 'region'>` manualmente en cada llamada, porque TypeScript **infiere los argumentos genéricos** a partir de los valores pasados.

## Ejemplo trabajado

Implementemos `groupBy<T, K extends keyof T>` preservando el orden original de inserción dentro de cada grupo y convirtiendo el valor de la propiedad a clave de texto con `String(item[key])`:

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

// TypeScript infiere T = { id: number; region: string; total: number } y K = 'region'
const byRegion = groupBy(orders, 'region');
// Tipo resultante: Record<string, { id: number; region: string; total: number }[]>

// Error de compilación inmediato si te equivocas al escribir la clave:
// groupBy(orders, 'regin'); // Argument of type '"regin"' is not assignable...
```

Observa dos detalles de producción: aceptar `readonly T[]` hace que la función admita tanto arrays mutables `T[]` como `readonly T[]` (tuplas `as const`, props inmutables) sin obligar a clonar nada, y comprobar `if (bucket)` evita cualquier riesgo con `noUncheckedIndexedAccess: true` al acceder a `groups[groupKey]`.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
| --- | --- | --- |
| Declarar un genérico `<T>` que solo aparece una vez en toda la firma (`function log<T>(x: T): void`) | El parámetro de tipo no relaciona entradas con salidas ni dos argumentos entre sí | Elimina el genérico innecesario y usa `unknown` o el tipo concreto |
| Tipar la clave como `key: string` en vez de `K extends keyof T` | Pasar `'usreId'` con typo compila y genera un grupo `"undefined"` | Restringe la clave con `K extends keyof T` para validar el nombre en compilación |
| Poner `<T extends any>` pensando que mejora la flexibilidad | Desactiva restricciones útiles y es redundante | Usa `<T>` sin restricción o restringe al mínimo contrato necesario (`T extends object`) |
| Asumir que `Record<string, T[]>` siempre tiene un array en cualquier clave bajo `noUncheckedIndexedAccess` | `groups[k].push(item)` falla al compilar porque `groups[k]` puede ser `undefined` | Inicializa explícitamente con `if (bucket) bucket.push(item); else groups[k] = [item];` |
| Usar `items.reduce<Record<string, T[]>>(...)` mutando o clonando mal en cada paso | Clonar `{ ...acc, [k]: [...(acc[k] ?? []), item] }` en cada iteración degrada a `O(n²)` | Un bucle `for...of` creando un objeto local nuevo `groups` es `O(n)`, limpio y 100 % puro hacia afuera |

## Criterio profesional

Aplica la **regla de la relación** antes de crear un genérico: un parámetro de tipo `<T>` se justifica únicamente cuando **conecta al menos dos lugares** de la firma (por ejemplo, entrada `T[]` con salida `Record<string, T[]>`, o `items: T[]` con `key: K extends keyof T`). Si un genérico aparece en un solo sitio, sobra.

Además, recuerda que desde ES2024 JavaScript incluye `Object.groupBy(items, callback)` de forma nativa en navegadores y Node.js 21+; sin embargo, dominar el patrón `<T, K extends keyof T>` sigue siendo indispensable para todo tipo de utilitarios de dominio: `pluck`, `indexBy`, `sortBy`, selectores de tablas tipadas y constructores de consultas.

## Checklist

- [ ] El genérico `<T>` conecta claramente el tipo de entrada con el tipo de retorno o con una clave `K extends keyof T`.
- [ ] El llamador no necesita anotar `<Tipo>` manualmente: TypeScript infiere `T` y `K` desde los argumentos.
- [ ] Pasar una clave inexistente en `T` falla inmediatamente en tiempo de compilación.
- [ ] La función maneja listas vacías, valores numéricos como clave (`String(item[key])`) y preserva el orden original.
- [ ] La complejidad temporal es lineal `O(n)` sin mutar el array `items` recibido.

:::callout[Idea clave]{type="key"}
Los genéricos con restricciones (`<T, K extends keyof T>`) te permiten escribir **una sola función reutilizable** que conserva el tipado exacto de cada entidad y atrapa claves inexistentes antes de ejecutar.
:::
