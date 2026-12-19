---
title: Container Queries, tipografía fluida y grids intrínsecos
slug: container-queries-y-tipografia-fluida
objective: Adaptar componentes al ancho de su contenedor con Container Queries, tipografía fluida clamp() y grids con minmax().
minutes: 50
---

## El límite de las media queries basadas en viewport

Durante años diseñamos componentes preguntando por el ancho total de la ventana (`@media (min-width: 48rem)`). Ese modelo se rompe en cuanto reutilizas la misma tarjeta de producto dentro de una cuadrícula amplia y, a la vez, dentro de una barra lateral estrecha: en escritorio el viewport supera los `1280px`, pero el espacio real disponible en el lateral apenas llega a `320px`.

El diseño adaptable moderno sustituye los puntos de corte globales por tres técnicas intrínsecas: **Container Queries**, **tipografía fluida con `clamp()`** y **grids automáticos con `minmax()`**.

## Container Queries: componentes verdaderamente reutilizables

Para consultar el tamaño de un ancestro debes declararlo primero como contenedor. Con `container-type: inline-size` el navegador aísla el eje horizontal para medirlo sin colapsar la altura natural del contenido.

```css
.card-slot {
  container-type: inline-size;
  container-name: card;
}

.card {
  display: grid;
  gap: 0.75rem;
}

@container card (min-width: 28rem) {
  .card {
    grid-template-columns: 10rem 1fr;
    align-items: center;
  }
}
```

| Criterio | `@media` (viewport) | `@container` (contenedor) |
|---|---|---|
| Qué mide | Ancho o características de la ventana completa | Ancho (`inline-size`) del ancestro contenedor |
| Uso ideal | Estructura de página, navegación global, preferencias del usuario | Tarjetas, tablas, paneles, widgets reutilizables |
| Unidades relativas | `vw`, `vh`, `svh`, `dvh` | `cqi` (1 % del eje inline del contenedor), `cqb` |

Nombrar el contenedor (`container-name: card` o la forma abreviada `container: card / inline-size`) evita consultar por error un contenedor intermedio distinto cuando hay varios niveles anidados.

## Tipografía fluida con `clamp()` sin romper el zoom

`clamp(mínimo, preferido, máximo)` escala un tamaño de forma continua entre dos límites sin saltos bruscos de media queries:

```css
h1 {
  font-size: clamp(1.75rem, 1.2rem + 2.2vw, 3rem);
  line-height: 1.15;
}
```

El error crítico más frecuente es usar únicamente unidades de viewport en el valor central. Según **WCAG 1.4.4 (Redimensionar texto)**, el texto debe poder ampliarse al 200 % con el zoom del navegador; si el valor preferido no incluye una base en `rem`, el zoom del usuario queda neutralizado.

- `✗` `font-size: clamp(1.5rem, 4vw, 3rem);` — al hacer zoom al 200 %, `4vw` sigue midiendo lo mismo respecto a la ventana y el texto puede dejar de crecer.
- `✓` `font-size: clamp(1.5rem, 1rem + 2vw, 3rem);` — la parte fija en `rem` escala con las preferencias de fuente y el zoom del usuario.

## Grids intrínsecos con `repeat()` y `minmax()`

En lugar de escribir tres media queries para pasar de una a dos y luego tres columnas, un grid intrínseco calcula cuántas pistas caben automáticamente:

```css
.catalog {
  display: grid;
  gap: 1.5rem;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
}
```

Envolver el mínimo con `min(100%, 16rem)` garantiza que, si el contenedor mide menos de `16rem` en un móvil pequeño, la columna se contraiga al `100%` en lugar de provocar desplazamiento horizontal.

| Palabra clave | Comportamiento cuando hay menos ítems que columnas posibles |
|---|---|
| `auto-fit` | Colapsa las pistas vacías y estira los ítems existentes para llenar el ancho disponible |
| `auto-fill` | Mantiene las pistas vacías reservadas; los ítems conservan su ancho de columna |

:::callout[Por qué casi siempre usarás inline-size y no size]{type="key"}
Declarar `container-type: size` activa contención también en altura: si el elemento no tiene un `height` o `block-size` explícito, colapsa a `0px`. Usa `container-type: inline-size` por defecto salvo en paneles de altura fija.
:::
