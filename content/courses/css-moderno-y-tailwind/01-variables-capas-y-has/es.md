---
title: Variables CSS, @layer, propiedades lógicas y :has()
slug: variables-capas-y-has
objective: Organizar la cascada con variables en :root, @layer, propiedades lógicas y :has() sin recurrir a !important.
minutes: 50
---

## Situación real

Lucas mantiene la web de NubeFlow, un SaaS de almacenamiento. La hoja de estilos tiene seis años, 9 000 líneas y 140 declaraciones `!important`. Cada cambio de color obliga a buscar el mismo valor hexadecimal en decenas de sitios, y los estilos de un componente pisan a los de otro según el orden en que se cargan los archivos. Para resaltar la tarjeta del plan recomendado, un *script* añade una clase cuando detecta la etiqueta «Popular» dentro de ella.

La empresa va a lanzarse en mercados de habla árabe y hebrea, que se leen de derecha a izquierda. En la primera prueba, todos los márgenes, rellenos y bordes laterales quedan al revés. Lucas necesita una base de CSS predecible, fácil de cambiar y preparada para cualquier dirección de escritura.

## El concepto

**Variables CSS (*custom properties*).** Se declaran con `--nombre` y se usan con `var(--nombre)`. A diferencia de las variables de un preprocesador, existen en tiempo de ejecución: se heredan, se pueden redefinir en un selector concreto y cambiar con JavaScript o con una *media query*. Declarar los valores de diseño en `:root` (colores, espacios, radios) crea una única fuente de verdad.

**Capas de cascada con `@layer`.** Permiten decidir el orden de prioridad por bloques, independientemente de la especificidad de cada selector:

```css
@layer base, components, utilities;
```

Una regla de una capa posterior gana a otra de una capa anterior aunque tenga menos especificidad. Los estilos **sin capa** ganan a todos los que están en capas, algo importante al combinar CSS propio con librerías. Así, la prioridad deja de depender del orden de carga de los archivos o de añadir selectores más largos.

**Especificidad controlada.** `:where()` tiene especificidad cero y sirve para estilos base fáciles de sobrescribir; `:is()` toma la especificidad de su argumento más fuerte. Con capas y `:where()`, `!important` deja de ser necesario salvo en casos muy concretos.

**`:has()`, el selector relacional.** Selecciona un elemento según lo que contiene o lo que le sigue: `.plan:has(.badge)` aplica estilos a la tarjeta que contiene una etiqueta. Es Baseline desde finales de 2023 y sustituye a muchos *scripts* que solo añadían clases.

**Propiedades lógicas.** En lugar de `left` y `right`, se usan direcciones relativas al flujo del texto: `inline` (dirección de lectura) y `block` (dirección de los párrafos). `padding-inline`, `margin-block-start` o `border-inline-start` se invierten solos cuando el documento usa `dir="rtl"`.

**Anidamiento nativo.** CSS permite anidar reglas sin preprocesador (`.card { &:hover { … } }`), lo que agrupa los estados de un componente.

## Ejemplo trabajado

Lucas empieza por las tarjetas de planes. Declara el orden de capas `@layer base, components;`. En `base`, define en `:root` las variables `--surface: #f8fafc`, `--ink: #0f172a` y `--accent: #1d4ed8`, junto al estilo del `body`.

En `components`, la tarjeta `.plan` usa `background-color: var(--surface)`, `color: var(--ink)`, `padding-inline: 1.25rem`, `padding-block: 1rem` y `border-inline-start: 4px solid #cbd5e1`. La tarjeta recomendada se resalta sin JavaScript:

```css
.plan:has(.badge) {
  border-inline-start-color: var(--accent);
  background-color: #eff6ff;
}
```

Al cambiar la página a `dir="rtl"`, el borde de color y los rellenos pasan al lado derecho sin tocar el CSS. Después extiende el patrón al resto del sitio: sustituye los valores repetidos por variables (de 46 colores distintos pasa a 12 variables), mueve cada componente a la capa `components`, el *reset* a `base` y las clases de utilidad a `utilities`. Las 140 declaraciones `!important` bajan a 3, todas en utilidades que deben ganar siempre. El *script* que marcaba la tarjeta popular desaparece.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Valores repetidos a mano | Cambios lentos e inconsistentes | Variables en `:root` |
| Ganar la cascada con `!important` | Escalada de prioridades imposible de mantener | Capas con `@layer` y `:where()` |
| Depender del orden de carga de archivos | Estilos que cambian al reordenar imports | Orden de capas explícito |
| `left`, `right`, `margin-left` | Diseño roto en idiomas de derecha a izquierda | Propiedades lógicas |
| JavaScript solo para añadir clases según el contenido | Más código y parpadeos | `:has()` |

## Criterio profesional

Diseña la cascada antes de escribir estilos. Decide qué capas existen y en qué orden, y deja que cada regla viva en la que le corresponde. La especificidad debería ser baja y predecible; si necesitas un selector larguísimo o `!important`, probablemente la regla está en la capa equivocada.

Usa variables para todo valor de diseño que pueda repetirse o cambiar. Además de facilitar el mantenimiento, preparan el terreno para temas, modo oscuro y personalización por cliente.

Escribe en propiedades lógicas por defecto, aunque hoy solo publiques en idiomas de izquierda a derecha. Cuesta lo mismo y evita una reescritura el día que llegue otro mercado.

## Checklist

- [ ] Los valores de diseño viven en variables en `:root`.
- [ ] El orden de capas está declarado al principio de la hoja de estilos.
- [ ] No hay `!important` salvo en utilidades justificadas.
- [ ] Los espacios y bordes laterales usan propiedades lógicas.
- [ ] Los estilos que dependen del contenido usan `:has()` en lugar de JavaScript.

:::callout[Idea clave]{type="key"}
Haz la cascada predecible: valores de diseño en variables de `:root`, prioridades declaradas con `@layer` en lugar de `!important`, propiedades lógicas que funcionan en cualquier dirección de escritura y `:has()` para estilar según el contenido sin JavaScript.
:::
