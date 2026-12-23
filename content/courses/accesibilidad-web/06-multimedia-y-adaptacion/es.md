---
title: Multimedia, movimiento y adaptación del contenido
slug: multimedia-movimiento-y-adaptacion
objective: Aplicar subtítulos, transcripciones, control del movimiento y diseño adaptable para que el contenido funcione con cualquier ajuste.
minutes: 50
---

## Situación real

La tienda prepara una campaña con vídeos de producto, un carrusel de ofertas que avanza solo, animaciones de paralaje y una lista de deseos que se reordena arrastrando. En una prueba previa, una persona sorda no entendió los vídeos, otra con trastorno vestibular tuvo que cerrar la página por mareo y una persona con baja visión, con el zoom al 400 %, tenía que desplazarse en horizontal en cada línea. Te piden que la campaña llegue a todo el mundo sin renunciar a ser atractiva.

## El concepto

**Alternativas para audio y vídeo:**

| Contenido | Necesita | Criterio |
|---|---|---|
| Solo audio grabado, como un pódcast | Transcripción | 1.2.1 (A) |
| Vídeo grabado con audio | Subtítulos sincronizados | 1.2.2 (A) |
| Vídeo con información visual que no se narra | Audiodescripción | 1.2.5 (AA) |
| Directo con audio | Subtítulos en directo | 1.2.4 (AA) |

Los subtítulos automáticos son un buen borrador, pero sin revisión cambian nombres, cifras y significados. Lo más eficaz es **narrar lo visual desde el guion**: si la locución dice «pulsa el botón azul de encendido», no hace falta una audiodescripción aparte. El reproductor también debe ser accesible: controles con teclado, subtítulos que se pueden activar y nada de reproducción automática con sonido.

**Movimiento bajo control:**

- El audio que se reproduce solo durante más de tres segundos necesita un control para pausarlo o detenerlo (1.4.2).
- Lo que se mueve, parpadea o se actualiza solo durante más de cinco segundos, como un carrusel, debe poder pausarse, detenerse u ocultarse (2.2.2).
- Nada debe destellar más de tres veces por segundo (2.3.1), por riesgo de crisis epilépticas.
- La media query **`prefers-reduced-motion`** indica que la persona pidió reducir las animaciones en su sistema; el diseño debe funcionar igual de bien sin ellas.

**Contenido que se adapta:**

- **Redimensionar texto (1.4.4):** al 200 % no se pierde contenido ni funciones.
- **Reajuste (1.4.10):** a 320 píxeles CSS de ancho, que equivale a un zoom del 400 % en una pantalla de 1 280 px, se lee sin desplazamiento horizontal, salvo tablas de datos, mapas o gráficos complejos.
- **Espaciado de texto (1.4.12):** con más interlineado y espaciado entre letras y palabras, nada se corta ni se solapa. Las alturas fijas son la causa habitual.
- **Orientación (1.3.4):** no se bloquea en vertical u horizontal, salvo que sea esencial.

**Arrastrar y la carga cognitiva.** WCAG 2.2 añadió **2.5.7 Movimientos de arrastre (AA)**: todo lo que se hace arrastrando debe poder hacerse con un solo puntero, por ejemplo con botones de subir y bajar. Y **3.2.6 Ayuda coherente (A)**: si hay un enlace de ayuda o contacto, aparece siempre en el mismo lugar. Lenguaje claro, navegación coherente y límites de tiempo ampliables ayudan especialmente a personas con discapacidad cognitiva.

**Tiempo suficiente.** Si una oferta o una sesión caduca, la persona debe poder desactivar, ajustar o ampliar el límite antes de que termine (2.2.1), salvo que sea esencial, como en una subasta en directo.

## Ejemplo trabajado

**Paso 1. Guion.** Los vídeos se reescriben para narrar cada paso visual; así no necesitan audiodescripción aparte.

**Paso 2. Subtítulos y transcripción.** Se generan subtítulos automáticos, una persona los revisa y cada vídeo se publica con su transcripción.

**Paso 3. Movimiento.** El carrusel tiene botón de pausa y se detiene al recibir el foco. Con `prefers-reduced-motion`, el paralaje se sustituye por imágenes estáticas.

**Paso 4. Adaptación.** Se cambian las alturas fijas por alturas mínimas y la rejilla pasa a una columna en anchos pequeños. A 320 px no hay desplazamiento horizontal.

**Paso 5. Arrastrar.** La lista de deseos añade botones «Subir» y «Bajar» en cada elemento, sin quitar el arrastre.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Vídeos sin subtítulos | Contenido inaccesible sin sonido | Subtítulos revisados |
| Subtítulos automáticos sin revisar | Errores de significado | Revisión humana |
| Carrusel sin pausa | Contenido que se escapa | Controles de pausa y detención |
| Animaciones obligatorias | Mareo o distracción | `prefers-reduced-motion` |
| Alturas fijas | Texto cortado al ampliar el espaciado | Alturas mínimas y diseño flexible |
| Solo arrastrar | Imposible para algunas personas | Alternativa con un solo puntero |

## Criterio profesional

- **Planifica la accesibilidad en la producción.** Narrar lo visual desde el guion es más barato que añadirlo después.
- **El movimiento es opcional.** Aporta, pero nunca debe ser imprescindible.
- **Diseña para cualquier tamaño.** El zoom y el espaciado son ajustes reales de muchas personas.
- **Ofrece siempre otra forma.** Para cada gesto complejo, una alternativa sencilla que cualquiera pueda usar.

## Checklist

- [ ] Los vídeos tienen subtítulos revisados y los audios, transcripción.
- [ ] La información visual importante se narra o se audiodescribe.
- [ ] El contenido en movimiento se puede pausar y nada destella.
- [ ] El diseño respeta `prefers-reduced-motion`.
- [ ] A 320 px de ancho y con más espaciado no se pierde contenido.
- [ ] Todo lo que se arrastra tiene una alternativa con un solo puntero.

:::callout[Idea clave]{type="key"}
El contenido accesible ofrece siempre otra vía: subtítulos y transcripciones para el audio, narración para lo visual, control sobre el movimiento y un diseño que se adapta al zoom, al espaciado y a cualquier forma de interactuar.
:::
