---
title: Positioning and stacking contexts
slug: positioning-layers
objective: Align overlays and sticky headers using CSS position properties and stacking contexts.
minutes: 50
---

## Real-world situation

Ten minutes after shipping a marketplace promo page, QA sends back two glaring layout bugs. First, the "-20%" badge meant to float in the top-right corner of each product card jumped all the way to the right edge of the browser window, covering the navigation menu. Second, as shoppers scroll down, those discount badges slide **on top of** the sticky filter header, obscuring the search controls.

Someone tried patching the bug by slapping `z-index: 999999` onto the header without understanding why it failed. Both defects vanish in five lines of CSS once you master `position`, the **containing block**, and the **stacking context**.

## The concept

Normal document flow stacks block elements vertically and inline elements side by side. The **`position`** property alters that flow through five values:

1. **`static` (default):** follows normal flow. `top`, `right`, `bottom`, `left`, and `z-index` do nothing.
2. **`relative`:** keeps its original space in the flow, can be nudged with offsets, and—most importantly—**becomes the positioning anchor** for any descendant with `position: absolute`.
3. **`absolute`:** leaves normal flow (takes up zero space) and offsets itself against its **nearest positioned ancestor** (any ancestor whose `position` is not `static`). If none exists, it anchors to the initial containing block.
4. **`fixed`:** leaves normal flow and stays pinned to the **viewport** during scrolling; ideal for modals, cookie banners, or floating actions.
5. **`sticky`:** behaves like a normal flow element until scrolling crosses an offset threshold (such as `top: 0`), at which point it sticks within its parent container's bounds.

Layer order along the Z axis is controlled by **`z-index`**, which **only applies to positioned elements** (or direct Flex/Grid children) and only compares siblings sharing the **same stacking context**. Properties such as `position` + `z-index`, `opacity < 1`, `transform`, or `isolation: isolate` create a self-contained stacking context: no child inside it can paint above a higher sibling context, even with `z-index: 99999`.

## Worked example

Here is how you align a persistent `sticky` header above product cards while anchoring each promo badge (`absolute`) cleanly to its parent card's top-right corner (`relative`):

```css
/* Semantic z-index scale: no magic 99999 numbers */
:root {
  --z-badge: 10;
  --z-header: 20;
  --z-modal: 40;
}

/* 1. Sticky top bar stays visible on scroll above card badges */
.topbar {
  position: sticky;
  top: 0;
  z-index: var(--z-header);
  background: #0f172a;
  color: #ffffff;
  padding: 0.75rem 1.25rem;
}

/* 2. Product card acts as anchor without shifting layout flow */
.product-card {
  position: relative;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
  padding: 1rem;
  background: #ffffff;
}

/* 3. Badge floats in the top-right corner of ITS own card */
.badge {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
  z-index: var(--z-badge);
  background: #b91c1c;
  color: #ffffff;
  padding: 0.25rem 0.6rem;
  border-radius: 999px;
}

/* 4. Visible keyboard focus for header navigation links */
.topbar a:focus-visible {
  outline: 2px solid #38bdf8;
  outline-offset: 2px;
}
```

Look closely at the hierarchy: `.product-card` intentionally omits `z-index`, so `.badge` (`z-index: 10`) and `.topbar` (`z-index: 20`) resolve within the root stacking context and the header always glides cleanly over cards during scroll. Unlike `position: fixed`, `position: sticky` preserves its footprint at page load, so you do not need to hardcode a matching `padding-top` offset on `<main>` just to prevent hiding the page heading.

## Common mistakes and antipatterns

| Mistake | How to spot it | How to fix it |
| --- | --- | --- |
| Using `position: absolute` without `position: relative` on the parent card | The badge or tooltip snaps to a corner of the page instead of its card | Set `position: relative` on the ancestor meant to serve as the reference frame |
| Setting `position: sticky` without `top` (or inside an ancestor with `overflow: hidden`) | The bar scrolls away like a normal static block | Declare an inset threshold (`top: 0`) and replace ancestor `overflow: hidden` with `overflow: clip` |
| Escalating to `z-index: 999999` when a layer refuses to rise | A dropdown or modal stays trapped behind another section despite huge numbers | Inspect ancestors in DevTools for stacking context triggers (`transform`, `opacity`, `z-index`) and fix the parent layer |
| Laying out full page columns with `position: absolute` | Longer text causes sections to collide and breaks mobile viewports | Reserve `position` for overlays and sticky bars; build layout grids with Flexbox and Grid |
| Adding `z-index` to a `position: static` element | DevTools marks `z-index` inactive and visual order never changes | Set `position: relative` (or `absolute`/`sticky`/`fixed`) before declaring `z-index` |

## Professional judgment

Maintain a **small, documented `z-index` token scale** in CSS variables (`10` badges, `20` sticky headers, `30` dropdowns, `40` modals, `50` toasts). Jumping to `9999` is a symptom of an undiagnosed stacking context trap, never an architectural fix.

For persistent headers and section subbars, prefer **`position: sticky`** over `fixed` because it stays inside normal flow and avoids brittle top-padding synchronization. Finally, guard against sticky headers covering keyboard-focused elements (WCAG 2.2 **2.4.11 Focus Not Obscured**) by setting `scroll-padding-top` on `html` equal to your header height so scrolling into view always leaves breathing room.

## Checklist

- [ ] Every `position: absolute` overlay has an explicit `position: relative` ancestor defining its coordinate frame.
- [ ] Every `position: sticky` header defines an offset (`top: 0`) and has no ancestor with `overflow: hidden`.
- [ ] Layer order uses a disciplined, low-number `z-index` scale (e.g., `10` / `20` / `30`) instead of `9999`.
- [ ] `position` is reserved for overlays and sticky chrome rather than replacing Flexbox or CSS Grid.
- [ ] You verified scroll and keyboard tabbing so fixed/sticky bars never obscure focused links or key copy.

:::callout[Key takeaway]{type="key"}
`position: absolute` always anchors to its **nearest positioned ancestor** and `z-index` only competes inside the **same stacking context**—anchor with `relative`, pin headers with `sticky`, and enforce a clean layer scale.
:::
