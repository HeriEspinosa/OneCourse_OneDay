---
title: Box model, border-box, and relative units
slug: box-model
objective: Configure dimensions, spacing, and relative units using the CSS box model and border-box.
minutes: 50
---

## Real-world situation

You are building the billing summary panel of a SaaS product and give a summary card `width: 100%`, `padding: 24px`, and `border: 2px solid #cbd5e1` inside a narrow wrapper. Opening mobile preview immediately reveals an unwanted horizontal scrollbar with the card spilling 52 pixels past the right edge. Meanwhile, a customer who raised their browser's default font size to 150% reports clipped text because typography and spacing were hardcoded in fixed `px`. Both bugs trace back to one core foundation: the **CSS box model** and unit selection.

## The concept

In CSS, every rendered element is a **rectangular box** composed of four concentric layers from inside out:

1. **Content:** the inner text or media area.
2. **Padding:** breathing room between content and border; it shares the element's background.
3. **Border:** the perimeter stroke wrapping padding and content.
4. **Margin:** transparent outer spacing separating the box from neighboring elements.

The **`box-sizing`** property determines what `width` and `height` actually measure:

- **`content-box` (legacy browser default):** `width: 300px` measures **content only**. Adding `padding: 20px` and `border: 2px` grows the total rendered box to `300 + 40 + 4 = 344px`, causing surprise overflows.
- **`border-box` (professional default):** `width: 300px` includes **content + padding + border**. The box always renders at exactly `300px` no matter how you tune padding or borders.

For sizing units, follow three practical rules:
- **`rem`** (relative to the root `<html>` font size, typically `16px`): standard choice for typography, `padding`, `margin`, and `max-width`, because it scales cleanly when users adjust browser font preferences (WCAG 2.2 criterion 1.4.4).
- **`%` and `max-width`**: ideal for fluid containers that shrink on phones without overflowing (`width: 100%; max-width: 48rem; margin-inline: auto;`).
- **`px`**: reserved for crisp hairline details that should not fatten with text zoom, such as borders (`1px` or `2px`).

## Worked example

Here is how to style a readable summary page with cards so it never triggers horizontal overflow and scales cleanly across screens:

```css
/* 1. Reset box-sizing across the entire stylesheet */
*, *::before, *::after {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: system-ui, sans-serif;
  line-height: 1.6;
}

/* 2. Fluid container capped at a comfortable reading width and centered */
.container {
  width: 100%;
  max-width: 48rem;
  margin-inline: auto;
  padding: 1.5rem;
}

/* 3. Card with rem padding, subtle border, and predictable vertical rhythm */
.card {
  width: 100%;
  padding: 1.5rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.75rem;
  margin-bottom: 1.25rem;
}

.card a:focus-visible {
  outline: 2px solid #0f766e;
}
```

Notice what happens when `.card` declares `width: 100%` + `padding: 1.5rem` + `border: 1px`: with `box-sizing: border-box`, padding and borders absorb inward inside that 100%, keeping the card flush inside `.container` on both phones and desktops. Opening browser DevTools and hovering the box-model inspector confirms immediately that total rendered width stays locked to the parent container without triggering horizontal overflow, while switching user font preferences scales `rem` padding and typography proportionally.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Omitting `box-sizing: border-box` when combining `width: 100%` with `padding` | Horizontal scrollbar appears on mobile and DevTools shows the card protruding past its parent | Declare `*, *::before, *::after { box-sizing: border-box; }` at the top of every stylesheet |
| Setting fixed `width: 760px` instead of `max-width: 48rem` on a main container | Content clips off-screen on 390 px mobile viewports | Use `width: 100%; max-width: 48rem; margin-inline: auto;` so it shrinks on small viewports |
| Defining all text sizes and spacing in rigid `px` | Changing the browser's default font size leaves typography stuck | Use `rem` for font sizes, padding, and margins; keep `px` for thin borders |
| Getting caught by vertical margin collapse | Two adjacent blocks with `margin-bottom: 2rem` and `margin-top: 2rem` sit `2rem` apart, not `4rem` | Remember adjacent vertical margins collapse to the larger one; apply margin in one direction (`margin-bottom`) or use `gap` in Flex/Grid |
| Adding vertical margins or fixed width to an `inline` link (`<a>` or `<span>`) | Borders overlap neighboring lines and `width`/`height` have no effect | Switch to `display: inline-block` (or `flex`) whenever a link acts like a button or badge |

## Professional judgment

Placing `*, *::before, *::after { box-sizing: border-box; }` on line 1 of every project is an industry-wide baseline because it removes constant mental subtraction whenever padding or borders change. Never mix `content-box` and `border-box` across components without a documented reason.

Where supported—and every modern browser supports them—embrace CSS logical properties (`margin-inline`, `padding-block`): `margin-inline: auto` centers horizontally across both left-to-right and right-to-left locales, while `margin: 0 auto` remains perfectly valid when you also want to zero top and bottom margins.

## Checklist

- [ ] Set `box-sizing: border-box` globally so `padding` and `border` never inflate declared widths.
- [ ] Capped the main wrapper with `max-width` in `rem` and centered it with `margin-inline: auto` (or `margin: 0 auto`).
- [ ] Used `rem` for typography and spacing, reserving `px` for thin borders.
- [ ] Avoided fixed pixel container widths (`width: 800px`) that trigger horizontal scrolling on phones.
- [ ] Inspected the four box-model layers directly in browser DevTools to verify rendered dimensions.

:::callout[Key takeaway]{type="key"}
Turning on `box-sizing: border-box`, bounding containers with `max-width` in `rem`, and spacing predictably with `padding` and `margin` eliminates most CSS overflow bugs before they start.
:::
