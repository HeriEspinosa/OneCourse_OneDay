---
title: Uniones discriminadas y exhaustividad con never
slug: uniones
objective: Modelar variantes excluyentes con uniones discriminadas y verificación exhaustiva mediante never.
minutes: 55
---

## Situación real

Desarrollas el módulo de geometría y presupuestos de una herramienta CAD para arquitectura. El equipo anterior modeló las figuras con una única interfaz llena de campos opcionales:

```ts
interface Shape {
  kind: string;
  radius?: number;
  width?: number;
  height?: number;
  base?: number;
}
```

Ese diseño permite estados imposibles —como un círculo con `base` pero sin `radius`— y obliga a escribir comprobaciones `if (shape.radius !== undefined)` por todas partes. Peor aún: cuando producto añade una cuarta figura (`trapezoid`) seis meses después, tres funciones olvidan manejar el nuevo caso y devuelven `NaN` en producción sin que el compilador avise. La solución canónica en TypeScript son las **uniones discriminadas** combinadas con una **comprobación exhaustiva mediante `never`**.

## El concepto

Una **unión discriminada** (*discriminated union* o *tagged union*) une dos o más tipos de objeto que comparten una propiedad literal común —el **discriminante** (habitualmente `kind`, `type` o `status`)— con un valor único por variante:

```ts
type Shape =
  | { kind: 'circle'; radius: number }
  | { kind: 'rect'; width: number; height: number }
  | { kind: 'triangle'; base: number; height: number };
```

Este patrón desbloquea dos superpoderes inmediatos del compilador:

1. **Estados imposibles irrepresentables:** un `{ kind: 'circle' }` exige `radius: number` y prohíbe leer `width` o `base`. Ya no necesitas signos de interrogación `?` para compensar variantes distintas.
2. **Estrechamiento automático (*narrowing*) y exhaustividad con `never`:** dentro de cada `case` de un `switch (shape.kind)`, TypeScript reduce el tipo exactamente a esa variante. Si en la rama `default` asignas `const _exhaustive: never = shape;`, el compilador **garantiza** que cubriste todas las variantes: el día que alguien añada `| { kind: 'trapezoid'; ... }` a `Shape`, cada `switch` incompleto dejará de compilar de inmediato señalando la línea exacta que falta actualizar.

El mismo patrón modela estados de peticiones HTTP (`idle | loading | success | error`), eventos de pagos (`paid | refunded | failed`) y resultados de negocio (`{ ok: true; data: T } | { ok: false; error: string }`).

## Ejemplo trabajado

Veamos cómo modelar `Shape` y calcular el área redondeada a dos decimales con un `switch` 100 % exhaustivo protegido por `never`:

```ts
type Shape =
  | { kind: 'circle'; radius: number }
  | { kind: 'rect'; width: number; height: number }
  | { kind: 'triangle'; base: number; height: number };

function assertNever(value: never): never {
  throw new Error(`Variante no manejada: ${JSON.stringify(value)}`);
}

function area(shape: Shape): number {
  let raw: number;

  switch (shape.kind) {
    case 'circle':
      // Aquí shape es estrictamente { kind: 'circle'; radius: number }
      raw = Math.PI * shape.radius ** 2;
      break;
    case 'rect':
      // Aquí shape es estrictamente { kind: 'rect'; width: number; height: number }
      raw = shape.width * shape.height;
      break;
    case 'triangle':
      // Aquí shape es estrictamente { kind: 'triangle'; base: number; height: number }
      raw = (shape.base * shape.height) / 2;
      break;
    default:
      return assertNever(shape);
  }

  return Math.round(raw * 100) / 100;
}
```

Piensa en lo que acabas de lograr: primero, dentro de cada `case` dispones de autocompletado exacto y cero propiedades opcionales que comprobar; segundo, si otro ingeniero añade `{ kind: 'ellipse'; rx: number; ry: number }` a `Shape`, la línea `return assertNever(shape)` marcará error de compilación porque `shape` ya no será `never` sino `{ kind: 'ellipse'; ... }`. El compilador trabaja como tu lista de verificación automática durante cada refactor.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
| --- | --- | --- |
| Agrupar todas las variantes en una interfaz con bolsas de campos opcionales (`loading?: boolean; data?: T; error?: string`) | Puedes construir `{ loading: true, error: 'fallo', data: [...] }` simultáneamente | Sustitúyelo por una unión discriminada por `status: 'loading' \| 'success' \| 'error'` |
| Usar `kind: string` en vez de literales (`'circle' \| 'rect'`) | TypeScript no estrecha las propiedades dentro del `switch` | Declara el discriminante siempre con tipos literales exactos (`'circle'`, `'rect'`, `'triangle'`) |
| Escribir `default: return 0;` en el `switch` | Al añadir una variante nueva al tipo, el código sigue compilando y devuelve `0` en silencio | Usa `const _exhaustive: never = shape;` o un helper `assertNever(shape)` en el `default` |
| Usar aserciones `(shape as Circle).radius` en lugar de estrechar con `switch` | Anulas la protección del compilador y provocas `NaN` si la figura no era un círculo | Comprueba el discriminante `shape.kind` y deja que TypeScript estreche automáticamente |
| Nombrar el discriminante de forma distinta en cada rama (`type` en una, `kind` en otra) | El `switch` no compila y obliga a usar operadores `in` más frágiles | Usa exactamente el mismo nombre de propiedad literal en todas las variantes de la unión |

## Criterio profesional

Aplica uniones discriminadas siempre que un dato tenga **estados o variantes mutuamente excluyentes**: máquinas de estado de UI, eventos de dominio, acciones de un reducer, respuestas `{ ok: true } | { ok: false }` y métodos de pago (tarjeta, transferencia, factura).

Evita crear uniones discriminadas gigantes cuando las variantes comparten el 95 % de sus campos y solo cambia una bandera menor: en ese caso separa la base común (`interface BaseOrder { id: string; createdAt: string }`) e intersécala con la unión pequeña que modela únicamente la parte variable (`type Order = BaseOrder & (PaidState | PendingState)`). Así mantienes la legibilidad sin duplicar diez campos comunes en cada rama.

## Checklist

- [ ] Eliminaste interfaces con combinaciones imposibles de campos opcionales en favor de una unión discriminada.
- [ ] Todas las variantes comparten exactamente el mismo nombre de discriminante con valores literales únicos.
- [ ] El `switch` sobre el discriminante incluye un `default` que verifica exhaustividad con `never`.
- [ ] No usaste aserciones `as` dentro de las ramas: el compilador estrecha cada propiedad automáticamente.
- [ ] Probaste que añadir una variante nueva al tipo hace fallar inmediatamente los `switch` que falten por actualizar.

:::callout[Idea clave]{type="key"}
Una **unión discriminada** hace irrepresentables los estados inválidos, y el chequeo exhaustivo con **`never`** convierte al compilador en tu guardia automático cada vez que evoluciona el dominio.
:::
