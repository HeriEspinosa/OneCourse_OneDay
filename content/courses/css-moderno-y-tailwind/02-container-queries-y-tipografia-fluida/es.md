---
title: Container Queries, tipografía fluida y grids intrínsecos
slug: container-queries-y-tipografia-fluida
objective: Adaptar componentes al ancho de su contenedor con Container Queries, tipografía fluida clamp() y grids con minmax().
minutes: 50
---

## Situación real

Sara es desarrolladora *frontend* en una tienda de material de montaña. La ficha de producto se usa en tres sitios: la cuadrícula principal, una barra lateral de recomendados y un carrusel en el correo de bienvenida. Está maquetada con *media queries* según el ancho de la pantalla, así que en la barra lateral de un monitor grande la ficha se cree con mucho espacio y muestra dos columnas aplastadas en 280 píxeles.

Además, el título de la página tiene cinco tamaños fijos, uno por punto de ruptura, y entre ellos salta de golpe. Y la cuadrícula usa columnas fijas que, en ciertos anchos de tableta, dejan una ficha sola en la última fila con un hueco enorme. Sara quiere componentes que se adapten al espacio que realmente tienen.

## El concepto

***Media queries* frente a *container queries*.** Una *media query* pregunta por el tamaño de la ventana; una ***container query*** pregunta por el tamaño del contenedor del componente. Un mismo componente puede estar en una columna estrecha y en una zona ancha de la misma página, así que conviene que decida su diseño según su contenedor.

```css
.ficha-wrap { container: ficha / inline-size; }

@container ficha (min-width: 26rem) {
  .ficha { display: grid; grid-template-columns: 1fr 1fr; }
}
```

`container-type: inline-size` convierte un elemento en contenedor según su ancho. Las unidades `cqi` (1 % del ancho del contenedor) permiten dimensionar dentro de él. Las *container queries* son Baseline desde 2023.

**Tipografía fluida con `clamp()`.** `clamp(mínimo, preferido, máximo)` hace que un valor crezca suavemente entre dos límites. Para que una fuente pase de 1 rem a 1,5 rem entre 320 px y 1 280 px de ancho, se calcula la recta que une esos puntos:

| Dato | Cálculo | Resultado |
|---|---|---|
| Pendiente | (24 − 16) px ÷ (1 280 − 320) px | 0,833 vw |
| Ordenada | 16 px − 0,008333 × 320 px | 13,33 px ≈ 0,833 rem |
| Expresión | `clamp(1rem, 0.833rem + 0.833vw, 1.5rem)` | 16 px a 320 px y 24 px a 1 280 px |

Combinar `rem` con `vw` respeta el zoom del usuario: usar solo `vw` impediría que el texto creciera al ampliar la página, un problema de accesibilidad.

**Grids intrínsecos.** En lugar de fijar el número de columnas, se deja que el grid decida cuántas caben:

```css
grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
```

Cada columna mide al menos 16 rem (o el 100 % si el espacio es menor) y se reparten el sobrante. `min(100%, 16rem)` evita el desbordamiento en pantallas muy estrechas. `subgrid` permite que los elementos internos de las tarjetas se alineen con las filas del grid padre.

## Ejemplo trabajado

Sara rehace la vitrina sin tocar el HTML de las fichas. Primero añade la etiqueta `<meta name="viewport" content="width=device-width, initial-scale=1">`, sin la cual los móviles simulan una pantalla de escritorio y nada de lo demás funciona bien.

El título pasa a `font-size: clamp(1.75rem, 1.2rem + 2vw, 3rem)`: crece de forma continua y respeta el zoom. El contenedor `.catalogo` usa `display: grid`, `gap: 1.5rem` y la regla de columnas intrínsecas con `minmax(min(100%, 16rem), 1fr)`: en un móvil hay una columna, en una tableta dos y en escritorio tres o cuatro, sin huecos aislados.

Cada `.ficha-wrap` se declara contenedor con `container: ficha / inline-size`, y la regla `@container ficha (min-width: 26rem)` muestra la ficha en dos columnas solo cuando su contenedor tiene espacio. En la barra lateral de 280 px, la ficha se apila; en la cuadrícula principal, se divide. Las imágenes llevan `max-inline-size: 100%` para no desbordar nunca.

El resultado se comprueba en los tres sitios de uso y en anchos de 320 a 1 920 px: la misma ficha funciona en todos. Sara elimina cinco *media queries* específicas y dos variantes duplicadas del componente.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| *Media queries* para componentes reutilizables | Diseños rotos en columnas estrechas | *Container queries* |
| Tamaños de fuente que saltan por punto de ruptura | Saltos bruscos y muchas reglas | `clamp()` con `rem` y `vw` |
| Tipografía solo en `vw` | El texto no crece con el zoom | Combinar `rem` con `vw` |
| Número fijo de columnas | Huecos y desbordamientos | `repeat(auto-fit, minmax(...))` |
| Olvidar la etiqueta viewport | Móviles que simulan escritorio | `<meta name="viewport">` en cada página |

## Criterio profesional

Piensa los componentes como piezas que no saben dónde se van a usar. Si su diseño depende de la pantalla, fallará el día que alguien los coloque en otro sitio; si depende de su contenedor, funcionará en cualquier lugar.

Deja que el navegador calcule. Los grids intrínsecos y `clamp()` sustituyen decenas de puntos de ruptura por unas pocas reglas que se adaptan de forma continua. Menos reglas significa menos casos que probar.

Comprueba siempre los extremos: el ancho más estrecho, el más ancho y el zoom al 200 %. Ahí aparecen los desbordamientos y los textos ilegibles que un diseño centrado en tres tamaños fijos no detecta.

## Checklist

- [ ] Los componentes reutilizables usan *container queries*.
- [ ] Los títulos usan `clamp()` combinando `rem` y `vw` o `cqi`.
- [ ] Los grids usan `auto-fit` con `minmax(min(100%, ...), 1fr)`.
- [ ] Las imágenes nunca superan el ancho de su contenedor.
- [ ] Se ha probado de 320 px a pantallas anchas y con zoom al 200 %.

:::callout[Idea clave]{type="key"}
Diseña componentes que respondan a su contenedor y no a la pantalla: *container queries* para el diseño, `clamp()` con `rem` y `vw` para una tipografía fluida que respeta el zoom, y grids intrínsecos que deciden cuántas columnas caben.
:::
