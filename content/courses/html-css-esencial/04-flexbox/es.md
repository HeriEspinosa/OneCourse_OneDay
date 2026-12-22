---
title: Distribución en un eje con Flexbox
slug: flexbox
objective: Distribuir componentes en un eje con Flexbox y adaptarlos a pantallas móviles.
minutes: 55
---

## Situación real

Eres desarrollador frontend en una plataforma SaaS de suscripciones y recibes el ticket para maquetar dos piezas críticas de la página de precios: la barra de navegación superior —con el logotipo a la izquierda y los enlaces de cuenta a la derecha, todos alineados verticalmente al centro— y la fila de tres planes (Básico, Pro y Empresa) con el mismo ancho en escritorio y apilados en columna cuando el ancho baja de 600 px.

El código heredado intentaba resolverlo con `float: left`, porcentajes con decimales (`31.333%`) y márgenes manuales. En cuanto el equipo de marketing tradujo un botón al alemán o añadió un enlace al menú, el diseño se partió en dos líneas y los botones dejaron de alinearse al pie de cada tarjeta. Necesitas un sistema de maquetación pensado para **repartir espacio en un eje** sin cálculos frágiles: **Flexbox**.

## El concepto

**CSS Flexible Box Layout (Flexbox)** organiza elementos hijos (**flex items**) dentro de un contenedor (**flex container**, declarado con `display: flex`) a lo largo de dos ejes perpendiculares:

1. **Eje principal (*main axis*):** marcado por `flex-direction`. Por defecto es `row` (horizontal, de izquierda a derecha en idiomas LTR). Cuando cambias a `column`, el eje principal pasa a ser vertical.
2. **Eje transversal (*cross axis*):** siempre perpendicular al eje principal. En `row` es vertical; en `column` es horizontal.

Las propiedades de alineación dependen del eje, no de "horizontal" o "vertical":

- **`justify-content`** distribuye el espacio sobrante a lo largo del **eje principal** (`flex-start`, `center`, `flex-end`, `space-between`, `space-around`, `space-evenly`).
- **`align-items`** alinea los ítems sobre el **eje transversal** (`stretch` por defecto, `center`, `flex-start`, `flex-end`, `baseline`).
- **`gap`** controla la separación **entre** ítems sin añadir márgenes sobrantes en los extremos externos.
- **`flex-wrap: wrap`** permite que los ítems salten a la siguiente línea cuando no caben, en lugar de encogerse hasta romper el texto.

Cada hijo controla cómo crece o se encoge con la abreviatura `flex: <grow> <shrink> <basis>`. Escribir **`flex: 1`** (equivalente a `1 1 0%`) reparte el espacio del contenedor en partes iguales, independientemente de la longitud inicial del contenido de cada tarjeta.

## Ejemplo trabajado

Veamos cómo construir la barra de navegación y el comparador de tres planes que pasan de fila a columna en móvil:

```css
/* 1. Barra superior: extremos opuestos y centro vertical */
.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  padding: 1rem 1.5rem;
}

.navbar a:focus-visible {
  outline: 2px solid #ffffff;
  outline-offset: 3px;
}

/* 2. Fila de planes: separación limpia con gap */
.plans {
  display: flex;
  gap: 1rem;
  padding: 1.5rem;
}

/* 3. Cada tarjeta ocupa exactamente 1/3 del ancho disponible */
.plan {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

/* 4. Empuja el botón CTA siempre al fondo de la tarjeta */
.plan__cta {
  margin-top: auto;
}

/* 5. En móvil, cambia el eje principal a vertical */
@media (max-width: 600px) {
  .plans {
    flex-direction: column;
  }
}
```

Observa cómo `display: flex` se combina en dos niveles con propósito distinto: `.plans` distribuye las tarjetas en horizontal, mientras cada `.plan` es un contenedor flex vertical para que `margin-top: auto` en `.plan__cta` alinee los tres botones exactamente a la misma altura aunque la descripción del plan central tenga dos líneas más. Además, definir `:focus-visible` en los enlaces del menú garantiza visibilidad del foco al navegar con teclado sin interferir con el clic de ratón.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
| --- | --- | --- |
| Confundir `justify-content` y `align-items` tras cambiar a `flex-direction: column` | Los ítems dejan de centrarse horizontalmente al pasar a móvil | Recuerda que los ejes rotan 90°: en `column`, `justify-content` es vertical y `align-items` horizontal |
| Usar `margin` en hijos en lugar de `gap` en el contenedor | Aparece espacio sobrante en el primer o último ítem, o hay que anularlo con `:last-child` | Declara `gap` en el contenedor flex; se aplica únicamente entre ítems adyacentes |
| Usar `flex-grow: 1` dejando `flex-basis: auto` cuando buscas columnas idénticas | La tarjeta con un título largo queda más ancha que las demás | Usa `flex: 1` (`1 1 0%`) para repartir desde base cero o `flex: 1 1 0` |
| Desbordamiento de textos largos o bloques `<pre>` dentro de un ítem flex | Una columna se estira y provoca scroll horizontal aunque tenga `flex: 1` | Añade `min-width: 0` al ítem flex para anular su mínimo implícito `min-width: auto` |
| Reordenar visualmente elementos críticos con `order` | El foco de teclado (Tab) salta en un orden distinto al que se ve en pantalla | Mantén el orden lógico en el HTML; reserva `order` para ajustes visuales no interactivos |

## Criterio profesional

Flexbox es la herramienta correcta para **componentes de una dimensión** cuyo tamaño depende del contenido o de un reparto flexible: barras de navegación, grupos de botones, cabeceras de tarjeta, listas de etiquetas con `flex-wrap: wrap` y alineación interna de formularios.

No fuerces Flexbox para construir **cuadrículas bidimensionales** donde las filas y las columnas deben alinearse entre sí simultáneamente (un catálogo de 12 productos o un panel de métricas): ahí CSS Grid requiere menos reglas y evita cálculos de anchos con `calc()`. Tampoco confíes en `align-items: stretch` para ocultar diferencias de contenido sin revisar móvil; prueba siempre el componente con textos el doble de largos y en anchos de 360 px.

## Checklist

- [ ] Identificaste cuál es el eje principal (`row` o `column`) antes de elegir `justify-content` y `align-items`.
- [ ] Usas `gap` en el contenedor flex en lugar de márgenes laterales o inferiores con excepciones `:last-child`.
- [ ] Aplicas `flex: 1` cuando necesitas reparto equitativo real y `min-width: 0` si el ítem contiene texto truncable o código.
- [ ] Respetas el orden del DOM para elementos interactivos y mantienes un indicador `:focus-visible` visible en enlaces y botones.
- [ ] Validaste el cambio de orientación o salto de línea (`flex-direction: column` o `flex-wrap: wrap`) en pantallas estrechas.

:::callout[Idea clave]{type="key"}
Flexbox no alinea «horizontal» y «vertical», sino **eje principal** y **eje transversal**: domina esos dos ejes junto con `gap` y `flex: 1` y resolverás cualquier componente unidimensional sin hacks.
:::
