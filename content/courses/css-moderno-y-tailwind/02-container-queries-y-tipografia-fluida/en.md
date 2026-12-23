---
title: Container Queries, fluid typography and intrinsic grids
slug: container-queries-and-fluid-typography
objective: Adapt components to their container width using Container Queries, clamp() fluid typography and minmax() grids.
minutes: 50
---

## The real-world situation

Sara is a *frontend* developer at an outdoor gear store. The product card is used in three places: the main grid, a sidebar of recommendations and a carousel in the welcome email. It is laid out with *media queries* based on screen width, so in the sidebar on a large monitor the card thinks it has plenty of room and shows two columns squashed into 280 pixels.

On top of that, the page title has five fixed sizes, one per breakpoint, and jumps abruptly between them. And the grid uses fixed columns that, at certain tablet widths, leave a single card alone on the last row with a huge gap. Sara wants components that adapt to the space they actually have.

## The concept

***Media queries* versus *container queries*.** A *media query* asks about the size of the window; a ***container query*** asks about the size of the component's container. The same component can sit in a narrow column and in a wide area of the same page, so it should decide its layout based on its container.

```css
.card-wrap { container: card / inline-size; }

@container card (min-width: 26rem) {
  .card { display: grid; grid-template-columns: 1fr 1fr; }
}
```

`container-type: inline-size` turns an element into a container based on its width. `cqi` units (1% of the container width) let you size things inside it. Container queries have been Baseline since 2023.

**Fluid typography with `clamp()`.** `clamp(minimum, preferred, maximum)` makes a value grow smoothly between two limits. For a font to go from 1 rem to 1.5 rem between 320 px and 1,280 px of width, you compute the line through those points:

| Item | Calculation | Result |
|---|---|---|
| Slope | (24 − 16) px ÷ (1,280 − 320) px | 0.833 vw |
| Intercept | 16 px − 0.008333 × 320 px | 13.33 px ≈ 0.833 rem |
| Expression | `clamp(1rem, 0.833rem + 0.833vw, 1.5rem)` | 16 px at 320 px and 24 px at 1,280 px |

Combining `rem` with `vw` respects user zoom: using `vw` alone would stop text from growing when the page is zoomed, an accessibility problem.

**Intrinsic grids.** Instead of fixing the number of columns, let the grid decide how many fit:

```css
grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
```

Each column is at least 16 rem (or 100% if there is less room) and they share the remaining space. `min(100%, 16rem)` prevents overflow on very narrow screens. `subgrid` lets elements inside the cards align with the rows of the parent grid.

## Worked example

Sara rebuilds the showcase without touching the card HTML. First comes the `<meta name="viewport" content="width=device-width, initial-scale=1">` tag, without which phones emulate a desktop screen and nothing else works properly.

The title moves to `font-size: clamp(1.75rem, 1.2rem + 2vw, 3rem)`: it grows continuously and respects zoom. The `.catalog` container uses `display: grid`, `gap: 1.5rem` and the intrinsic column rule with `minmax(min(100%, 16rem), 1fr)`: one column on a phone, two on a tablet and three or four on desktop, with no isolated gaps.

Each `.card-wrap` is declared a container with `container: card / inline-size`, and the `@container card (min-width: 26rem)` rule shows the card in two columns only when its container has room. In the 280 px sidebar, the card stacks; in the main grid, it splits. Images get `max-inline-size: 100%` so they never overflow.

The result is checked in all three places of use and at widths from 320 to 1,920 px: the same card works everywhere. Sara removes five specific *media queries* and two duplicated variants of the component.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| *Media queries* for reusable components | Broken layouts in narrow columns | *Container queries* |
| Font sizes that jump per breakpoint | Abrupt jumps and many rules | `clamp()` with `rem` and `vw` |
| Typography in `vw` only | Text does not grow with zoom | Combine `rem` with `vw` |
| A fixed number of columns | Gaps and overflow | `repeat(auto-fit, minmax(...))` |
| Forgetting the viewport tag | Phones emulating desktop | `<meta name="viewport">` on every page |

## Professional judgment

Think of components as pieces that do not know where they will be used. If their layout depends on the screen, they will fail the day someone places them elsewhere; if it depends on their container, they will work anywhere.

Let the browser do the math. Intrinsic grids and `clamp()` replace dozens of breakpoints with a few rules that adapt continuously. Fewer rules means fewer cases to test.

Always check the extremes: the narrowest width, the widest and 200% zoom. That is where overflow and unreadable text show up that a design focused on three fixed sizes misses.

## Checklist

- [ ] Reusable components use *container queries*.
- [ ] Headings use `clamp()` combining `rem` with `vw` or `cqi`.
- [ ] Grids use `auto-fit` with `minmax(min(100%, ...), 1fr)`.
- [ ] Images never exceed their container width.
- [ ] Testing covers 320 px to wide screens and 200% zoom.

:::callout[Key idea]{type="key"}
Design components that respond to their container, not the screen: *container queries* for layout, `clamp()` with `rem` and `vw` for fluid typography that respects zoom, and intrinsic grids that decide how many columns fit.
:::
