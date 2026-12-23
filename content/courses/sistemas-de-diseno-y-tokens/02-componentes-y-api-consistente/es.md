---
title: Componentes componibles y API accesible
slug: componentes-y-api-consistente
objective: Diseñar APIs de componentes con variantes, tamaños, slots y estados accesibles según WCAG 2.2 AA.
minutes: 50
---

## Situación real

El botón del sistema de diseño de Acme tiene 19 propiedades: `isPrimary`, `isDanger`, `isLarge`, `isSmall`, `hasLeftIcon`, `hasRightIcon`, `isOutline` y otras. Un equipo usó `isPrimary` e `isDanger` a la vez y obtuvo un botón rojo con texto azul. Otro quitó el contorno de foco «porque quedaba feo». Y en la aplicación móvil los botones de solo icono no tienen nombre para el lector de pantalla. Rubén, ingeniero del sistema de diseño, debe rediseñar la API del botón para que lo correcto y accesible sea lo más fácil.

## El concepto

**El problema de las banderas.** Cuando un componente acumula una propiedad booleana por cada petición, la API se vuelve frágil y permite combinaciones imposibles, como `isPrimary` e `isDanger` a la vez.

**Ejes ortogonales y slots.** Una API consistente separa las decisiones:

- **`variant`:** la intención visual y la jerarquía (`primary`, `secondary`, `ghost`, `danger`). Un solo valor a la vez.
- **`size`:** una escala fija de tamaños (`sm`, `md`, `lg`).
- **Slots:** huecos con nombre para el contenido (`icon`, `label`), que permiten componer sin crear una propiedad nueva por cada caso.

| Patrón | Ejemplo | Al crecer |
|---|---|---|
| Banderas booleanas | `<Button isPrimary isOutline isBig hasIcon />` | Estados contradictorios |
| Variantes y tamaños | `data-variant="primary" data-size="md"` | Combinaciones finitas y válidas |
| Slots | `<span class="ds-btn__icon">` + `<span class="ds-btn__label">` | Flexibilidad sin engordar la API |

Expresar variantes y tamaños como atributos `data-*` acopla el CSS a un contrato explícito, y encaja con componentes sin estilo (*headless*) y Web Components.

**Respetar la semántica nativa.** Una acción en la propia página es un `<button type="button">`, que se activa con Intro y Espacio. Una navegación a otra URL es un `<a href>`. Nunca se anidan elementos interactivos dentro de un botón.

**Accesibilidad por defecto.** En un sistema de diseño, el componente base garantiza WCAG 2.2 AA sin que cada equipo tenga que recordarlo:

- **Contraste:** 4,5:1 para el texto normal y 3:1 para el texto grande, los bordes de controles y los indicadores de foco, con tokens ya verificados.
- **Tamaño del objetivo:** WCAG 2.2 (criterio 2.5.8) fija un mínimo de 24 × 24 píxeles CSS. Para las acciones principales conviene 44 × 44 (`2.75rem`).
- **Foco visible y no oculto:** `:focus-visible` con un contorno basado en un token de foco, para cumplir los criterios 2.4.7 y 2.4.11 sin molestar a quien usa el ratón.
- **Iconos y movimiento:** `aria-hidden="true"` en iconos decorativos, `aria-label` en botones de solo icono y transiciones desactivadas con `prefers-reduced-motion: reduce`.

**`disabled` frente a `aria-disabled`.** El atributo `disabled` saca el botón del orden de tabulación: es adecuado cuando la acción no existe en ese contexto. `aria-disabled="true"`, bloqueando la acción en el código, mantiene el botón enfocable para que la persona pueda leer por qué no puede continuar.

```css
.ds-btn { min-block-size: 2.75rem; padding-inline: var(--space-btn-md); }
.ds-btn:focus-visible { outline: 2px solid var(--color-focus-ring); outline-offset: 2px; }
.ds-btn:disabled, .ds-btn[aria-disabled="true"] { opacity: 0.5; cursor: not-allowed; }
```

## Ejemplo trabajado

Rubén rediseña el botón.

1. **Auditoría de uso.** De las 19 propiedades, 11 se combinan de forma contradictoria en alguna pantalla. Las peticiones reales se reducen a cuatro intenciones y tres tamaños.
2. **Nueva API.** `variant` con `primary`, `secondary`, `ghost` y `danger`; `size` con `sm`, `md` y `lg`; slots para el icono y la etiqueta. El botón de solo icono es un componente aparte que exige `aria-label`: sin él, no compila.
3. **Accesibilidad de fábrica.** El tamaño mínimo es de 44 píxeles en `md`, el foco usa el token `--color-focus-ring` y no se puede desactivar desde fuera, y las transiciones respetan el movimiento reducido.
4. **Migración.** Un *codemod* traduce automáticamente las combinaciones antiguas válidas, por ejemplo `isPrimary isLarge` a `variant="primary" size="lg"`. Las contradictorias se marcan para revisión manual.
5. **Resultado.** Las incidencias de accesibilidad del botón en las auditorías bajan de 37 a 2, y nadie vuelve a pedir una propiedad nueva en seis meses.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Una propiedad booleana por petición | Combinaciones imposibles | Ejes ortogonales y slots |
| `div` con evento de clic como botón | No accesible por teclado | `<button>` o `<a>` nativos |
| Quitar el contorno de foco | Personas de teclado sin referencia | `:focus-visible` con token |
| Botones de solo icono sin nombre | El lector no anuncia nada | `aria-label` obligatorio |
| `disabled` cuando hay que explicar | No se puede enfocar ni leer el motivo | `aria-disabled` y mensaje |
| Interactivos anidados | Comportamiento impredecible | Un solo elemento interactivo |

## Criterio profesional

Quien diseña componentes con criterio limita la API a ejes ortogonales y slots, de modo que las combinaciones posibles sean siempre válidas. Respeta la semántica nativa y garantiza contraste, tamaño, foco y movimiento reducido desde el componente base. Hace que el camino accesible sea el predeterminado y que apartarse de él requiera una decisión deliberada y visible en la revisión de código.

## Checklist

- [ ] La API usa `variant`, `size` y slots, no banderas.
- [ ] Cada eje admite un solo valor a la vez.
- [ ] Las acciones son `<button>` y las navegaciones `<a>`.
- [ ] El contraste usa tokens verificados.
- [ ] Los objetivos táctiles son de 24 píxeles como mínimo, y 44 en las acciones principales.
- [ ] El foco es visible y usa un token dedicado.
- [ ] Los botones de solo icono exigen `aria-label`.
- [ ] Las transiciones respetan el movimiento reducido.

:::callout[Idea clave]{type="key"}
Una buena API hace que el camino accesible y coherente sea el predeterminado: variantes y tamaños finitos, slots para componer, semántica nativa y accesibilidad WCAG 2.2 AA incorporada en el componente base.
:::
