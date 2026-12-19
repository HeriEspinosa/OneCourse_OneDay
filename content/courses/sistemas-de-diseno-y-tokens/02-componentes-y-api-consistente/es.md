---
title: Componentes componibles y API accesible
slug: componentes-y-api-consistente
objective: Diseñar APIs de componentes con variantes, tamaños, slots y estados accesibles según WCAG 2.2 AA.
minutes: 45
---

## Evitar la explosión de props con ejes ortogonales y slots

Cuando un componente acumula banderas booleanas para cada solicitud de negocio (`isPrimary`, `isDanger`, `isLarge`, `hasLeftIcon`, `hasFooterDivider`), su API se vuelve frágil y permite combinaciones imposibles como `isPrimary` junto a `isDanger`.

Una API consistente separa las decisiones en **ejes ortogonales** (valores mutuamente excluyentes por eje) y **slots componibles** para la estructura interna:

- **`variant`**: intención visual y jerarquía (`primary`, `secondary`, `ghost`, `danger`).
- **`size`**: escala predefinida de ritmo y altura táctil (`sm`, `md`, `lg`).
- **Slots explícitos**: contenedores semánticos (`icon`, `label`, `header`, `actions`) que dejan al equipo consumidor componer contenido sin exigir una prop nueva por cada caso borde.

| Patrón de API | Ejemplo | Resultado al escalar |
|---|---|---|
| Banderas booleanas | `<Button isPrimary isOutline isBig hasIcon />` | Estados contradictorios y mantenimiento costoso |
| Variantes + tamaños | `data-variant="primary" data-size="md"` | Combinaciones válidas, finitas y predecibles |
| Slots componibles | `<span class="ds-btn__icon">…</span><span class="ds-btn__label">…</span>` | Flexibilidad estructural sin engordar la API |

Exponer variantes y tamaños como atributos `data-*` acopla el CSS a contratos explícitos en lugar de nombres de clase ad hoc, y encaja directamente con primitivas headless modernas y Web Components.

Respeta también la semántica nativa del elemento: una acción in situ siempre renderiza `<button type="button">` (activable con :kbd[Enter] y :kbd[Space]), mientras que una navegación hacia otra URL renderiza `<a href="…">`. Nunca anides elementos interactivos dentro de los slots de un botón o tarjeta clicable.

## Accesibilidad WCAG 2.2 AA integrada de fábrica

La accesibilidad fracasa cuando depende de recordar cada regla en cada pantalla. En un sistema de diseño, el componente base impone el cumplimiento **WCAG 2.2 nivel AA** por defecto:

- **Contraste garantizado**: mínimo **4,5:1** en texto normal y **3:1** en texto grande, bordes de control e indicadores de foco mediante tokens semánticos verificados.
- **Tamaño de objetivo táctil**: WCAG 2.2 (criterio 2.5.8) fija un mínimo de **24×24 CSS px**; en acciones principales conviene apuntar a **44×44 px** (`2.75rem`) para evitar toques fallidos en móvil.
- **Foco visible y no oculto**: aplica `:focus-visible` con `outline` y `outline-offset` usando un token dedicado (`--color-focus-ring`) para cumplir los criterios 2.4.7 y 2.4.11 sin ensuciar el clic con ratón.
- **Iconos y movimiento reducido**: marca iconos decorativos con `aria-hidden="true"`, exige `aria-label` en botones de solo icono y desactiva transiciones dentro de `@media (prefers-reduced-motion: reduce)`.

```css
.ds-btn {
  min-block-size: 2.75rem;
  padding-inline: var(--space-btn-md);
}
.ds-btn:focus-visible {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: 2px;
}
.ds-btn:disabled,
.ds-btn[aria-disabled="true"] {
  opacity: 0.5;
  cursor: not-allowed;
}
```

## Estado deshabilitado: `disabled` frente a `aria-disabled`

Usa el atributo nativo `disabled` cuando la acción no existe en ese contexto y debe salir del orden de tabulación. Emplea `aria-disabled="true"` (bloqueando la acción en el manejador) cuando la persona necesita enfocar el botón con teclado para leer un mensaje que explica por qué no puede continuar.

- `✗` Eliminar el anillo de foco con `outline: none` o bajar la opacidad de un botón activo por debajo de 4,5:1.
- `✓` Centralizar contraste, foco, objetivo mínimo y estados deshabilitados en el componente del sistema para que ningún squad pueda romperlos por omisión.

:::callout[Regla de oro de la API]{type="key"}
Una buena API de componente hace que el camino accesible y coherente con los tokens sea el predeterminado, y que apartarse de él requiera una decisión deliberada y visible en revisión de código.
:::
