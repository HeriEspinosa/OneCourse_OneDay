---
title: Contrast, focus and target size
slug: contrast-focus-and-targets
objective: Calculate the contrast ratio between two colors and decide whether it meets the WCAG 2.2 AA minimums for text, components and focus.
minutes: 50
---

## The real-world situation

The store's new design uses light gray text on white, 20-pixel icon buttons, and no focus outline, because "it looks cleaner". In user testing, an older person could not read the prices on their phone in the sun, someone with a tremor kept tapping the wrong icon, and a keyboard user got lost because they could not tell where they were. You are asked to review the design before it goes live, with numbers rather than opinions.

## The concept

**The contrast ratio.** WCAG measures contrast with a formula based on each color's **relative luminance** (L), a value between 0 (black) and 1 (white):

> contrast = (L₁ + 0.05) ÷ (L₂ + 0.05)

where L₁ is the luminance of the **lighter** color. The result ranges from **1:1**, the same color, to **21:1**, black on white (1.05 ÷ 0.05 = 21). Browser developer tools and checkers such as WebAIM's compute luminance from the hex color; what matters is knowing how to read the result.

**The level AA minimums:**

| Element | AA minimum | Criterion |
|---|---|---|
| Normal text | **4.5:1** | 1.4.3 |
| Large text (≥ 24 px, or ≥ 18.66 px bold) | **3:1** | 1.4.3 |
| Interface components and graphics: field borders, icons, focus indicator | **3:1** | 1.4.11 |

Level AAA raises it to 7:1 for normal text and 4.5:1 for large text. Logos, decorative text, and disabled controls are exempt; placeholder text is **not** exempt. A light gray `#999` on white gives about 2.8:1: it fails even for large text, and it is one of the most common failures in "elegant" designs.

**Color never goes alone.** Criterion 1.4.1: color is not used as the only way to convey information. A field with an error in red also needs an icon or text, and a link inside a paragraph is distinguished by something besides color, such as an underline.

**Visible, unobscured focus.** Keyboard users need to see **where they are**:

- **2.4.7 Focus Visible (AA):** every element that receives focus shows an indicator. Never set `outline: none` without a replacement; `:focus-visible` lets you show it when navigating by keyboard without affecting the mouse.
- **2.4.11 Focus Not Obscured (Minimum) (AA, new in 2.2):** the focused element must not be entirely hidden by the site's own content, such as a sticky header or a cookie notice. `scroll-padding-top` keeps the sticky header from covering it.

**Targets people can hit.** **2.5.8 Target Size (Minimum) (AA, new in 2.2):** touch or pointer targets are at least **24 × 24 CSS pixels**, or have enough space that a 24 px circle centered on them does not touch another target. There are exceptions, such as links inside a paragraph. Level AAA, in 2.5.5, asks for 44 × 44.

## Worked example

**Step 1. Measure.** The price gray, `#999` on white, gives 2.8:1. It changes to `#595959`, which gives 7:1 and even meets AAA.

**Step 2. Components.** The field border, `#ccc`, gives 1.6:1; it is darkened past 3:1 so people can see where to type.

**Step 3. Focus.** A 2 px outline is defined with `:focus-visible` that contrasts more than 3:1 with the background, and `scroll-padding-top` keeps the sticky header from covering it.

**Step 4. Targets.** The 20 px icons get a 32 px touch area without changing the drawing.

**Step 5. Verify.** The page is traversed with Tab, and the user tests are repeated: prices are readable in the sun, and nobody taps the wrong icon.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Light gray on white | Contrast below 4.5:1 | Darken until it passes |
| `outline: none` with no replacement | Focus disappears | A custom style with `:focus-visible` |
| A sticky header that covers focus | The focused element cannot be seen | `scroll-padding-top` |
| Tiny touch icons | Wrong taps | An area of at least 24 × 24 px |
| Information by color only | Errors shown only in red | An icon or text in addition to color |
| A barely visible placeholder | Unreadable examples | 4.5:1 for the placeholder too |

## Professional judgment

- **Measure, do not guess.** Contrast is a number you can check in seconds.
- **Design the states.** Focus, error, and disabled are part of the design, not a development detail.
- **Think about real contexts.** Sun on the screen, shaking hands, small screens.
- **Put the rules into the design system.** Color tokens and minimum sizes keep the mistakes from repeating.

## Checklist

- [ ] Normal text meets 4.5:1, and large text 3:1.
- [ ] Borders, icons, and focus indicators meet 3:1.
- [ ] Focus is visible, and no sticky element covers it.
- [ ] Targets are at least 24 × 24 px or have enough spacing.
- [ ] No information depends on color alone.
- [ ] The design system's color tokens already meet the minimums.

:::callout[Key idea]{type="key"}
Contrast is calculated, not guessed: 4.5:1 for normal text, 3:1 for large text and components. With visible focus that nothing covers, targets of at least 24 px, and information never conveyed by color alone, the design works for many more people.
:::
