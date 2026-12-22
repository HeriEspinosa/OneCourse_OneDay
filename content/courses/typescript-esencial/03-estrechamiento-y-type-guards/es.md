---
title: Estrechamiento y type guards sobre unknown
slug: estrechamiento-y-type-guards
objective: Validar datos externos de tipo unknown con type guards personalizados sin recurrir a aserciones as.
minutes: 55
---

## Situación real

Integras un proveedor externo de facturación que entrega lotes en JSON con un array `items`. La documentación promete que cada elemento tiene `{ id: string, total: number }`, pero en producción el proveedor envía ocasionalmente filas corruptas: elementos `null`, totales como cadena (`"49.90"`), totales negativos o registros con `id` vacío.

Un compañero intentó resolverlo escribiendo `const invoices = JSON.parse(body) as Invoice[]`. El código compiló felizmente, pero en producción el reporte mensual falló al intentar llamar `.toFixed(2)` sobre `"49.90"` y `null`. La aserción `as` solo le miente al compilador sin generar una sola línea de comprobación en tiempo de ejecución. La respuesta profesional es partir de **`unknown`** y estrechar mediante **type guards personalizados (`value is T`)**.

## El concepto

**Estrechar tipos (*narrowing*)** es el mecanismo por el cual TypeScript deduce un tipo más específico dentro de una rama de control de flujo al analizar comprobaciones reales de JavaScript:

- `typeof x === 'string'` estrecha primitivos (`string`, `number`, `boolean`, `bigint`, `symbol`, `undefined`, `function`).
- `Array.isArray(x)` separa arreglos de objetos planos.
- `x instanceof Error` comprueba instancias de clases.
- `'total' in x` verifica que la propiedad exista en el objeto (después de descartar `null`).

Cuando necesitas validar un objeto complejo que llega como `unknown` —y reutilizar esa validación en varias partes o dentro de `array.filter(...)`— defines un **type guard personalizado** (también llamado *type predicate*):

```ts
function isInvoice(value: unknown): value is Invoice { ... }
```

La firma de retorno **`value is Invoice`** le dice al compilador: «si esta función devuelve `true` en tiempo de ejecución, entonces dentro del bloque `if` (o en el array resultante de `.filter(isInvoice)`) puedes tratar `value` con total seguridad como `Invoice`». Desde TypeScript 5.5, el compilador incluso infiere automáticamente predicados simples en funciones flecha de `.filter(...)`, pero escribir type guards explícitos para contratos de dominio con varias reglas sigue siendo el estándar más claro y auditable.

## Ejemplo trabajado

Veamos cómo validar un lote heterogéneo `unknown[]` usando un type guard puro y sin una sola aserción `as` ni `any`:

```ts
export interface Invoice {
  id: string;
  total: number;
}

/**
 * Type guard en tiempo de ejecución: comprueba estructura, tipos y reglas de negocio
 * sin usar `as` ni `any`.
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

Fíjate en cómo `if (!('id' in value) || !('total' in value))` hace que TypeScript estreche automáticamente `value` a un objeto que contiene las propiedades `id: unknown` y `total: unknown` (mejora introducida en TypeScript 4.9+), permitiéndote leer `const { id, total } = value` **sin ningún cast `as Record<string, unknown>`**!

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
| --- | --- | --- |
| Usar `data as Invoice` sobre el resultado de `fetch` o `JSON.parse` | El código compila pero falla con `TypeError` al recibir campos ausentes o tipos cambiados | Recibe el dato como `unknown` y valídalo con un type guard (`value is Invoice`) o un esquema Zod |
| Escribir un type guard que promete `value is Invoice` pero solo comprueba `typeof value === 'object'` | El compilador confía en tu predicado incompleto y deja pasar `null` o `{ id: 123 }` | Comprueba **cada** propiedad requerida, su tipo exacto y las reglas de dominio (`Number.isFinite`, `> 0`) |
| Olvidar `value !== null` y `!Array.isArray(value)` antes de usar `'id' in value` | En JavaScript `'id' in null` lanza un `TypeError` en ejecución | Descarta siempre `typeof value !== 'object' || value === null || Array.isArray(value)` antes del operador `in` |
| Usar `value as Record<string, unknown>` cuando `'prop' in value` ya basta | Introduce aserciones innecesarias que burlan reglas de lint estrictas | Usa el operador `in` tras comprobar que es objeto no nulo; TypeScript estrecha las propiedades automáticamente |
| Repetir la lógica de validación en cinco controladores distintos | Cada endpoint aplica reglas ligeramente diferentes (uno acepta `total: 0`, otro no) | Centraliza el type guard (o el esquema Zod) en un único módulo de contratos compartido |

## Criterio profesional

Un type guard `value is T` es tan fiable como las comprobaciones que escribes dentro: **TypeScript confía en tu palabra** y no verifica si tu predicado realmente validó todos los campos. Por eso, todo type guard de frontera debe acompañarse de pruebas unitarias con entradas maliciosas (`null`, arrays, strings numéricos, `NaN`, espacios en blanco).

¿Cuándo escribir type guards manuales y cuándo usar una librería de validación como **Zod**? Para contratos pequeños, código sin dependencias externas o paquetes utilitarios ligeros, un type guard puro en 15 líneas es rápido, cero-dependencias y transparente. Cuando tu aplicación valida decenas de endpoints, formularios anidados y transformaciones con mensajes de error detallados, Zod (o Valibot) te genera el validador y el tipo TypeScript desde una única fuente de verdad (`z.infer<typeof Schema>`).

## Checklist

- [ ] Eliminaste aserciones `as T` sobre datos externos (`fetch`, `JSON.parse`, `localStorage`).
- [ ] El type guard comienza descartando `typeof value !== 'object' || value === null || Array.isArray(value)`.
- [ ] Comprueba todas las propiedades obligatorias con `'prop' in value` y valida tipos y límites (`Number.isFinite`, `.trim()`).
- [ ] La firma declara explícitamente el predicado `value is Tipo` para que `.filter(isTipo)` devuelva `Tipo[]`.
- [ ] Probaste el type guard con entradas válidas y con casos corruptos (`null`, arrays, tipos erróneos, negativos).

:::callout[Idea clave]{type="key"}
Una aserción `as` solo calla al compilador; un **type guard (`value is T`)** valida los datos reales en ejecución y le da al compilador pruebas verificables para estrechar `unknown` con seguridad.
:::
