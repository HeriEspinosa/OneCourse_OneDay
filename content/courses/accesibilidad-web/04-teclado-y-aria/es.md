---
title: Navegación por teclado y ARIA
slug: navegacion-por-teclado-y-aria
objective: Diseñar componentes interactivos operables con teclado, gestionar el foco en modales y usar ARIA solo donde el HTML no alcanza.
minutes: 50
---

## Situación real

La tienda tiene un menú desplegable, unas pestañas de detalles de producto y una ventana modal para elegir talla, todos hechos a medida con `div`. Nadie los ha probado sin ratón. Al hacerlo, el menú solo se abre al pasar el cursor, las pestañas no responden a las flechas y, al abrir la modal, el foco se queda detrás, en la página. Quien usa teclado, lector de pantalla, control por voz o un conmutador no puede comprar. Te piden arreglar los tres componentes.

## El concepto

**El teclado es la base.** Todas las funciones deben poder usarse con teclado (2.1.1). Sobre el teclado se apoyan también los lectores de pantalla, el control por voz y los conmutadores. Las teclas esperadas son:

| Tecla | Uso |
|---|---|
| Tab / Mayúsculas + Tab | Moverse entre elementos interactivos |
| Enter | Activar enlaces y botones |
| Espacio | Activar botones y marcar casillas |
| Flechas | Moverse dentro de un componente: pestañas, menús, radios |
| Escape | Cerrar menús y modales |

**El orden del foco sigue el DOM.** Si el orden visual y el del código no coinciden, se corrige el HTML. Los valores positivos de `tabindex` rompen el recorrido natural y se evitan; `tabindex="0"` añade un elemento al recorrido y `tabindex="-1"` permite enfocarlo solo por código. Un enlace **«Saltar al contenido principal»** al inicio evita recorrer el menú en cada página (2.4.1), y ningún componente puede atrapar el foco sin una forma de salir (2.1.2).

**Gestionar el foco en las modales.** Al abrir una modal, el foco entra en ella; mientras está abierta, Tab recorre solo su contenido; Escape la cierra; al cerrarla, el foco vuelve al botón que la abrió. El elemento nativo `<dialog>`, abierto con `showModal()`, hace inerte el resto de la página y resuelve buena parte de este comportamiento.

**ARIA: semántica cuando el HTML no alcanza.** ARIA añade roles, estados y propiedades que las tecnologías de apoyo anuncian, pero **no añade comportamiento**: un `div` con `role="button"` se anuncia como botón, pero no recibe foco ni responde a Enter si no lo programas. Usos habituales y correctos:

- `aria-expanded` en el botón que abre un menú o un acordeón.
- `aria-current="page"` en el enlace de la página actual.
- `aria-controls` para relacionar un control con lo que controla.
- **Regiones vivas**, como `role="status"` o `aria-live="polite"`, para anunciar mensajes que aparecen sin mover el foco, como «Añadido al carrito». La región debe existir antes de insertar el texto.

**Patrones de componentes.** La guía de prácticas de autoría de ARIA (*ARIA Authoring Practices Guide*) del W3C describe el comportamiento esperado de pestañas, menús, acordeones o cuadros combinados. En unas pestañas, por ejemplo, el grupo tiene una sola parada de Tab y las flechas cambian de pestaña: es la técnica del *tabindex itinerante*.

**El nombre visible manda.** Criterio 2.5.3: si un botón muestra «Comprar», su nombre accesible debe contener «Comprar». Si un `aria-label` lo sustituye por otro texto, el control por voz deja de funcionar.

## Ejemplo trabajado

**Paso 1. Menú.** El `div` que abría el menú al pasar el ratón pasa a ser un `<button>` con `aria-expanded`, que abre con Enter o Espacio y cierra con Escape devolviendo el foco al botón.

**Paso 2. Pestañas.** Se aplica el patrón del W3C: roles `tablist`, `tab` y `tabpanel`, una sola parada de Tab y flechas para cambiar de pestaña.

**Paso 3. Modal.** La ventana de tallas pasa a `<dialog>` con `showModal()`. El foco entra en el título, Escape la cierra y el foco vuelve al botón «Elegir talla».

**Paso 4. Mensajes.** «Añadido al carrito» se escribe en una región `role="status"` que ya existe en la página.

**Paso 5. Probar.** Una prueba de diez minutos sin ratón y otra con lector de pantalla confirman que se puede elegir talla y comprar.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Menús que solo abren con el ratón | El teclado no llega al contenido | Botón con `aria-expanded` |
| `tabindex` positivos | Recorrido del foco caótico | Orden del DOM y `tabindex="0"` o `-1` |
| Foco que se queda detrás de la modal | Tab recorre la página de fondo | `<dialog>` con `showModal()` |
| `role="button"` sin teclado | No responde a Enter ni Espacio | `<button>` nativo |
| `aria-hidden` sobre elementos enfocables | Foco en elementos «fantasma» | Sacarlos también del orden del foco |
| `aria-label` distinto del texto visible | El control por voz falla | Incluir el texto visible en el nombre |

## Criterio profesional

- **Primero HTML nativo, después ARIA.** Cada `role` que añades es un comportamiento que te comprometes a programar.
- **Sigue patrones conocidos.** Las personas usuarias esperan que unas pestañas funcionen como todas las demás.
- **El foco es tu responsabilidad.** Cada vez que el contenido cambia, decide dónde queda el foco.
- **Prueba sin ratón.** Es la prueba más barata y la que más bloqueos descubre.

## Checklist

- [ ] Todo se puede usar con teclado y el orden del foco es lógico.
- [ ] Existe un enlace para saltar al contenido principal.
- [ ] Las modales gestionan el foco al abrir y cerrar y se cierran con Escape.
- [ ] Los componentes a medida siguen los patrones de la guía de ARIA.
- [ ] Los mensajes dinámicos usan regiones vivas.
- [ ] El nombre accesible contiene el texto visible.

:::callout[Idea clave]{type="key"}
Todo lo que se hace con ratón debe poder hacerse con teclado, en un orden lógico y con el foco siempre bajo control. ARIA solo añade semántica: úsala cuando el HTML nativo no alcanza, siguiendo patrones conocidos y programando el comportamiento que promete.
:::
