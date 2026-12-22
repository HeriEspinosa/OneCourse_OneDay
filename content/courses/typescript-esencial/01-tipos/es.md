---
title: Modo estricto, inferencia y contratos base
slug: tipos
objective: Configurar modo estricto y anotar contratos TypeScript aprovechando inferencia sin recurrir a any.
minutes: 50
---

## Situación real

Heredas un servicio de facturación migrado a prisa desde JavaScript a TypeScript. El archivo `tsconfig.json` tiene `"strict": false` y varios controladores abusan de `: any` para «hacer callar al compilador». El viernes, un cambio menor en el backend renombra `invoice.customerEmail` a `invoice.contactEmail`: el proyecto compila sin un solo aviso y llega a producción, donde cientos de correos de recibo fallan con `undefined`.

Un equipo senior no usa TypeScript para añadir ruido visual repitiendo `const count: number = 0`: lo configura en **modo estricto**, deja que la **inferencia** haga el trabajo repetitivo y anota únicamente las fronteras clave —parámetros de funciones, retornos públicos y tipos de dominio— erradicando `any` por completo.

## El concepto

TypeScript es un **sistema de tipos estructural en tiempo de compilación** que se borra por completo al emitir JavaScript (incluso cuando Node.js 22+ ejecuta `.ts` directamente mediante *type stripping*, las anotaciones desaparecen antes de ejecutar). Su valor real aparece cuando activas `"strict": true` en `tsconfig.json`, lo que habilita un paquete de garantías clave:

- **`noImplicitAny`:** prohíbe parámetros o variables cuyo tipo caería silenciosamente en `any`.
- **`strictNullChecks`:** separa `string` de `string | undefined` y `string | null`, obligándote a comprobar ausencias antes de leer propiedades.
- **`strictFunctionTypes` y `strictBindCallApply`:** aseguran compatibilidad real en callbacks y firmas de función.

En modo estricto conviene interiorizar cuatro reglas prácticas del compilador:

1. **Inferencia inteligente (`const` vs. `let`):** `const status = 'active'` se infiere como el **tipo literal** `'active'` (porque nunca puede reasignarse), mientras `let retries = 0` se ensancha a `number`. No anotes variables locales triviales cuando la inferencia ya es exacta.
2. **Anota siempre los parámetros de funciones:** TypeScript no puede inferir el tipo de entrada de una función independiente; anota sus parámetros y, en funciones públicas o complejas, también el retorno para detectar cambios accidentales de contrato.
3. **`unknown` frente a `any`:** `any` desactiva el compilador y propaga ceguera a todo el código que lo toca. `unknown` representa «cualquier valor cuya forma aún desconocemos» y te **obliga** a validarlo antes de usarlo.
4. **Propiedades opcionales (`?`) y `readonly`:** `email?: string` significa `string | undefined`, y `readonly id: string` impide mutaciones accidentales en tiempo de compilación.

## Ejemplo trabajado

Comparemos una configuración estricta y un contrato limpio de factura frente a las trampas más habituales:

```ts
// tsconfig.json (base profesional vigente)
// {
//   "compilerOptions": {
//     "strict": true,
//     "noUncheckedIndexedAccess": true,
//     "exactOptionalPropertyTypes": true
//   }
// }

export interface InvoiceDraft {
  readonly id: string;
  subtotal: number;
  taxRate?: number; // tipo efectivo: number | undefined
}

// Parámetros y retorno explícitos; variables locales inferidas sin ruido
export function calculateInvoiceTotal(draft: InvoiceDraft): number {
  const rate = draft.taxRate ?? 0.16; // inferido como number
  const total = draft.subtotal * (1 + rate); // inferido como number
  return Math.round(total * 100) / 100;
}

// Datos externos entran SIEMPRE como unknown, nunca como any
export function readExternalLabel(raw: unknown): string {
  if (typeof raw === 'string' && raw.trim().length > 0) {
    return raw.trim();
  }
  return 'Sin etiqueta';
}
```

Observa dos detalles clave: con `noUncheckedIndexedAccess: true`, leer `items[0]` en un array `string[]` devuelve `string | undefined` en lugar de `string`, evitando errores clásicos de acceso fuera de rango en listas vacías. Y recuerda que `calculateInvoiceTotal` solo valida tipos al compilar: si los datos provienen de un endpoint HTTP o de `JSON.parse`, necesitas validación en tiempo de ejecución (con Zod o type guards).

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
| --- | --- | --- |
| Dejar `"strict": false` al iniciar o migrar un proyecto | `null` y `undefined` pasan sin aviso y explotan en producción | Activa `"strict": true` (y recomienda `noUncheckedIndexedAccess: true`) desde el día uno |
| Usar `: any` o `as any` para silenciar errores del compilador | Refactorizar una propiedad no marca fallos en sus consumidores | Sustituye `any` por `unknown` + comprobación de tipos o por un tipo explícito |
| Creer que las anotaciones TypeScript validan el JSON de una API en ejecución | Un backend envía `amount: "50"` y tu código concatena strings en producción | Recuerda que los tipos se borran al compilar; valida en frontera con Zod o type guards |
| Sobreanotar variables triviales (`const total: number = 0`) | El código se vuelve verboso y hasta ensancha literales útiles | Deja que TypeScript infiera variables locales y anota parámetros, contratos y retornos públicos |
| Tratar `prop?: string` como si aceptara `null` | El compilador rechaza asignar `null` bajo `strictNullChecks` | Distingue `prop?: string` (`string \| undefined`) de `prop: string \| null` |

## Criterio profesional

Aplica la regla de **«anotar las fronteras, inferir el interior»**: define interfaces o `type` explícitos para entidades de dominio, DTOs, props de componentes y firmas de funciones exportadas, y deja que la inferencia fluya dentro de cada cuerpo de función.

Al elegir entre `interface` y `type`, adopta una convención consistente en el equipo: `interface` para contratos de objetos extensibles (servicios, repositorios, entidades) y `type` para uniones, tuplas y alias compuestos. Y recuerda activar al menos `strict: true` y `noUncheckedIndexedAccess: true` en todo repositorio nuevo; añadir el segundo en un código maduro puede costar horas, pero desde el primer commit previene toda una categoría de `TypeError` en arrays y diccionarios.

## Checklist

- [ ] Tu `tsconfig.json` tiene `"strict": true` habilitado (y preferiblemente `noUncheckedIndexedAccess: true`).
- [ ] No existe ningún `any` implícito ni explícito en código de producción.
- [ ] Todos los parámetros de funciones públicas están tipados, mientras las variables locales aprovechan inferencia.
- [ ] Toda entrada externa (`JSON.parse`, payloads HTTP) se recibe como `unknown` y se valida en tiempo de ejecución.
- [ ] Distingues correctamente propiedades opcionales (`?` → `T | undefined`) de valores nulos explícitos (`T | null`).

:::callout[Idea clave]{type="key"}
TypeScript en modo estricto protege tus contratos en tiempo de compilación sin coste en ejecución: **anota fronteras, confía en la inferencia y sustituye siempre `any` por `unknown`**.
:::
