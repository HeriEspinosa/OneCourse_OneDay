---
title: Semantic dark theme, WCAG 2.2 accessibility and zero CLS
slug: dark-theme-and-accessible-motion
objective: Implement light and dark themes with semantic tokens, WCAG 2.2 AA contrast, :focus-visible, reduced motion and zero CLS.
minutes: 45
---

## Primitive tokens versus semantic tokens

The most frequent dark-mode mistake is scattering component-by-component overrides across the stylesheet (`.dark .card`, `.dark .modal`, `.dark .btn`). That pattern duplicates CSS and introduces visual regressions whenever a new component ships.

A maintainable architecture splits tokens into two layers: **primitives** (raw palette ramps) and **semantics** (surface, text, border and accent roles). Components read only semantic tokens; switching themes simply remaps that layer in one central block.

| Layer | Token example | Light value (`:root`) | Dark value (`[data-theme="dark"]`) |
|---|---|---|---|
| Base surface | `--surface` | `#ffffff` | `#0f172a` |
| Primary text | `--text` | `#0f172a` | `#f8fafc` |
| Secondary text | `--text-muted` | `#475569` | `#cbd5e1` |
| Interactive accent | `--accent` | `#1d4ed8` | `#93c5fd` |

## Theme switching with `data-theme` and `color-scheme`

Using a `data-theme="dark"` attribute on `<html>` (or on an isolated preview container) lets you combine system preferences (`prefers-color-scheme`) with an explicit user toggle. Always declare `color-scheme: light dark` on `:root` (and `color-scheme: dark` inside the dark theme) so scrollbars, form controls and browser autofill match the active mode without white flashes. When you only need binary light/dark pairs, the native `light-dark(lightValue, darkValue)` function handles both in a single declaration.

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

## WCAG 2.2 AA contrast, target sizes and `:focus-visible`

A low-contrast dark theme fails on glare-heavy screens and violates accessibility baselines. **WCAG 2.2 AA** sets concrete thresholds:

| WCAG 2.2 AA criterion | Mandatory threshold | Practical CSS implementation |
|---|---|---|
| Normal text (1.4.3) | Contrast **≥ 4.5:1** | Avoid pale gray on white or muted dark ink on `#0f172a` |
| Large text & UI (1.4.11) | Contrast **≥ 3:1** | Input borders, functional icons and focus rings |
| Target size (2.5.8) | Minimum **24×24 CSS px** | Aim for `min-block-size: 2.75rem` (44 px) on touch buttons |
| Focus not obscured (2.4.11) | Never covered by UI | Pair sticky headers with `scroll-margin-top` and crisp focus rings |

- `✗` `button:focus { outline: none; }` — strips navigation feedback from keyboard users.
- `✓` `button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }` — renders a high-contrast ring for keyboard navigation without distracting mouse clicks.

## Respectful motion and visual stability (`CLS ≤ 0.1`)

Aggressive parallax, bounce effects and sliding panels can trigger vestibular discomfort. Honor `@media (prefers-reduced-motion: reduce)` by disabling movement transitions, pausing decorative animations and keeping only instant state changes or subtle opacity fades. When motion is enabled, animate compositor-friendly properties (`transform`, `opacity`) instead of layout-triggering ones (`top`, `left`, `width`, `height`) so every frame stays smooth without forcing main-thread reflows.

To meet **Core Web Vitals (`CLS ≤ 0.1` at p75)**, reserve exact image, card and embed geometry before network assets finish downloading using explicit HTML `width` and `height` attributes alongside CSS `aspect-ratio`:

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

:::callout[Never remove keyboard focus without a visible replacement]{type="warning"}
Removing the browser's `outline` for aesthetics breaks WCAG 2.4.7 and 2.4.11. Customize focus appearance with `:focus-visible`, an `outline` of at least `2px` and `outline-offset` that maintains ≥ 3:1 contrast in both light and dark modes.
:::
