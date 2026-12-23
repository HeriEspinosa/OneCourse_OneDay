---
title: Composable components and accessible APIs
slug: composable-components-and-accessible-apis
objective: Design component APIs with variants, sizes, slots and built-in WCAG 2.2 AA accessible states.
minutes: 50
---

## The real-world situation

Acme's design system button has 19 props: `isPrimary`, `isDanger`, `isLarge`, `isSmall`, `hasLeftIcon`, `hasRightIcon`, `isOutline` and more. One team used `isPrimary` and `isDanger` together and got a red button with blue text. Another removed the focus outline "because it looked ugly." And in the mobile app, icon-only buttons have no name for screen readers. Rubén, a design system engineer, must redesign the button's API so the correct, accessible path is the easiest one.

## The concept

**The flag problem.** When a component accumulates a boolean prop for every request, the API becomes fragile and allows impossible combinations, such as `isPrimary` and `isDanger` together.

**Orthogonal axes and slots.** A consistent API separates decisions:

- **`variant`:** visual intent and hierarchy (`primary`, `secondary`, `ghost`, `danger`). One value at a time.
- **`size`:** a fixed scale of sizes (`sm`, `md`, `lg`).
- **Slots:** named places for content (`icon`, `label`) that allow composition without a new prop for each case.

| Pattern | Example | As it grows |
|---|---|---|
| Boolean flags | `<Button isPrimary isOutline isBig hasIcon />` | Contradictory states |
| Variants and sizes | `data-variant="primary" data-size="md"` | Finite, valid combinations |
| Slots | `<span class="ds-btn__icon">` + `<span class="ds-btn__label">` | Flexibility without bloating the API |

Expressing variants and sizes as `data-*` attributes ties the CSS to an explicit contract, and fits headless components and Web Components.

**Respect native semantics.** An in-page action is a `<button type="button">`, activated with Enter and Space. Navigation to another URL is an `<a href>`. Interactive elements are never nested inside a button.

**Accessibility by default.** In a design system, the base component guarantees WCAG 2.2 AA without every team having to remember it:

- **Contrast:** 4.5:1 for normal text and 3:1 for large text, control borders and focus indicators, using already verified tokens.
- **Target size:** WCAG 2.2 (criterion 2.5.8) sets a minimum of 24 × 24 CSS pixels. For primary actions, 44 × 44 (`2.75rem`) is advisable.
- **Visible, unobscured focus:** `:focus-visible` with an outline based on a focus token, meeting criteria 2.4.7 and 2.4.11 without bothering mouse users.
- **Icons and motion:** `aria-hidden="true"` on decorative icons, `aria-label` on icon-only buttons and transitions disabled under `prefers-reduced-motion: reduce`.

**`disabled` versus `aria-disabled`.** The `disabled` attribute removes the button from the tab order: suitable when the action does not exist in that context. `aria-disabled="true"`, with the action blocked in code, keeps the button focusable so the person can read why they cannot continue.

```css
.ds-btn { min-block-size: 2.75rem; padding-inline: var(--space-btn-md); }
.ds-btn:focus-visible { outline: 2px solid var(--color-focus-ring); outline-offset: 2px; }
.ds-btn:disabled, .ds-btn[aria-disabled="true"] { opacity: 0.5; cursor: not-allowed; }
```

## Worked example

Rubén redesigns the button.

1. **Usage audit.** Of the 19 props, 11 are combined contradictorily on some screen. The real requests boil down to four intents and three sizes.
2. **New API.** `variant` with `primary`, `secondary`, `ghost` and `danger`; `size` with `sm`, `md` and `lg`; slots for the icon and label. The icon-only button is a separate component that requires `aria-label`: without it, it does not compile.
3. **Built-in accessibility.** Minimum size is 44 pixels at `md`, focus uses the `--color-focus-ring` token and cannot be disabled from outside, and transitions respect reduced motion.
4. **Migration.** A codemod automatically translates valid old combinations, for example `isPrimary isLarge` into `variant="primary" size="lg"`. Contradictory ones are flagged for manual review.
5. **Result.** Button accessibility issues in audits fall from 37 to 2, and nobody asks for a new prop for six months.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| A boolean prop per request | Impossible combinations | Orthogonal axes and slots |
| A `div` with a click handler as a button | Not keyboard accessible | Native `<button>` or `<a>` |
| Removing the focus outline | Keyboard users lose their place | `:focus-visible` with a token |
| Icon-only buttons with no name | The screen reader announces nothing | Mandatory `aria-label` |
| `disabled` when an explanation is needed | Cannot be focused or the reason read | `aria-disabled` and a message |
| Nested interactive elements | Unpredictable behavior | A single interactive element |

## Professional judgment

Engineers who design components with judgment limit the API to orthogonal axes and slots, so every possible combination is valid. They respect native semantics and guarantee contrast, size, focus and reduced motion in the base component. They make the accessible path the default and require a deliberate, visible decision in code review to depart from it.

## Checklist

- [ ] The API uses `variant`, `size` and slots, not flags.
- [ ] Each axis accepts a single value at a time.
- [ ] Actions are `<button>` and navigations `<a>`.
- [ ] Contrast uses verified tokens.
- [ ] Touch targets are at least 24 pixels, and 44 for primary actions.
- [ ] Focus is visible and uses a dedicated token.
- [ ] Icon-only buttons require `aria-label`.
- [ ] Transitions respect reduced motion.

:::callout[Key idea]{type="key"}
A good API makes the accessible, consistent path the default: finite variants and sizes, slots to compose, native semantics and WCAG 2.2 AA accessibility built into the base component.
:::
