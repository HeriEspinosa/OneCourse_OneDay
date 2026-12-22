---
title: Responsive grids with CSS Grid
slug: grid-responsive
objective: Build mobile-first responsive grids with CSS Grid, viewport configuration, and fluid images.
minutes: 55
---

## Real-world situation

You work on the storefront team for a specialty coffee roaster. Mobile devices drive 68% of site traffic, yet the newly shipped catalog renders all six product cards in tiny desktop scale on phones—and when users zoom in, product photos spill straight past card borders.

Inspecting the code exposes three classic mistakes: the `viewport` meta tag is missing, the grid was authored desktop-first for a 1440 px monitor, and images have no width constraint. Your task is to rebuild the catalog using **CSS Grid** with a **mobile-first** strategy that scales cleanly from 1 column on phones to 2 on tablets and 3 on desktop.

## The concept

**CSS Grid Layout** is CSS's two-dimensional layout system: it controls **rows and columns simultaneously** from the parent container (`display: grid`). Unlike Flexbox—where each wrapped row calculates alignment independently—Grid guarantees that items in the same column stay locked to the exact same vertical track.

Four non-negotiable pieces work together in a production responsive grid:

1. **The `viewport` meta tag:** `<meta name="viewport" content="width=device-width, initial-scale=1">` tells mobile browsers to match CSS layout width to the actual device screen instead of shrinking a virtual 980 px desktop canvas.
2. **Mobile-first styling:** base rules outside any media query define the simplest single-column layout (`grid-template-columns: 1fr`), and `min-width` media queries progressively add tracks as screens widen. You add complexity instead of undoing desktop overrides.
3. **The `fr` unit and `repeat()`:** `1fr` claims one fraction of the free space left after subtracting `gap`. `repeat(3, 1fr)` produces three identical tracks without fragile percentage math.
4. **Fluid images:** `img { max-width: 100%; height: auto; }` stops a 1200 px photo from blowing out a 320 px column while keeping its intrinsic aspect ratio intact.

## Worked example

Starting from a six-item coffee catalog inside `<main class="catalog">`, you first configure the viewport in `<head>` and then author mobile-first rules with `rem` breakpoints (which scale with the user's preferred root font size):

```html
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Origin Coffee · Catalog</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; }

    /* Fluid images that never overflow their card */
    img {
      display: block;
      max-width: 100%;
      height: auto;
    }

    /* Mobile baseline: 1 column + uniform gap */
    .catalog {
      display: grid;
      grid-template-columns: 1fr;
      gap: 1rem;
    }

    /* Tablet (~768 px at 16 px root): 2 equal columns */
    @media (min-width: 48rem) {
      .catalog {
        grid-template-columns: repeat(2, 1fr);
      }
    }

    /* Desktop (~1024 px at 16 px root): 3 equal columns */
    @media (min-width: 64rem) {
      .catalog {
        grid-template-columns: repeat(3, 1fr);
      }
    }
  </style>
</head>
```

Why this pattern holds up in production:

- If a visitor raises their browser root font size to 20 px, the two-column step triggers at `48 × 20 = 960 px` instead of cramming two tight columns into 768 px.
- Ordering `@media (min-width: ...)` rules from smallest (`48rem`) to largest (`64rem`) lets the CSS cascade apply three columns cleanly without convoluted min+max ranges.
- Every `<img>` preserves its descriptive `alt` text and scales smoothly without distortion because of `height: auto`.
- Adding a seventh or eighth product card later requires zero CSS edits because CSS Grid automatically creates matching implicit rows aligned to the exact same column tracks.

## Common mistakes and antipatterns

| Mistake | How to spot it | How to fix it |
| --- | --- | --- |
| Omitting `<meta name="viewport">` | The page looks zoomed out on phones and mobile breakpoints never kick in | Add `<meta name="viewport" content="width=device-width, initial-scale=1">` inside `<head>` |
| Disabling zoom via `user-scalable=no` or `maximum-scale=1` | Fails WCAG 2.2 (1.4.4 Resize Text) and blocks low-vision users from zooming | Keep `width=device-width, initial-scale=1` only; never restrict pinch zoom |
| Placing larger `min-width` queries before smaller ones (`64rem` above `48rem`) | Wide desktop monitors remain stuck in 2 columns | Always order `min-width` media queries from smallest to largest |
| Setting `max-width: 100%` without `height: auto` when HTML has `width`/`height` | Images appear squished vertically as cards narrow | Always pair `max-width: 100%` with `height: auto` |
| Using `repeat(3, 33%)` together with `gap` | Columns overflow the parent by the width of the gaps | Use `repeat(3, 1fr)`, which deducts `gap` before dividing space |

## Professional judgment

Choose **CSS Grid** whenever elements must align across both rows and columns: product catalogs, photo galleries, dashboards, and macro page shells (header, sidebar, main, footer). Keep **Flexbox** for one-dimensional toolbars and internal card alignment.

Pick **content-driven breakpoints** rather than chasing specific phone resolutions: add a breakpoint where cards begin looking uncomfortably stretched or cramped. When exact column counts are not dictated by design, `grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr))` achieves intrinsic responsiveness with zero media queries; when design requires strict 1 / 2 / 3 column steps across breakpoints, explicit `rem`-based `@media (min-width: ...)` rules remain the cleanest contract.

## Checklist

- [ ] `<head>` includes `<meta name="viewport" content="width=device-width, initial-scale=1">` without disabling zoom.
- [ ] Base CSS (outside media queries) sets a single-column (`1fr`) grid with `gap`.
- [ ] `min-width` media queries are ordered from smallest to largest and use `rem`.
- [ ] Columns use `fr` and `repeat()` instead of rough percentages.
- [ ] All images are fluid (`max-width: 100%; height: auto`) and preserve meaningful `alt` attributes.

:::callout[Key takeaway]{type="key"}
A production-grade responsive grid starts **mobile first**: configure the viewport, ship a clean `1fr` base, layer ascending `min-width` queries, and keep every image fluid with `max-width: 100%` and `height: auto`.
:::
