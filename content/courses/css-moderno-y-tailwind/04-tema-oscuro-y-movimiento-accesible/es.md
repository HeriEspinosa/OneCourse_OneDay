---
title: Tema oscuro semántico, accesibilidad WCAG 2.2 y cero CLS
slug: tema-oscuro-y-movimiento-accesible
objective: Implementar temas claro y oscuro con tokens semánticos, contraste WCAG 2.2 AA, :focus-visible, movimiento reducido y cero CLS.
minutes: 50
---

## Situación real

Alba es desarrolladora en una aplicación de banca personal. El equipo añadió un modo oscuro invirtiendo los colores con un filtro y duplicando reglas con un prefijo `.dark`. El resultado tiene textos gris sobre gris ilegibles, enlaces que desaparecen y, al cargar, un destello blanco de medio segundo antes de aplicar el tema oscuro. Los usuarios de teclado no ven dónde está el foco, porque un *reset* eliminó todos los contornos.

Además, la página de inicio tiene una animación de tarjetas que gira y se desplaza, y algunos usuarios con trastornos vestibulares se han quejado de mareos. Y las imágenes de cabecera no reservan espacio: al cargar empujan todo el contenido hacia abajo, y los usuarios pulsan el botón equivocado. Alba quiere temas sólidos, accesibles y estables.

## El concepto

**Tokens semánticos.** En lugar de usar colores por su nombre (`--blue-700`), los componentes usan tokens por su función: `--surface`, `--text`, `--accent`, `--border`. Cada tema reasigna esos tokens, y los componentes no cambian. Un tema oscuro no es invertir colores: es elegir otra paleta con su propio contraste, normalmente con fondos no del todo negros y acentos más claros.

**`color-scheme` y `light-dark()`.** La propiedad `color-scheme: light dark` indica al navegador que la página admite ambos esquemas, de modo que los controles nativos, las barras de desplazamiento y los campos de formulario se adaptan. La función `light-dark(claro, oscuro)` elige el valor según el esquema activo.

**Preferencia del sistema y elección manual.** El tema por defecto sigue `prefers-color-scheme`, y un selector permite al usuario forzarlo con un atributo como `data-theme="dark"` en `<html>`. Para evitar el destello inicial, el atributo se aplica con un pequeño *script* en línea antes de pintar la página, o desde el servidor con la preferencia guardada.

**Contraste según WCAG 2.2 AA.**

| Elemento | Contraste mínimo |
|---|---|
| Texto normal | 4,5:1 |
| Texto grande (24 px, o 18,66 px en negrita) | 3:1 |
| Componentes de interfaz e indicadores de foco | 3:1 frente a lo adyacente |

Cada tema debe cumplirlos por separado; un acento que funciona sobre blanco puede fallar sobre fondo oscuro.

**Foco visible.** `:focus-visible` muestra un indicador cuando se navega con teclado sin molestar a quien usa ratón. Nunca se elimina el contorno sin sustituirlo. WCAG 2.2 añade que el elemento con foco no debe quedar totalmente tapado por otros elementos, como cabeceras fijas, y que los objetivos táctiles tengan al menos 24 × 24 píxeles.

**Movimiento reducido.** `@media (prefers-reduced-motion: reduce)` permite quitar o suavizar animaciones de desplazamiento, giro y paralaje para quien lo ha pedido en su sistema.

**Cero CLS.** El desplazamiento acumulado de diseño (CLS) mide cuánto se mueve el contenido mientras carga. Las imágenes y vídeos reservan su espacio con los atributos `width` y `height` o con `aspect-ratio`.

## Ejemplo trabajado

Alba define en `:root` `color-scheme: light dark` y los tokens `--surface: #ffffff`, `--text: #0f172a` y `--accent: #1d4ed8`. En `[data-theme="dark"]` declara `color-scheme: dark` y reasigna `--surface: #0f172a`, `--text: #f8fafc` y `--accent: #93c5fd`. Comprueba los pares: el texto oscuro sobre blanco y el texto claro sobre el fondo oscuro superan ampliamente 4,5:1, y el acento claro sobre el fondo oscuro también. El panel usa solo tokens: `background-color: var(--surface)` y `color: var(--text)`.

Un *script* de tres líneas en el `<head>` lee la preferencia guardada o la del sistema y pone `data-theme` antes de pintar: el destello desaparece.

Los botones `.accion` reciben `min-block-size: 2.75rem` para un área táctil cómoda y un foco claro: `outline: 2px solid var(--accent)` con `outline-offset: 2px` en `:focus-visible`. Las tarjetas mantienen `transition: transform 0.2s ease`, pero dentro de `@media (prefers-reduced-motion: reduce)` pasa a `transition: none`.

Las imágenes de cabecera reciben `width="640"` y `height="360"` en el HTML y `aspect-ratio: 16 / 9` en CSS. El CLS medido de la página de inicio baja de 0,21 a 0,01, por debajo del umbral de 0,1 considerado bueno.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Invertir colores con filtros | Contrastes impredecibles e imágenes alteradas | Paleta oscura con tokens semánticos |
| Duplicar reglas con `.dark` en cada componente | Mantenimiento doble | Reasignar tokens por tema |
| Aplicar el tema tras cargar | Destello del tema equivocado | *Script* en línea o tema desde el servidor |
| `outline: none` sin sustituto | Usuarios de teclado perdidos | `:focus-visible` con contraste 3:1 |
| Imágenes sin dimensiones | Saltos de diseño y clics erróneos | `width`, `height` y `aspect-ratio` |

## Criterio profesional

Diseña los temas desde la función de cada color, no desde su tono. Con tokens semánticos, añadir un tercer tema, por ejemplo de alto contraste, consiste en reasignar valores, no en tocar componentes.

Verifica la accesibilidad en cada tema por separado y con herramientas: el contraste, el foco y el área táctil se rompen con facilidad al cambiar una paleta. Incluye estas comprobaciones en las pruebas automáticas y en la revisión visual.

Respeta las preferencias del usuario como requisito, no como extra: esquema de color, movimiento reducido y zoom. Son ajustes que alguien eligió por una razón, a menudo de salud.

## Checklist

- [ ] Los componentes solo usan tokens semánticos.
- [ ] Cada tema cumple los contrastes de WCAG 2.2 AA.
- [ ] El tema se aplica antes de pintar, sin destello.
- [ ] El foco es visible con `:focus-visible` y las áreas táctiles son suficientes.
- [ ] Las animaciones respetan `prefers-reduced-motion` y las imágenes reservan su espacio.

:::callout[Idea clave]{type="key"}
Construye los temas con tokens semánticos que cada tema reasigna, comprueba el contraste en cada uno, aplica el tema antes de pintar, haz visible el foco, respeta el movimiento reducido y reserva el espacio de imágenes para mantener el CLS en cero.
:::
