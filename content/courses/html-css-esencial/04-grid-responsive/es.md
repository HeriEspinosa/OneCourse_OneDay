---
title: CSS Grid y diseño responsive
slug: css-grid-y-diseno-responsive
objective: Maquetar una cuadrícula de tarjetas con CSS Grid que pase de una columna en móvil a tres en escritorio con media queries.
minutes: 45
---

## Flexbox en una dirección, Grid en dos

**Flexbox** reparte elementos en **una sola dirección** (una fila o una columna). **CSS Grid** trabaja en **dos a la vez**: defines columnas y filas, y los elementos se colocan en las celdas. Úsalo cuando el diseño es una cuadrícula de verdad: un catálogo de productos, una galería o un panel con tarjetas.

```css
.catalogo {
  display: grid;
  grid-template-columns: repeat(3, 1fr); /* tres columnas iguales */
  gap: 1.5rem;                           /* espacio entre filas y columnas */
}
```

La unidad **`fr`** (fracción) reparte el espacio libre: `1fr 2fr` da a la segunda columna el doble que a la primera. `repeat(3, 1fr)` es la forma corta de escribir `1fr 1fr 1fr`. Las filas se crean solas a medida que hay más elementos.

## Mobile first: primero el móvil

Más de la mitad del tráfico web llega desde teléfonos. La estrategia **mobile first** consiste en escribir primero el CSS para pantallas pequeñas (una columna, sin trucos) y **añadir** reglas para pantallas grandes con `min-width`:

```css
.catalogo { display: grid; grid-template-columns: 1fr; gap: 1rem; }

@media (min-width: 48rem) {          /* desde ~768 px: tableta */
  .catalogo { grid-template-columns: repeat(2, 1fr); }
}
@media (min-width: 64rem) {          /* desde ~1024 px: escritorio */
  .catalogo { grid-template-columns: repeat(3, 1fr); }
}
```

Así el móvil descarga el CSS más simple y cada pantalla más ancha solo **suma** cambios. Usar `rem` en los puntos de corte respeta el tamaño de letra que la persona eligió en su navegador.

## Las dos piezas que nunca pueden faltar

1. **La etiqueta viewport.** Sin ella, el móvil simula una pantalla de escritorio de unos 980 px y tus media queries no se activan:

   ```html
   <meta name="viewport" content="width=device-width, initial-scale=1">
   ```

2. **Imágenes fluidas.** Una imagen más ancha que la pantalla rompe el diseño y provoca desplazamiento horizontal:

   ```css
   img { max-width: 100%; height: auto; }
   ```

## Sin media queries: `auto-fit` y `minmax`

Para galerías donde no importa el número exacto de columnas, Grid puede decidirlo solo:

```css
.galeria { display: grid; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); gap: 1rem; }
```

Cada tarjeta mide al menos `14rem`; caben tantas columnas como permita el ancho.

:::callout[Errores típicos]{type="warning"}
- Olvidar la etiqueta viewport: en el móvil todo se ve diminuto.
- Escribir primero el escritorio y «arreglar» el móvil con `max-width`: acabas sobrescribiendo casi todo.
- Usar márgenes en las tarjetas en lugar de `gap`: el espacio se duplica en los bordes.
:::

En la práctica convertirás el catálogo de una tienda en una cuadrícula que se adapta del móvil al escritorio.
