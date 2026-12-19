---
title: Retículas responsivas, objetivos táctiles y los 5 estados de UI
slug: reticulas-y-estados-de-interfaz
objective: Diseñar retículas responsivas con objetivos táctiles WCAG 2.2 y maquetar los 5 estados reales de interfaz.
minutes: 50
---

## Anatomía de una retícula responsiva

Una retícula ordena el espacio horizontal para que los elementos se alineen de forma predecible en cualquier pantalla. Se compone de tres piezas: **columnas** (pistas flexibles donde se apoyan los bloques), **canalones o *gutters*** (separación fija tomada de la escala de 8 px) y **márgenes exteriores** (respiro contra los bordes del *viewport*).

| Rango de pantalla | Columnas | Canalón (`gap`) | Margen exterior | Patrón recomendado |
|---|---|---|---|---|
| Móvil (`< 640 px`) | 4 | `16 px` | `16 px` | Una columna apilada (`1fr`) con foco en la acción principal |
| Tablet (`640–1023 px`) | 8 | `20–24 px` | `24–32 px` | Dos columnas equilibradas o panel lateral colapsable |
| Escritorio (`≥ 1024 px`) | 12 | `24 px` | Centrado (`max 1280 px`) | Tres o cuatro tarjetas por fila; máximo ancho controlado |

Para colecciones homogéneas de tarjetas, CSS Grid permite tanto transiciones por `@media` como retículas intrínsecas (`grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr))`) que nunca provocan desbordamiento horizontal en móviles estrechos de `320 px`.

## Objetivos táctiles y ergonomía WCAG 2.2

Los botones diminutos y los iconos pegados multiplican los errores de pulsación en móvil y en personas con movilidad reducida. **WCAG 2.2 nivel AA** introdujo el criterio **2.5.8 (Tamaño del objetivo — Mínimo)**:

- **Mínimo obligatorio AA**: **24 × 24 píxeles CSS** para controles interactivos (o un círculo de 24 px libre alrededor sin solapar otro objetivo).
- **Recomendación ergonómica móvil** (WCAG 2.5.5 AAA, guías iOS/Android): **44 × 44 px** a **48 × 48 px** para botones principales y enlaces táctiles, con al menos **`8 px`** de separación entre controles vecinos.
- **Foco visible no oculto** (WCAG 2.4.7 y 2.4.11): mantén siempre un anillo visible con `:focus-visible` (`outline` + `outline-offset`) y asegúrate de que cabeceras fijas no tapen el control enfocado.

## Los 5 estados reales de cualquier interfaz

Diseñar solo la pantalla llena de datos perfectos provoca fallos directos en producción. Toda vista basada en datos (modelo de Scott Hurff) debe especificar cinco estados desde el primer boceto en Figma hasta el código:

| Estado | Cuándo ocurre | Qué debe resolver el diseño |
|---|---|---|
| **Ideal** | Datos completos y equilibrados | Jerarquía limpia, acciones claras y densidad cómoda |
| **Vacío (*Empty*)** | Primer uso o búsqueda sin resultados | Explicar brevemente por qué está vacío e incluir un botón (CTA) para crear el primer registro o limpiar filtros |
| **Carga (*Loading*)** | Petición en vuelo | Esqueletos (*skeletons*) con altura reservada (`CLS ≤ 0,1`) y `aria-busy="true"` |
| **Parcial (*Partial*)** | Uno o dos ítems, textos largos o sin imagen | Comprobar que la retícula no se deforma y definir truncamiento o *fallback* visual |
| **Error** | Fallo de red, permisos o validación | Mensaje claro sin jerga («Error 500»), `role="alert"` y botón directo para reintentar |

```html
<section class="loading-state" aria-busy="true">
  <div class="skeleton"></div>
</section>
<section class="error-state" role="alert">
  <p>No pudimos cargar tus proyectos. Revisa tu conexión.</p>
  <button class="action-btn" type="button">Reintentar</button>
</section>
```

- `✗` Mostrar una pantalla en blanco cuando no hay resultados, o un *spinner* sin altura reservada que hace saltar toda la interfaz al llegar los datos (mal *Cumulative Layout Shift*).
- `✓` Reservar cajas de esqueleto proporcionales, ofrecer recuperación inmediata en vacío y error, y garantizar objetivos ≥ `24 × 24 px` (ideal `44 × 44 px` en acciones principales).

:::callout[Empieza la revisión de diseño por los estados vacío y error]{type="info"}
El estado vacío decide la activación de usuarios nuevos y el estado de error protege la confianza cuando la red falla. Documentar los cinco estados antes de pasar a desarrollo evita la mayoría del retrabajo durante las pruebas.
:::
