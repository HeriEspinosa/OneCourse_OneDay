---
title: Tailwind CSS v4, motor Oxide y configuración @theme
slug: tailwind-v4-y-theme
objective: Configurar sistemas de diseño en Tailwind CSS v4 mediante @import, @theme, variables CSS, oklch y variantes @container.
minutes: 45
---

## Qué cambió con el motor Oxide

Tailwind CSS v4 abandonó el pipeline clásico de PostCSS con configuración en JavaScript para construir **Oxide**, un motor escrito en **Rust** integrado con **Lightning CSS**. Las compilaciones completas pasan a ser varias veces más rápidas y las incrementales bajan al rango de microsegundos. Además, el motor gestiona `@import`, anidamiento CSS y prefijos de navegador de forma nativa, y detecta los archivos fuente automáticamente respetando `.gitignore` (puedes añadir rutas externas de paquetes con `@source`).

## Configuración CSS-first con `@theme`

En lugar de mantener un `tailwind.config.js` paralelo y tres directivas `@tailwind`, el punto de entrada pasa a ser una sola línea CSS y los tokens del sistema de diseño se declaran en `@theme`:

```css
@import "tailwindcss";

@theme {
  --color-brand: oklch(0.56 0.21 255);
  --color-surface: oklch(0.99 0.005 250);
  --font-display: "Plus Jakarta Sans", system-ui, sans-serif;
  --breakpoint-3xl: 120rem;
}

@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));
```

Cada variable definida dentro de `@theme` cumple una doble función:

1. **Genera utilidades de Tailwind** según su espacio de nombres (`--color-brand` crea `bg-brand`, `text-brand`, `border-brand`; `--font-display` crea `font-display`).
2. **Se expone como variable CSS nativa en `:root`**, disponible en tiempo de ejecución para librerías externas, gráficos SVG, Web Components o estilos dinámicos sin duplicar definiciones.

Cuando un token de `@theme` referencia otra variable que cambia por tema (por ejemplo, `--color-surface: var(--surface)`), usa `@theme inline` para evitar referencias circulares o valores congelados en la resolución. Para sustituir por completo una escala por defecto, restablécela con `--color-*: initial;`.

## Tailwind v3 frente a Tailwind v4

| Aspecto | Tailwind CSS v3 | Tailwind CSS v4 |
|---|---|---|
| Entrada CSS | `@tailwind base; components; utilities;` | `@import "tailwindcss";` |
| Configuración | `tailwind.config.js` / `.ts` | `@theme`, `@utility`, `@custom-variant` en CSS |
| Detección de plantillas | Array `content: [...]` manual | Detección automática + `@source` opcional |
| Container Queries | Plugin `@tailwindcss/container-queries` | Nativas en core (`@container`, `@md:`, `@max-md:`) |
| Paleta por defecto | Colores sRGB (`rgb` / hex) | Colores `oklch()` de gama amplia P3 |
| Modificadores de opacidad | Variables internas `--tw-bg-opacity` | `color-mix(in oklab, ...)` nativo |

## Color perceptual con `oklch()` y `color-mix()`

En HSL, dos colores con la misma luminosidad nominal (como amarillo `50%` y azul `50%`) tienen un contraste real muy distinto para el ojo humano. **`oklch(L C H)`** (luminosidad perceptual, croma y matiz) mantiene una claridad consistente al cambiar de tono, facilita escalas de contraste predecibles y aprovecha pantallas **Display P3**.

Sobre esa base, los modificadores de opacidad (`bg-brand/80`, `border-brand/20`) compilan directamente a `color-mix(in oklab, var(--color-brand) 80%, transparent)`, funcionando incluso sobre tokens cuya definición cambia dinámicamente en el navegador.

## Variantes `@container` nativas y cascada con `@layer`

Las consultas de contenedor vienen integradas: marcas el padre con `@container` (o con nombre `@container/card`) y aplicas variantes como `@md:grid-cols-2`, `@max-sm:flex-col` o `@min-[28rem]/card:flex-row`.

- `✗` Escribir `* { margin: 0; padding: 0; }` al inicio del CSS sin `@layer`: sobrescribe todas las utilidades `m-*` y `p-*`.
- `✓` Envolver cualquier regla base propia dentro de `@layer base { ... }` para respetar las capas internas de Tailwind (`theme`, `base`, `components`, `utilities`).

:::callout[Por qué @layer decide si tus utilidades funcionan]{type="warning"}
Tailwind CSS v4 organiza toda su salida dentro de `@layer theme, base, components, utilities;`. Cualquier regla escrita fuera de una capa gana a `@layer utilities` en la cascada nativa, aunque el selector parezca simple.
:::
