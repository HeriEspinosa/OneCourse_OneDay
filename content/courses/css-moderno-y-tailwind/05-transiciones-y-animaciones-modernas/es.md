---
title: View Transitions, @starting-style y animaciones por scroll
slug: transiciones-y-animaciones-modernas
objective: Aplicar View Transitions, @starting-style y animaciones vinculadas al scroll con propiedades eficientes y respeto al movimiento reducido.
minutes: 50
---

## Situación real

Nuria trabaja en la web de una tienda de decoración. El equipo de diseño quiere que, al abrir un producto, la foto «viaje» desde la cuadrícula hasta la ficha, que los menús y diálogos aparezcan con una transición suave y que una barra indique el progreso de lectura en los artículos del blog. La primera versión usa una librería de animación de 45 KB, escucha el evento `scroll` para mover la barra y anima `width` y `top`.

En móviles de gama media, el desplazamiento va a tirones, la métrica INP empeora y los diálogos aparecen de golpe porque no se puede animar algo que pasa de `display: none` a visible. Nuria quiere el mismo efecto con menos código, más fluido y sin molestar a quien prefiere menos movimiento.

## El concepto

**Qué animar.** El navegador puede animar `transform` y `opacity` en el compositor, sin recalcular el diseño ni repintar la página. Animar `width`, `height`, `top` o `margin` obliga a recalcular el diseño en cada fotograma y produce tirones. Regla práctica: mueve con `transform` y aparece o desaparece con `opacity`.

**View Transitions.** La API de transiciones de vista anima el cambio entre dos estados de la página. Dentro de un mismo documento, se envuelve la actualización en `document.startViewTransition()`, y el navegador captura el estado anterior y el nuevo y los funde. Asignando el mismo `view-transition-name` a un elemento en ambos estados, por ejemplo la foto del producto, el navegador anima su posición y tamaño entre uno y otro. Las transiciones dentro de un documento están disponibles en todos los navegadores principales desde finales de 2025; las transiciones entre páginas distintas usan `@view-transition { navigation: auto; }` y conviene comprobar su soporte antes de depender de ellas.

**`@starting-style` y transiciones discretas.** Un elemento que pasa de `display: none` a visible no tiene un estado anterior desde el que animar. `@starting-style` define ese estado inicial, y `transition-behavior: allow-discrete` permite que propiedades como `display` u `overlay` participen en la transición. Así se animan la entrada y la salida de diálogos y *popovers* solo con CSS.

**Animaciones vinculadas al scroll.** Con `animation-timeline: scroll()`, una animación avanza según el desplazamiento de un contenedor, y con `animation-timeline: view()`, según la visibilidad de un elemento. Funcionan sin JavaScript y fuera del hilo principal. Con la activación por defecto en Firefox 159, en diciembre de 2026, pasaron a estar disponibles en todos los navegadores principales.

**Movimiento reducido.** Toda animación de desplazamiento, giro o zoom se desactiva o se sustituye por un fundido dentro de `@media (prefers-reduced-motion: reduce)`. Para las View Transitions, se puede omitir la animación o acortarla a un fundido simple.

## Ejemplo trabajado

Nuria rehace las tres animaciones sin librería.

**Cuadrícula a ficha:** la navegación interna llama a `document.startViewTransition(() => renderProduct(id))`. La foto de la tarjeta y la de la ficha comparten `view-transition-name: product-photo`, de modo que la imagen se desplaza y crece hasta su posición nueva. Si el navegador no admite la API, la página cambia sin animación: es una mejora progresiva.

**Diálogos:** el diálogo usa `opacity` y `transform: translateY(8px)` como estado de salida, `@starting-style` con esos mismos valores como estado de entrada y `transition: opacity 0.2s, transform 0.2s, display 0.2s allow-discrete, overlay 0.2s allow-discrete`. Entra y sale con suavidad sin una línea de JavaScript.

**Barra de lectura:** sustituye el código que escuchaba `scroll` por una animación `scaleX` de 0 a 1 con `animation-timeline: scroll(root)`. La barra se mueve con `transform`, en el compositor.

Todo el movimiento queda dentro de una regla que lo desactiva con `prefers-reduced-motion: reduce`, donde la foto simplemente aparece con un fundido. Resultado: 45 KB menos de JavaScript, el desplazamiento deja de dar tirones y el INP del listado mejora de 310 a 170 ms en móviles de gama media.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Animar `width`, `top` o `margin` | Recalcular el diseño en cada fotograma | `transform` y `opacity` |
| Escuchar `scroll` en JavaScript para animar | Tirones y peor INP | `animation-timeline: scroll()` o `view()` |
| Librerías pesadas para transiciones simples | Más JavaScript que descargar y ejecutar | View Transitions y CSS nativo |
| Diálogos que aparecen de golpe | Experiencia brusca | `@starting-style` con `allow-discrete` |
| Ignorar `prefers-reduced-motion` | Mareos y malestar en algunos usuarios | Desactivar o reducir a un fundido |

## Criterio profesional

Usa la animación para explicar, no para decorar. Una foto que viaja de la cuadrícula a la ficha ayuda a entender dónde se está; una tarjeta que gira al cargar solo distrae y cuesta rendimiento.

Prefiere las capacidades nativas del navegador y trátalas como mejora progresiva: si una API no está disponible, la página debe funcionar igual, solo que sin la animación.

Mide antes y después. Las animaciones afectan a métricas reales como INP y a la batería de los móviles. Una animación que empeora la respuesta de la página no compensa por bonita que sea.

## Checklist

- [ ] Las animaciones usan `transform` y `opacity`.
- [ ] Los cambios de vista usan View Transitions como mejora progresiva.
- [ ] Diálogos y *popovers* animan su entrada con `@starting-style`.
- [ ] Las animaciones ligadas al desplazamiento no usan eventos `scroll`.
- [ ] Todo el movimiento respeta `prefers-reduced-motion`.

:::callout[Idea clave]{type="key"}
Anima solo `transform` y `opacity`, usa View Transitions para los cambios de vista, `@starting-style` para que los elementos entren y salgan con suavidad y `animation-timeline` en lugar de eventos `scroll`, siempre como mejora progresiva y respetando el movimiento reducido.
:::
