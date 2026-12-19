---
title: Tailwind CSS v4, the Oxide engine and @theme
slug: tailwind-v4-and-theme
objective: Configure design systems in Tailwind CSS v4 using @import, @theme, CSS variables, oklch and @container variants.
minutes: 45
---

## What changed with the Oxide engine

Tailwind CSS v4 replaced its legacy JavaScript/PostCSS build pipeline with **Oxide**, a high-performance engine written in **Rust** powered by **Lightning CSS**. Full builds run several times faster and incremental rebuilds drop into the microsecond range. Oxide handles `@import` bundling, CSS nesting and vendor prefixing natively, and discovers source files automatically while respecting `.gitignore` (external package paths can be opted in with `@source`).

## CSS-first configuration with `@theme`

Instead of maintaining a parallel `tailwind.config.js` and three `@tailwind` directives, your stylesheet starts with a single import and declares design tokens directly inside `@theme`:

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

Every custom property inside `@theme` serves two roles at once:

1. **Generates Tailwind utilities** from its namespace (`--color-brand` creates `bg-brand`, `text-brand`, `border-brand`; `--font-display` creates `font-display`).
2. **Exposes itself as a native CSS variable on `:root`**, immediately readable at runtime by charting libraries, SVG icons, Web Components or dynamic styles without duplicating values.

When a `@theme` token aliases another theme-switched custom property (such as `--color-surface: var(--surface)`), use `@theme inline` so references stay live rather than resolving prematurely. To replace a default scale entirely, reset it first with `--color-*: initial;`.

## Tailwind v3 versus Tailwind v4

| Area | Tailwind CSS v3 | Tailwind CSS v4 |
|---|---|---|
| CSS entry point | `@tailwind base; components; utilities;` | `@import "tailwindcss";` |
| Configuration | `tailwind.config.js` / `.ts` | `@theme`, `@utility`, `@custom-variant` in CSS |
| Template scanning | Manual `content: [...]` array | Automatic detection + optional `@source` |
| Container Queries | `@tailwindcss/container-queries` plugin | Built into core (`@container`, `@md:`, `@max-md:`) |
| Default palette | sRGB colors (`rgb` / hex) | Wide-gamut P3 `oklch()` colors |
| Opacity modifiers | Internal `--tw-bg-opacity` variables | Native `color-mix(in oklab, ...)` |

## Perceptual color with `oklch()` and `color-mix()`

In HSL, two hues sharing the same nominal lightness (yellow at `50%` vs blue at `50%`) produce wildly different perceived brightness and contrast. **`oklch(L C H)`** (perceptual lightness, chroma and hue) keeps visual brightness predictable across hues while unlocking wide-gamut **Display P3** colors.

Building on this, opacity modifiers (`bg-brand/80`, `border-brand/20`) compile straight to `color-mix(in oklab, var(--color-brand) 80%, transparent)`, so transparency works seamlessly even over CSS variables that change dynamically at runtime.

## Built-in `@container` variants and `@layer` cascade

Container queries require no extra plugins: mark the parent with `@container` (or a named container `@container/card`) and apply responsive variants like `@md:grid-cols-2`, `@max-sm:flex-col` or `@min-[28rem]/card:flex-row`.

- `✗` Writing `* { margin: 0; padding: 0; }` unlayered at the top of your CSS: it overrides every `m-*` and `p-*` utility.
- `✓` Wrapping custom element defaults inside `@layer base { ... }` so they respect Tailwind's cascade layers (`theme`, `base`, `components`, `utilities`).

:::callout[Why @layer decides whether your utilities work]{type="warning"}
Tailwind CSS v4 structures its entire output inside `@layer theme, base, components, utilities;`. Any rule written outside a layer beats `@layer utilities` in the native CSS cascade, regardless of how low its specificity looks.
:::
