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

TypeScript incluye genéricos listos para **derivar** tipos nuevos de uno existente, en lugar de copiarlos a mano:

| Utilitario | Resultado | Uso típico |
|---|---|---|
| `Partial<T>` | Todas las propiedades opcionales | Datos de un formulario de edición |
| `Pick<T, 'id' \| 'nombre'>` | Solo esas propiedades | Una vista resumida |
| `Omit<T, 'password'>` | Todas menos esas | Lo que devuelve tu API |
| `Readonly<T>` | Nada se puede reasignar | Configuración |
| `Record<K, V>` | Diccionario de claves `K` a valores `V` | Totales por categoría |

Un ejemplo real con un solo tipo de origen:

```ts
interface Usuario { id: number; nombre: string; email: string; password: string }

type UsuarioPublico = Omit<Usuario, 'password'>;          // nunca sale de la API
type CambiosUsuario = Partial<Pick<Usuario, 'nombre' | 'email'>>;
type ConteoPorRol = Record<'admin' | 'editor' | 'lector', number>;

function actualizar(id: number, cambios: CambiosUsuario) { /* … */ }
actualizar(7, { email: 'ana@correo.mx' });   // ✓ solo lo que cambia
actualizar(7, { password: '1234' });         // ✗ no está permitido
```

Si mañana `Usuario` gana un campo, los tipos derivados se actualizan solos.

:::callout[Errores típicos]{type="warning"}
- Volver a `any` cuando un genérico «se complica»: pierdes justo la protección que buscabas.
- Escribir `<T>` y usar `T` solo en el resultado: el llamador puede elegir cualquier tipo y TypeScript no lo comprueba.
- Copiar interfaces casi iguales en lugar de derivarlas con `Pick` u `Omit`: se desincronizan.
:::

:::callout[Genéricos con medida]{type="tip"}
Si un parámetro de tipo aparece una sola vez en la firma, probablemente no lo necesitas. Un genérico vale la pena cuando **conecta** la entrada con la salida.
:::

En la práctica escribirás `groupBy`, que agrupa cualquier lista de objetos por la propiedad que elijas.
