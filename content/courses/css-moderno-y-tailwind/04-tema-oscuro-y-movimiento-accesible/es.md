---
title: Tema oscuro semántico, accesibilidad WCAG 2.2 y cero CLS
slug: tema-oscuro-y-movimiento-accesible
objective: Implementar temas claro y oscuro con tokens semánticos, contraste WCAG 2.2 AA, :focus-visible, movimiento reducido y cero CLS.
minutes: 45
---

## Tokens primitivos frente a tokens semánticos

El error más común al añadir modo oscuro es esparcir sobrescrituras componente por componente (`.dark .card`, `.dark .modal`, `.dark .btn`). Esa estrategia duplica el CSS y provoca inconsistencias visuales cada vez que aparece un componente nuevo.

La arquitectura profesional separa los tokens en dos capas: **primitivos** (valores de paleta neutros) y **semánticos** (roles de superficie, texto, borde y acento). Los componentes solo leen tokens semánticos; el cambio de tema únicamente reasigna esa capa en un bloque central.

| Capa | Ejemplo de token | Rol claro (`:root`) | Rol oscuro (`[data-theme="dark"]`) |
|---|---|---|---|
| Superficie base | `--surface` | `#ffffff` | `#0f172a` |
| Texto principal | `--text` | `#0f172a` | `#f8fafc` |
| Texto secundario | `--text-muted` | `#475569` | `#cbd5e1` |
| Acento interactivo | `--accent` | `#1d4ed8` | `#93c5fd` |

## Cambio de tema con `data-theme` y `color-scheme`

Usar el atributo `data-theme="dark"` en `<html>` (o en una sección aislada de vista previa) permite combinar la preferencia del sistema (`prefers-color-scheme`) con un selector manual del usuario. Declara siempre `color-scheme: light dark` en `:root` (y `color-scheme: dark` dentro del tema oscuro) para que el navegador adapte barras de desplazamiento, campos de formulario y autocompletado nativos sin destellos blancos. Cuando no necesitas múltiples variantes de superficie, la función nativa `light-dark(valorClaro, valorOscuro)` simplifica pares binarios en una sola línea.

```css
:root {
  color-scheme: light dark;
  --surface: #ffffff;
  --text: #0f172a;
  --accent: #1d4ed8;
}

[data-theme="dark"] {
  color-scheme: dark;
  --surface: #0f172a;
  --text: #f8fafc;
  --accent: #93c5fd;
}
```

## Contraste WCAG 2.2 AA, tamaño táctil y `:focus-visible`

Un tema oscuro elegante que reduce contraste falla en pantallas móviles o con luz ambiente. **WCAG 2.2 AA** fija criterios verificables:

| Requisito WCAG 2.2 AA | Umbral obligatorio | Implementación práctica |
|---|---|---|
| Texto normal (1.4.3) | Contraste **≥ 4,5:1** | Evitar grises claros sobre blanco o tonos apagados sobre `#0f172a` |
| Texto grande y UI (1.4.11) | Contraste **≥ 3:1** | Bordes de inputs, iconos funcionales y anillos de foco |
| Tamaño de objetivo (2.5.8) | Mínimo **24×24 CSS px** | Recomendable `min-block-size: 2.75rem` (44 px) en botones táctiles |
| Foco no oculto (2.4.11) | Visible sin taparse | `scroll-margin-top` ante cabeceras fijas + `:focus-visible` claro |

- `✗` `button:focus { outline: none; }` — deja ciego a quien navega con teclado.
- `✓` `button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }` — muestra un anillo de alto contraste al tabular sin añadir ruido visual al clic de ratón.

## Movimiento respetuoso y estabilidad visual (`CLS ≤ 0,1`)

Los desplazamientos intensos, efectos parallax y paneles deslizantes pueden provocar mareo vestibular en personas sensibles. Respeta siempre `@media (prefers-reduced-motion: reduce)` anulando transiciones de desplazamiento, pausando animaciones decorativas y dejando solo cambios instantáneos o fundidos sutiles de opacidad. Cuando el movimiento está permitido, anima propiedades compuestas por la GPU (`transform`, `opacity`) en lugar de propiedades que disparan reflow (`top`, `left`, `width`, `height`).

Para cumplir **Core Web Vitals (`CLS ≤ 0,1` en p75)**, reserva el espacio exacto de cada imagen, tarjeta y recurso embebido antes de que termine la descarga mediante los atributos HTML `width` y `height` combinados con `aspect-ratio` en CSS:

```css
.hero {
  inline-size: 100%;
  height: auto;
  aspect-ratio: 16 / 9;
  object-fit: cover;
}

@media (prefers-reduced-motion: reduce) {
  .card {
    transition: none;
  }
}
```

:::callout[Nunca elimines el indicador de foco sin reemplazo]{type="warning"}
Quitar el `outline` nativo para «limpiar» la interfaz rompe el criterio WCAG 2.4.7 y 2.4.11. Si el borde por defecto no encaja con tu marca, personalízalo con `:focus-visible`, `outline` de al menos `2px` y `outline-offset` que mantenga contraste ≥ 3:1 tanto en modo claro como oscuro.
:::
