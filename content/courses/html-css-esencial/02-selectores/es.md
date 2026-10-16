---
title: Selectores CSS con precisión
slug: selectores-css
objective: Aplicar estilos con selectores de tipo, clase, descendiente, posición y estado sin modificar el HTML.
minutes: 40
---

## Una regla CSS = a quién + qué

```css
nav a {
  text-decoration: none;
  color: #0b6e4f;
}
```

El **selector** (`nav a`) dice *a quién* se aplica la regla; las **declaraciones** dicen *qué* cambia. Escribir buen CSS es, sobre todo, elegir el selector justo: ni tan amplio que afecte a todo, ni tan concreto que obligue a tocar el HTML.

## Los selectores que usarás el 90 % del tiempo

| Selector | Elige | Ejemplo |
|---|---|---|
| Tipo | todas las etiquetas de ese tipo | `p` |
| Clase | los elementos con esa clase | `.destacado` |
| Descendiente | los de dentro de otro | `nav a` (solo los enlaces del menú) |
| Posición | según su lugar entre hermanos | `li:first-child` |
| Estado | según lo que hace el usuario | `a:hover` (al pasar el ratón) |

Se combinan: `nav a:hover` significa «los enlaces del menú, cuando el ratón está encima».

## Cuando dos reglas chocan: especificidad

Si dos reglas le dan un valor distinto al mismo elemento, gana la **más específica**: un id (`#x`) pesa más que una clase o un estado (`.x`, `:hover`), y estos más que una etiqueta (`p`). Con la misma especificidad, gana **la que va después**. Por eso `nav a { color: verde }` vence a `a { color: azul }` aunque esté antes.

:::callout[No toques el HTML para dar estilo]{type="key"}
Si para pintar algo necesitas añadir una clase o un `style="…"`, primero busca un selector que ya lo alcance. El HTML describe el contenido; el CSS decide cómo se ve. Separarlos es lo que hace un sitio fácil de mantener.
:::

En la práctica darás estilo a una página **sin cambiar ni una línea de su HTML**. Se comprobará el resultado, no el selector exacto que escribas: cualquier selector correcto vale, pero si tu regla alcanza elementos que no debía, se notará.
