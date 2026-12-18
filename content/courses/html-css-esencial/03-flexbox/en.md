---
title: Layout with Flexbox
slug: flexbox
objective: Lay out elements in rows or columns with Flexbox and adapt the layout to mobile screens.
minutes: 45
---

## A container that shares out space

By default, blocks stack one below the other. With **Flexbox** you turn an element into a **flexible container** and decide how its children share the space:

```css
.plans {
  display: flex;   /* children line up in a row */
  gap: 1rem;       /* space between them, no odd margins */
}
```

Everything is decided on the **parent**. Children only say how much they want to grow.

## The four controls that matter

- `flex-direction`: the axis. `row` (the default) or `column`.
- `justify-content`: how they spread **along** the axis: `flex-start`, `center`, `space-between` (ends against the edges).
- `align-items`: how they line up **across** the axis: `stretch`, `center`…
- `flex: 1` (on the children): "grow and share the free space equally". Three children with `flex: 1` = three identical columns.

```css
.menu {
  display: flex;
  justify-content: space-between; /* logo on the left, links on the right */
  align-items: center;            /* vertically centered */
}
```

## Adapt to mobile with @media

Three cards in a row do not fit on a phone. A **media query** applies rules only when the screen meets a condition:

```css
@media (max-width: 600px) {
  .plans { flex-direction: column; }
}
```

On screens up to 600 px the cards stack; on the rest they stay in a row.

## Three recipes you will use every week

```css
/* 1. Center something on both axes (a notice, a spinner) */
.center { display: flex; justify-content: center; align-items: center; min-height: 50vh; }

/* 2. Tags that wrap to the next line when they do not fit */
.tags { display: flex; flex-wrap: wrap; gap: 0.5rem; }

/* 3. One item pushed to the end (the menu's "Sign out" button) */
.menu .sign-out { margin-left: auto; }
```

Without `flex-wrap: wrap`, children shrink until they no longer fit and overflow the container: it is the most common cause of "it spills off the screen on mobile". And use `gap` instead of margins between children: it spaces only **between** them, never at the edges.

:::callout[Think in axes, not pixels]{type="key"}
Flexbox does not place things at coordinates: it shares out the leftover space along an axis. If something does not line up as expected, first ask: which is the main axis right now?
:::

In the practice you will lay out a pricing page: a menu with the logo and links at the ends, and three equal cards that stack on mobile. You can check the result in the preview, and the grader reviews how it looks on desktop **and** on mobile.
