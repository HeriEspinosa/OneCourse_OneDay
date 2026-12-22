---
title: Single-axis layout with Flexbox
slug: flexbox
objective: Lay out single-axis components with Flexbox and adapt them cleanly for mobile screens.
minutes: 55
---

## Real-world situation

You are a frontend engineer on a subscription SaaS product tasked with building two core parts of the pricing page: the top navigation bar—brand on the left, account links on the right, all vertically centered—and a row of three pricing cards (Starter, Pro, Enterprise) that share width equally on desktop and stack vertically below 600 px.

The legacy stylesheet relied on `float: left`, brittle percentage widths (`31.333%`), and manual margins. The moment marketing translated a CTA into German or added a new link to the header, the bar wrapped awkwardly and card buttons drifted out of alignment. You need a layout model built specifically for **distributing space along one axis** without fragile math: **Flexbox**.

## The concept

**CSS Flexible Box Layout (Flexbox)** arranges direct children (**flex items**) inside a parent (**flex container**, declared via `display: flex`) along two perpendicular axes:

1. **Main axis:** defined by `flex-direction`. The default is `row` (horizontal, left to right in LTR languages). Switching to `column` rotates the main axis to vertical.
2. **Cross axis:** always perpendicular to the main axis. In `row`, it runs vertically; in `column`, it runs horizontally.

Alignment properties follow the axes, not fixed screen directions:

- **`justify-content`** distributes free space along the **main axis** (`flex-start`, `center`, `flex-end`, `space-between`, `space-around`, `space-evenly`).
- **`align-items`** aligns items along the **cross axis** (`stretch` by default, `center`, `flex-start`, `flex-end`, `baseline`).
- **`gap`** sets spacing strictly **between** sibling items without adding unwanted outer margins on the first or last child.
- **`flex-wrap: wrap`** allows items to flow onto new lines when space runs out instead of squashing text.

Each child controls growth and shrinkage through the shorthand `flex: <grow> <shrink> <basis>`. Setting **`flex: 1`** (equivalent to `1 1 0%`) distributes available container space into equal shares regardless of each card's intrinsic content length.

## Worked example

Here is how you build both the header bar and the three-plan comparison row that adapts to narrow screens:

```css
/* 1. Top bar: opposite ends on main axis, centered on cross axis */
.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  padding: 1rem 1.5rem;
}

.navbar a:focus-visible {
  outline: 2px solid #ffffff;
  outline-offset: 3px;
}

/* 2. Pricing row: clean inter-item spacing via gap */
.plans {
  display: flex;
  gap: 1rem;
  padding: 1.5rem;
}

/* 3. Each card takes an exact 1/3 share of available width */
.plan {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

/* 4. Push the CTA button flush to the bottom of every card */
.plan__cta {
  margin-top: auto;
}

/* 5. On mobile, flip the main axis to vertical */
@media (max-width: 600px) {
  .plans {
    flex-direction: column;
  }
}
```

Notice how `display: flex` works cleanly at two nested levels: `.plans` lays out cards horizontally, while each `.plan` becomes a vertical flex container so `margin-top: auto` pins every CTA button to the exact same baseline even when the middle plan has two extra lines of copy. Adding `:focus-visible` to navigation links preserves clear keyboard navigation without showing outlines on mouse clicks.

## Common mistakes and antipatterns

| Mistake | How to spot it | How to fix it |
| --- | --- | --- |
| Mixing up `justify-content` and `align-items` after switching to `flex-direction: column` | Items stop centering horizontally once stacked on mobile | Remember that axes rotate 90°: in `column`, `justify-content` is vertical and `align-items` is horizontal |
| Spacing items with child `margin` instead of container `gap` | Extra whitespace leaks past the outer edges or requires `:last-child` overrides | Declare `gap` on the flex container; it only applies between adjacent items |
| Writing `flex-grow: 1` with default `flex-basis: auto` for equal columns | The card with a longer headline ends up noticeably wider than siblings | Use `flex: 1` (`1 1 0%`) so space divides evenly from a zero base |
| Long text or `<pre>` blocks overflowing a flex item | One column forces horizontal page scroll despite having `flex: 1` | Set `min-width: 0` on the flex item to override its default `min-width: auto` floor |
| Reordering interactive controls with CSS `order` | Tab focus jumps across the screen out of visual reading order | Keep logical order in the HTML; reserve `order` for non-interactive visual tweaks |

## Professional judgment

Reach for Flexbox on **one-dimensional components** whose sizing responds to content or flexible distribution: navbars, button toolbars, card headers, wrapping tag lists (`flex-wrap: wrap`), and inline input groups.

Do not force Flexbox into **two-dimensional grids** where rows and columns must align across tracks simultaneously (a 12-item catalog or analytics dashboard)—CSS Grid handles those with fewer rules and no `calc()` hacks. Always stress-test flex components at 360 px width and with 2x longer copy to catch unexpected wrapping or overflow early.

## Checklist

- [ ] You identified the main axis (`row` vs. `column`) before picking `justify-content` and `align-items`.
- [ ] You use `gap` on the flex container instead of sibling margins with `:last-child` resets.
- [ ] You apply `flex: 1` for equal-width shares and `min-width: 0` on items with truncatable or wide inner content.
- [ ] DOM order matches keyboard tab order, and interactive links expose a visible `:focus-visible` outline.
- [ ] You tested mobile adaptation (`flex-direction: column` or `flex-wrap: wrap`) on narrow viewports.

:::callout[Key takeaway]{type="key"}
Flexbox does not align "horizontal" and "vertical"—it aligns the **main axis** and the **cross axis**: master those two axes alongside `gap` and `flex: 1`, and single-axis UI components stay rock-solid across screen sizes.
:::
