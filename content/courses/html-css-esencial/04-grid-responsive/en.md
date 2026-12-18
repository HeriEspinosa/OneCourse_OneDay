---
title: CSS Grid and responsive design
slug: css-grid-and-responsive-design
objective: Lay out a card grid with CSS Grid that goes from one column on mobile to three on desktop using media queries.
minutes: 45
---

## Flexbox in one direction, Grid in two

**Flexbox** lays items out in **a single direction** (a row or a column). **CSS Grid** works in **both at once**: you define columns and rows, and items are placed in the cells. Use it when the design really is a grid: a product catalog, a gallery or a dashboard of cards.

```css
.catalog {
  display: grid;
  grid-template-columns: repeat(3, 1fr); /* three equal columns */
  gap: 1.5rem;                           /* space between rows and columns */
}
```

The **`fr`** unit (fraction) shares out the free space: `1fr 2fr` gives the second column twice as much as the first. `repeat(3, 1fr)` is the short way to write `1fr 1fr 1fr`. Rows are created automatically as more items arrive.

## Mobile first

More than half of web traffic comes from phones. The **mobile-first** strategy means writing the CSS for small screens first (one column, no tricks) and **adding** rules for larger screens with `min-width`:

```css
.catalog { display: grid; grid-template-columns: 1fr; gap: 1rem; }

@media (min-width: 48rem) {          /* from ~768 px: tablet */
  .catalog { grid-template-columns: repeat(2, 1fr); }
}
@media (min-width: 64rem) {          /* from ~1024 px: desktop */
  .catalog { grid-template-columns: repeat(3, 1fr); }
}
```

This way the phone gets the simplest CSS and each wider screen only **adds** changes. Using `rem` in breakpoints respects the font size the person chose in their browser.

## The two pieces you can never skip

1. **The viewport tag.** Without it, the phone pretends to be a desktop screen of about 980 px and your media queries never fire:

   ```html
   <meta name="viewport" content="width=device-width, initial-scale=1">
   ```

2. **Fluid images.** An image wider than the screen breaks the layout and causes horizontal scrolling:

   ```css
   img { max-width: 100%; height: auto; }
   ```

## Without media queries: `auto-fit` and `minmax`

For galleries where the exact number of columns does not matter, Grid can decide on its own:

```css
.gallery { display: grid; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); gap: 1rem; }
```

Each card is at least `14rem` wide; as many columns fit as the width allows.

:::callout[Typical mistakes]{type="warning"}
- Forgetting the viewport tag: everything looks tiny on the phone.
- Writing desktop first and "fixing" mobile with `max-width`: you end up overriding almost everything.
- Using margins on the cards instead of `gap`: the spacing doubles at the edges.
:::

In the practice you will turn a shop catalog into a grid that adapts from mobile to desktop.
