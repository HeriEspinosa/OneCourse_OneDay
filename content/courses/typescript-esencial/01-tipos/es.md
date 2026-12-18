---
title: Tipos e inferencia
slug: tipos-e-inferencia
objective: Distinguir qué código compila en TypeScript y predecir el tipo que infiere el compilador en declaraciones comunes.
minutes: 40
---

## JavaScript con un revisor incorporado

**TypeScript** es JavaScript con **tipos estáticos**: describes la forma de tus datos y el compilador revisa, antes de ejecutar nada, que el código los use bien. Al compilar, los tipos **se borran** y queda JavaScript normal. Por eso los tipos no validan nada en tiempo de ejecución: si los datos llegan de una API, hay que validarlos aparte (por ejemplo, con Zod).

```ts
function total(precio: number, cantidad: number): number {
  return precio * cantidad;
}

total(10, 3);      // ✓
total('10', 3);    // ✗ Argument of type 'string' is not assignable to parameter of type 'number'.
```

El error aparece en el editor, mientras escribes, no en producción.

## Inferencia: no escribas lo obvio

TypeScript **deduce** los tipos cuando puede. Anota los parámetros de las funciones y deja que infiera el resto:

```ts
let contador = 0;          // number
const estado = 'activo';   // tipo literal "activo": una const nunca cambia
const precios = [10, 20];  // number[]
const doble = (n: number) => n * 2;  // devuelve number
```

Con `let`, el tipo se **ensancha** a `string` o `number` porque la variable puede cambiar. Con `const`, se queda en el valor literal.

## Los tipos de todos los días

- Primitivos: `string`, `number`, `boolean`, `null`, `undefined`.
- Arreglos: `string[]` o `Array<string>`.
- Objetos: `{ id: number; nombre: string; email?: string }`. El `?` marca una propiedad **opcional**: su tipo es `string | undefined`.
- Alias: `type Usuario = { id: number; nombre: string }` o `interface Usuario { … }`.

## any frente a unknown

`any` **apaga** el revisor: todo vale y los errores vuelven a aparecer en producción. `unknown` significa «no sé qué es» pero **obliga** a comprobarlo antes de usarlo:

```ts
const dato: unknown = JSON.parse(texto);
dato.toUpperCase();                 // ✗ 'dato' is of type 'unknown'.
if (typeof dato === 'string') dato.toUpperCase();  // ✓
```

:::callout[El modo estricto viene activado]{type="key"}
`"strict": true` activa, entre otras, `strictNullChecks` (no puedes usar algo que podría ser `null` sin comprobarlo) y `noImplicitAny`. Desde **TypeScript 6.0** (marzo de 2026) es el valor por defecto; en un proyecto antiguo, revisa que nadie lo haya desactivado en `tsconfig.json`.
:::

:::callout[TypeScript 7: el mismo lenguaje, otro compilador]{type="info"}
**TypeScript 7.0** (julio de 2026) reescribió el compilador en Go: verifica tipos unas 10 veces más rápido y se instala igual (`npm install -D typescript`, comando `tsc`). Las reglas de tipos son las mismas de la versión 6.0, así que todo lo que aprendes aquí aplica sin cambios.
:::

En la práctica decidirás qué fragmentos compilan y qué tipo infiere TypeScript. Las preguntas cambian en cada intento.
