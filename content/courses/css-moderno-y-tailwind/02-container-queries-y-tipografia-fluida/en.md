---
title: Container Queries, fluid typography and intrinsic grids
slug: container-queries-and-fluid-typography
objective: Adapt components to their container width using Container Queries, clamp() fluid typography and minmax() grids.
minutes: 50
---

## The limit of viewport media queries

For years we built responsive components by querying the full browser viewport (`@media (min-width: 48rem)`). That model breaks down as soon as you place the same product card inside a wide catalog grid and also inside a narrow sidebar: on desktop the viewport exceeds `1280px`, yet the sidebar only offers `320px` of space.

Modern responsive design replaces global page breakpoints with three intrinsic techniques: **Container Queries**, **fluid typography with `clamp()`** and **automatic grids using `minmax()`**.

## Container Queries: truly reusable components

Before querying an ancestor's size, you must establish it as a containment context. Setting `container-type: inline-size` isolates the horizontal axis for measurement without collapsing the element's natural content height.

```css
.card-slot {
  container-type: inline-size;
  container-name: card;
}

.card {
  display: grid;
  gap: 0.75rem;
}

@container card (min-width: 28rem) {
  .card {
    grid-template-columns: 10rem 1fr;
    align-items: center;
  }
}
```

| Criterion | `@media` (viewport) | `@container` (container) |
|---|---|---|
| What it measures | Full window width or user media features | Inline size of the nearest matching container |
| Best suited for | Page shells, global navigation, user preferences | Cards, data panels, sidebars, reusable widgets |
| Relative units | `vw`, `vh`, `svh`, `dvh` | `cqi` (1% of container inline size), `cqb` |

Naming your container (`container-name: card` or shorthand `container: card / inline-size`) prevents accidental matches against intermediate containers in nested layouts.

## Fluid typography with `clamp()` without breaking zoom

`clamp(min, preferred, max)` scales text smoothly between lower and upper bounds without abrupt breakpoint jumps:

```css
h1 {
  font-size: clamp(1.75rem, 1.2rem + 2.2vw, 3rem);
  line-height: 1.15;
}
```

The most dangerous mistake is using pure viewport units in the preferred argument. Under **WCAG 1.4.4 (Resize Text)**, users must be able to zoom text to 200%; without a `rem` component in the preferred expression, browser zoom stops scaling the heading proportionally.

- `✗` `font-size: clamp(1.5rem, 4vw, 3rem);` — at 200% zoom, `4vw` stays tied to the viewport width and can prevent text from enlarging properly.
- `✓` `font-size: clamp(1.5rem, 1rem + 2vw, 3rem);` — the `rem` term responds to root font settings and browser zoom.

## Intrinsic grids with `repeat()` and `minmax()`

Instead of maintaining three separate media queries for one, two and three columns, an intrinsic grid lets the browser compute track counts automatically:

```css
.catalog {
  display: grid;
  gap: 1.5rem;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
}
```

Wrapping the track minimum with `min(100%, 16rem)` ensures that when a narrow screen drops below `16rem`, the column shrinks to `100%` instead of causing horizontal overflow.

| Keyword | Behavior when fewer items exist than available tracks |
|---|---|
| `auto-fit` | Collapses empty tracks and stretches existing items across the full row |
| `auto-fill` | Preserves empty tracks so items retain their grid column width |

:::callout[Why you almost always want inline-size, not size]{type="key"}
Declaring `container-type: size` adds block-axis containment as well: unless the box has an explicit `height` or `block-size`, it collapses to `0px`. Stick to `container-type: inline-size` by default outside fixed-height shells.
:::
