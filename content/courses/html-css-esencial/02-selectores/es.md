---
title: Selectores CSS, cascada y especificidad
slug: selectores-css
objective: Aplicar estilos con selectores CSS precisos respetando la cascada y especificidad sin modificar el HTML.
minutes: 50
---

## Situación real

Trabajas en el frontend de un portal editorial cuyo HTML lo genera un gestor de contenidos (CMS) que no puedes modificar libremente en cada plantilla. Te asignan un ticket sencillo: quitar el subrayado solo a los enlaces de la barra de navegación, cambiar su color al pasar el ratón y dar foco visible con teclado, además de resaltar en negrita únicamente el primer paso de las recetas. Un compañero escribe `a { text-decoration: none !important; }` y borra el subrayado de todos los enlaces dentro de los artículos, reduciendo los clics internos y violando criterios de accesibilidad porque los enlaces dejan de distinguirse del texto normal. Dominar los selectores y la cascada te permite apuntar con bisturí sin tocar el HTML ni recurrir a `!important`.

## El concepto

Cada regla CSS combina un **selector** (qué elementos reciben el estilo) con un bloque de **declaraciones** (`propiedad: valor`). En el día a día profesional, el 95 % de tu precisión nace de combinar cinco familias de selectores:

| Tipo | Sintaxis | Qué selecciona | Peso de especificidad `(a, b, c)` |
|---|---|---|---|
| **Tipo / etiqueta** | `p`, `a`, `li` | Todos los elementos de esa etiqueta | `(0, 0, 1)` |
| **Clase / atributo** | `.destacado`, `[type="email"]` | Elementos con esa clase o atributo | `(0, 1, 0)` |
| **Pseudo-clase** | `:hover`, `:focus-visible`, `:first-child` | Estado interactivo o posición entre hermanos | `(0, 1, 0)` |
| **Combinador** | `nav a` (descendiente), `ol > li` (hijo directo) | Relación estructural entre elementos | Suma de sus partes |
| **ID** | `#cabecera` | Un único elemento con ese `id` (evitar en CSS) | `(1, 0, 0)` |

Cuando dos reglas compiten por la misma propiedad en un mismo elemento, el navegador resuelve el empate aplicando la **cascada** en este orden estricto:

1. **Origen e importancia:** las declaraciones con `!important` vencen a las normales (por eso abusar de `!important` inicia una escalada inmanejable).
2. **Especificidad `(a, b, c)`:** se compara primero `a` (IDs), luego `b` (clases, atributos y pseudo-clases) y finalmente `c` (etiquetas y pseudo-elementos). Ningún número de etiquetas vence a una sola clase: `(0, 1, 0)` gana a `(0, 0, 12)`.
3. **Orden en el archivo:** a igual especificidad, gana **la regla que aparece después**.

Además, propiedades tipográficas como `color`, `font-family` o `line-height` se **heredan** de padre a hijo (salvo cuando la hoja del navegador define un valor propio, como el color y subrayado de `<a>`), mientras que propiedades de caja como `background-color`, `border` o `padding` nunca se heredan.

## Ejemplo trabajado

Supongamos una página de receta con enlaces en `<nav>`, `<main>` y `<footer>`, elementos con clase `.destacado` y una lista ordenada `<ol>` de pasos. Queremos cinco reglas limpias sin editar una sola línea del HTML:

```css
/* 1. Párrafos con gris oscuro legible (especificidad 0,0,1) */
p {
  color: #333333;
}

/* 2. Clase reutilizable en cualquier etiqueta (0,1,0) */
.destacado {
  background-color: #fff3c4;
}

/* 3. Solo enlaces dentro de <nav>: no toca enlaces de <main> ni <footer> (0,0,2) */
nav a {
  text-decoration: none;
}

/* 4. Estado interactivo solo en el menú: ratón y teclado accesible (0,1,2) */
nav a:hover {
  color: #0b6e4f;
}

nav a:focus-visible {
  outline: 2px solid #0b6e4f;
}

/* 5. Solo el primer <li> hijo directo de <ol> (0,1,2) */
ol > li:first-child {
  font-weight: 700;
}
```

Fíjate en dos detalles clave:
- `nav a` tiene especificidad `(0, 0, 2)` y afecta únicamente a los enlaces del menú; los enlaces del cuerpo y el pie mantienen su subrayado por defecto del navegador.
- `ol > li:first-child` combina el combinador de hijo directo `>` con la pseudo-clase estructural `:first-child`, evitando afectar listas anidadas o elementos posteriores.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Usar reglas globales demasiado amplias como `a { text-decoration: none; }` | Los enlaces dentro de párrafos pierden el subrayado y se confunden con texto normal | Acota el contexto con un combinador (`nav a`) en lugar de estilizar toda etiqueta globalmente |
| Resolver conflictos de cascada añadiendo `!important` o selectores `#id` | Cada cambio posterior exige otro `!important` o cadenas largas como `#app .box div p` | Mantén especificidad baja y plana basada en clases y combinadores simples; ordena tus reglas de lo general a lo particular |
| Añadir clases nuevas o `style="..."` en el HTML por cada variación puntual | El marcado se ensucia y se rompe la separación entre contenido y presentación | Aprovecha combinadores (`>`, `+`) y pseudo-clases (`:first-child`, `:not()`, `:focus-visible`) antes de tocar el HTML |
| Estilizar `:hover` olvidando `:focus-visible` (o borrar el foco con `outline: none`) | Quien navega con la tecla Tab no sabe qué enlace o botón tiene el foco activo | Mantén o personaliza un contorno claro con `:focus-visible` que cumpla contraste WCAG AA |
| Confundir `div p` (cualquier descendiente) con `div > p` (solo hijo directo) | El estilo se filtra inesperadamente a componentes o listas anidadas | Usa `>` cuando quieras limitar el alcance exclusivamente al primer nivel de hijos |

## Criterio profesional

Mantener la **especificidad baja y predecible** es el secreto de las hojas de estilo escalables. Evita estilizar con `#id`: un solo ID `(1, 0, 0)` supera a diez clases juntas y vuelve rígido cualquier componente reutilizable. Reserva los `id` para anclas de URL, etiquetas `<label for>` y pruebas, y deja las clases, etiquetas semánticas y pseudo-clases para CSS.

También conviene distinguir `:focus` de **`:focus-visible`**: mientras `:focus` dibuja el contorno incluso al hacer clic con ratón, `:focus-visible` lo muestra cuando el usuario navega con teclado o tecnología de apoyo, ofreciendo una interfaz limpia con ratón y 100 % accesible con teclado (WCAG 2.2 criterio 2.4.7).

## Checklist

- [ ] Acoté cada regla al contexto exacto (por ejemplo `nav a` u `ol > li:first-child`) para evitar efectos colaterales.
- [ ] Evité usar `style="..."` en línea, `#id` en CSS y `!important`.
- [ ] Verifiqué que los elementos excluidos (enlaces de contenido, pasos secundarios) conservan su estilo esperado.
- [ ] Añadí estado visual tanto para ratón (`:hover`) como para teclado (`:focus-visible`).
- [ ] Ordené la hoja de estilo de reglas generales (tipo) a específicas (clases y estados).

:::callout[Idea clave]{type="key"}
La precisión en CSS nace de combinar selectores contextuales con especificidad baja: apunta exactamente a los elementos que debes cambiar sin contaminar el resto de la página ni tocar el HTML.
:::
