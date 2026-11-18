---
title: Contrast, focus and target size
slug: contrast-focus-and-targets
objective: Calculate the contrast ratio between two colors and decide whether it meets the WCAG 2.2 AA minimums for text, components and focus.
minutes: 45
---

## The contrast ratio

WCAG measures contrast with a formula based on the **relative luminance** (L) of each color, a value between 0 (black) and 1 (white):

> contrast = (L₁ + 0.05) ÷ (L₂ + 0.05)

where L₁ is the luminance of the **lighter** color. The result ranges from **1:1** (same color) to **21:1** (black on white: 1.05 ÷ 0.05 = 21). Browser developer tools and checkers such as WebAIM's compute the luminance from the hex color; what matters here is knowing how to read the result.

## The AA minimums

| Element | AA minimum | Criterion |
|---|---|---|
| Normal text | **4.5:1** | 1.4.3 |
| Large text (≥ 24 px, or ≥ 18.66 px bold) | **3:1** | 1.4.3 |
| UI components and graphics (field borders, icons, focus indicator) | **3:1** | 1.4.11 |

Level AAA raises it to 7:1 for normal text and 4.5:1 for large text. Text in a logo or in a disabled control is exempt.

A light gray `#999` on white gives about 2.8:1: it **fails** even for large text. It is one of the most common failures in "elegant" designs.

## Visible and unobscured focus

People who navigate with the keyboard need to see **where they are**:

- **2.4.7 Focus Visible (AA):** every element that receives focus shows an indicator. Never set `outline: none` without a replacement; use `:focus-visible` to show it when navigating by keyboard.
- **2.4.11 Focus Not Obscured (Minimum) (AA, new in 2.2):** the focused element cannot be entirely hidden by author content, such as a sticky header or a cookie banner.

## Targets you can hit

**2.5.8 Target Size (Minimum) (AA, new in 2.2):** touch or pointer targets are at least **24 × 24 CSS pixels**, or have enough space around them that a 24 px circle centered on each one does not touch another target. There are exceptions, such as links inside a paragraph. Level AAA (2.5.5) asks for 44 × 44.

:::callout[Color never works alone]{type="warning"}
Criterion 1.4.1: do not use color alone to convey information. A field with an error in red also needs an icon or a "Required field" text.
:::

In the practice you will compute contrast ratios with different luminances on each attempt and decide what passes.
