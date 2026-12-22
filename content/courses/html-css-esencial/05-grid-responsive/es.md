---
title: Cuadrículas responsive con CSS Grid
slug: grid-responsive
objective: Construir cuadrículas responsive mobile first con CSS Grid, viewport e imágenes fluidas.
minutes: 55
---

## Situación real

Trabajas en el equipo de comercio electrónico de una tostadora de café de especialidad. El 68 % del tráfico llega desde teléfonos móviles, pero el catálogo recién desplegado muestra las seis tarjetas de producto en miniatura ilegible en iPhone y, al hacer zoom, las fotografías se salen de los bordes de cada tarjeta.

Al inspeccionar el código descubres tres fallos clásicos: falta la metaetiqueta `viewport`, el catálogo se diseñó pensando primero en un monitor de 1440 px y las imágenes no tienen límite de ancho. Tu misión es reconstruir la cuadrícula con **CSS Grid** bajo enfoque **mobile first**, de modo que escale con limpieza de 1 columna en móvil a 2 en tableta y 3 en escritorio.

## El concepto

**CSS Grid Layout** es el sistema bidimensional de CSS: controla **filas y columnas al mismo tiempo** desde el contenedor padre (`display: grid`). A diferencia de Flexbox, donde cada fila se negocia de forma independiente, Grid garantiza que todas las tarjetas de una misma columna compartan exactamente el mismo carril vertical.

Para que una cuadrícula sea realmente **responsive** y profesional intervienen cuatro piezas inseparables:

1. **Metaetiqueta `viewport`:** `<meta name="viewport" content="width=device-width, initial-scale=1">` indica al navegador móvil que el ancho lógico CSS coincida con el dispositivo real en lugar de simular un escritorio de 980 px encogido.
2. **Enfoque *mobile first*:** los estilos base (fuera de toda media query) definen el diseño más simple —una columna `grid-template-columns: 1fr`— y las media queries con `min-width` van añadiendo columnas conforme crece la pantalla. Así evitas sobrescribir y deshacer reglas de escritorio en dispositivos más pequeños.
3. **Unidad `fr` y función `repeat()`:** `1fr` representa una fracción del espacio libre restante tras descontar el `gap`. `repeat(3, 1fr)` crea tres columnas idénticas sin calcular porcentajes con decimales.
4. **Imágenes fluidas:** `img { max-width: 100%; height: auto; }` impide que una imagen de 1200 px rompa una columna de 320 px, manteniendo intacta su relación de aspecto original.

## Ejemplo trabajado

Partimos de un catálogo de seis cafés en `<main class="catalog">`. Primero garantizamos el viewport en el `<head>` y aplicamos reglas base mobile first con puntos de ruptura en `rem` (que respetan el tamaño de fuente elegido por el usuario):

```html
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Café de Origen · Catálogo</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; }

    /* Imágenes fluidas que nunca desbordan su tarjeta */
    img {
      display: block;
      max-width: 100%;
      height: auto;
    }

    /* Base móvil: 1 columna + separación uniforme */
    .catalog {
      display: grid;
      grid-template-columns: 1fr;
      gap: 1rem;
    }

    /* Tableta (~768 px a 16 px base): 2 columnas iguales */
    @media (min-width: 48rem) {
      .catalog {
        grid-template-columns: repeat(2, 1fr);
      }
    }

    /* Escritorio (~1024 px a 16 px base): 3 columnas iguales */
    @media (min-width: 64rem) {
      .catalog {
        grid-template-columns: repeat(3, 1fr);
      }
    }
  </style>
</head>
```

Por qué este patrón resiste producción:

- Si un usuario configura su navegador con fuente base de 20 px, el salto de 2 columnas ocurre en `48 × 20 = 960 px` en vez de apretar dos columnas ilegibles en 768 px.
- El orden ascendente de las `@media` (`48rem` antes que `64rem`) asegura que la cascada aplique 3 columnas en pantallas anchas sin necesidad de rangos compuestos `min-width` + `max-width`.
- Cada `<img>` conserva su atributo `alt` descriptivo y escala sin deformarse gracias a `height: auto`.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
| --- | --- | --- |
| Olvidar `<meta name="viewport">` | En móvil la página se ve diminuta y las media queries de móvil no se activan | Añade `<meta name="viewport" content="width=device-width, initial-scale=1">` dentro de `<head>` |
| Bloquear el zoom con `user-scalable=no` o `maximum-scale=1` | Fallan auditorías WCAG 2.2 (criterio 1.4.4 Resize Text) y usuarios con baja visión no pueden ampliar | Usa únicamente `width=device-width, initial-scale=1` y jamás bloquees el zoom |
| Invertir el orden de las media queries `min-width` (`64rem` antes que `48rem`) | En pantallas grandes el catálogo se queda atascado en 2 columnas | Ordena las `@media (min-width: ...)` de menor a mayor para que la cascada gane en el orden correcto |
| Aplicar `max-width: 100%` sin `height: auto` cuando el HTML trae `width`/`height` | Las fotos se ven aplastadas verticalmente al reducirse la tarjeta | Acompaña siempre `max-width: 100%` con `height: auto` |
| Usar `repeat(3, 33%)` junto con `gap` | Las columnas desbordan el contenedor un porcentaje igual al `gap` | Usa `repeat(3, 1fr)`, que descuenta el `gap` antes de repartir el espacio |

## Criterio profesional

Elige **CSS Grid** siempre que necesites alinear elementos en dos ejes simultáneos: catálogos, galerías, dashboards, layouts completos de página (cabecera, barra lateral, contenido y pie) o tarjetas cuya estructura se comparte entre filas. Usa **Flexbox** para el interior de cada tarjeta o para barras lineales.

Respecto a los puntos de ruptura (*breakpoints*), **diséñalos según el contenido**, no según las medidas del teléfono de moda. Cuando tus tarjetas se vean demasiado estiradas o demasiado comprimidas, ahí nace un breakpoint. Cuando todas las tarjetas pueden fluir libremente con un ancho mínimo fijo, `grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr))` incluso elimina la necesidad de media queries, aunque los breakpoints explícitos (`48rem`, `64rem`) siguen siendo preferibles cuando diseño exige conteos exactos de columnas (1 / 2 / 3).

## Checklist

- [ ] El `<head>` incluye `<meta name="viewport" content="width=device-width, initial-scale=1">` sin bloquear el zoom.
- [ ] El CSS base (sin media query) define el layout móvil de una columna (`1fr`) con `gap`.
- [ ] Las media queries `min-width` están ordenadas de menor a mayor y usan `rem`.
- [ ] Las columnas se declaran con `fr` / `repeat()` en lugar de porcentajes aproximados.
- [ ] Todas las imágenes son fluidas (`max-width: 100%; height: auto`) y conservan su atributo `alt`.

:::callout[Idea clave]{type="key"}
Una cuadrícula responsive profesional nace **mobile first**: declara el viewport, empieza en una columna con `1fr`, escala con `min-width` en orden ascendente y haz fluidas todas las imágenes con `max-width: 100%` y `height: auto`.
:::
